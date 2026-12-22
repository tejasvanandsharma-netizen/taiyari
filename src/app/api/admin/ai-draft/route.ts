import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateGeminiJson, isQuotaError } from "@/lib/ai/client";
import { buildDraftQuestionsPrompt } from "@/lib/ai/prompts";
import { aiDraftOutputSchema, aiDraftRequestSchema } from "@/lib/validators";
import { tr } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Setup incomplete." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = aiDraftRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  try {
    // Fetch subject/topic names for zero-paste topic-based generation
    const [subRes, topicRes] = await Promise.all([
      supabase.from("subjects").select("id, name, track, exam_id").eq("id", data.subjectId).single(),
      data.topicId
        ? supabase.from("topics").select("id, name").eq("id", data.topicId).single()
        : Promise.resolve({ data: null }),
    ]);

    const subjectName = subRes.data ? tr(subRes.data.name, "en") : "General";
    const topicName = topicRes.data ? tr(topicRes.data.name, "en") : undefined;

    const { text } = await generateGeminiJson({
      prompt: buildDraftQuestionsPrompt({
        type: data.type,
        count: data.count,
        difficulty: data.difficulty,
        sourceText: data.sourceText,
        subjectName,
        topicName,
      }),
    });

    const jsonObj = JSON.parse(text);
    const validated = aiDraftOutputSchema.safeParse(jsonObj);
    if (!validated.success) {
      return NextResponse.json(
        { error: "AI returned unexpected JSON format. Try fewer questions (5–10)." },
        { status: 502 },
      );
    }

    const targetStatus = data.autoPublish ? "published" : "needs_review";
    const insertedIds: string[] = [];

    for (const q of validated.data.questions) {
      const { data: inserted, error: qErr } = await supabase
        .from("questions")
        .insert({
          subject_id: data.subjectId,
          topic_id: data.topicId || null,
          exam_id: subRes.data?.exam_id ?? null,
          type: data.type,
          body: { en: q.body_en, hi: q.body_hi || "" },
          options:
            data.type === "mcq"
              ? q.options.map((o) => ({ id: o.id, text: { en: o.text_en, hi: o.text_hi || "" } }))
              : [],
          difficulty: data.difficulty,
          marks: data.type === "subjective" ? 50 : 2,
          negative_marks: data.type === "subjective" ? 0 : 0.5,
          source: data.source,
          licence: data.licence,
          ai_generated: true,
          status: targetStatus,
          created_by: user.id,
        })
        .select("id")
        .single();

      if (qErr || !inserted) continue;
      insertedIds.push(inserted.id);

      await supabase.from("question_answers").insert({
        question_id: inserted.id,
        correct: data.type === "mcq" ? { option_id: q.correct_option_id || "a" } : null,
        accepted: data.type === "fill_blank" ? q.accepted_blanks : [],
        explanation: { en: q.explanation_en, hi: q.explanation_hi },
        model_answer: { en: q.model_answer_en, hi: q.model_answer_hi },
      });
    }

    let createdTestId: string | null = null;
    if (data.createTest && insertedIds.length > 0 && data.type !== "subjective") {
      const label = data.testTitle?.trim() || `${subjectName}${topicName ? ` — ${topicName}` : ""} Test (${insertedIds.length} Qs)`;
      const { data: testRow } = await supabase
        .from("tests")
        .insert({
          kind: data.topicId ? "sectional" : "mock",
          exam_id: subRes.data?.track === "private" ? null : subRes.data?.exam_id ?? null,
          title: { en: label, hi: label },
          description: {
            en: `AI-organised ${topicName || subjectName} practice test (${insertedIds.length} questions).`,
            hi: `${topicName || subjectName} अभ्यास टेस्ट (${insertedIds.length} प्रश्न)।`,
          },
          duration_min: data.durationMin,
          negative_marking: subRes.data?.track === "private" ? 0 : 0.5,
          source: data.source,
          licence: data.licence,
          status: targetStatus,
        })
        .select("id")
        .single();

      if (testRow?.id) {
        createdTestId = testRow.id;
        await supabase.from("test_questions").insert(
          insertedIds.map((qid, i) => ({
            test_id: testRow.id,
            question_id: qid,
            section: topicName || subjectName,
            position: i + 1,
          })),
        );
      }
    }

    await supabase.from("admin_audit").insert({
      admin_id: user.id,
      action: "ai_draft_created",
      entity: "questions",
      details: { count: insertedIds.length, createdTestId, status: targetStatus, source: data.source },
    });

    return NextResponse.json({
      created: insertedIds.length,
      ids: insertedIds,
      createdTestId,
      status: targetStatus,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "GEMINI_API_KEY_MISSING") {
      return NextResponse.json(
        { error: "Missing GEMINI_API_KEY in server environment." },
        { status: 503 },
      );
    }
    if (isQuotaError(err)) {
      return NextResponse.json(
        { error: "Gemini free-tier quota exceeded. Try again later." },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: "Failed to draft questions from Gemini." },
      { status: 500 },
    );
  }
}
