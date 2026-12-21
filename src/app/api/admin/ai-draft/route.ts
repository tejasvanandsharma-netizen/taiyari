import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateGeminiJson, isQuotaError } from "@/lib/ai/client";
import { buildDraftQuestionsPrompt } from "@/lib/ai/prompts";
import { aiDraftOutputSchema, aiDraftRequestSchema } from "@/lib/validators";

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
    const { text } = await generateGeminiJson({
      prompt: buildDraftQuestionsPrompt({
        type: data.type,
        count: data.count,
        difficulty: data.difficulty,
        sourceText: data.sourceText,
      }),
    });

    const jsonObj = JSON.parse(text);
    const validated = aiDraftOutputSchema.safeParse(jsonObj);
    if (!validated.success) {
      return NextResponse.json(
        { error: "AI returned unexpected JSON format. Try fewer questions or clearer source text." },
        { status: 502 },
      );
    }

    const insertedIds: string[] = [];
    for (const q of validated.data.questions) {
      const { data: inserted, error: qErr } = await supabase
        .from("questions")
        .insert({
          subject_id: data.subjectId,
          topic_id: data.topicId || null,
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
          status: "needs_review",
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

    await supabase.from("admin_audit").insert({
      admin_id: user.id,
      action: "ai_draft_created",
      entity: "questions",
      details: { count: insertedIds.length, source: data.source },
    });

    return NextResponse.json({ created: insertedIds.length, ids: insertedIds });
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
