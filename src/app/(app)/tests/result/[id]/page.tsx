import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, XCircle, MinusCircle, Sparkles } from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import { formatDuration } from "@/lib/utils";
import type { AttemptQuestion, Lang } from "@/lib/types";
import { MarkdownView } from "@/components/MarkdownView";
import { CodeBlock } from "@/components/CodeBlock";
import { ReportErrorButton } from "@/components/ReportErrorButton";

export const dynamic = "force-dynamic";

export default async function TestResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();
  if (!supabase) notFound();

  const { data: attempt } = await supabase
    .from("attempts")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!attempt || !attempt.submitted_at) notFound();

  const [qRes, ansRes, prevRes] = await Promise.all([
    supabase.rpc("get_attempt_questions", { p_attempt_id: id }),
    supabase
      .from("attempt_answers")
      .select("question_id, response, is_correct, time_spent_sec")
      .eq("attempt_id", id),
    userId && attempt.test_id
      ? supabase
          .from("attempts")
          .select("id, score, max_score, submitted_at")
          .eq("user_id", userId)
          .eq("test_id", attempt.test_id)
          .not("submitted_at", "is", null)
          .neq("id", id)
          .order("submitted_at", { ascending: false })
          .limit(3)
      : Promise.resolve({ data: [] }),
  ]);

  const questions = (qRes.data ?? []) as AttemptQuestion[];
  const answerMap = new Map(
    (ansRes.data ?? []).map((a) => [a.question_id, a]),
  );

  // Fetch solutions securely via RPC (allowed because attempt is submitted)
  const solutionEntries = await Promise.all(
    questions.map(async (q) => {
      const { data } = await supabase.rpc("get_solution", { p_question_id: q.id });
      return [q.id, data] as const;
    }),
  );
  const solutionMap = new Map(solutionEntries);

  const attemptedCount = attempt.correct + attempt.incorrect;
  const accuracy =
    attemptedCount > 0 ? Math.round((attempt.correct / attemptedCount) * 100) : 0;

  // Section-wise summary
  const sectionMap = new Map<string, { total: number; correct: number; incorrect: number }>();
  for (const q of questions) {
    const cur = sectionMap.get(q.section) ?? { total: 0, correct: 0, incorrect: 0 };
    cur.total += 1;
    const ans = answerMap.get(q.id);
    if (ans?.is_correct === true) cur.correct += 1;
    else if (ans?.is_correct === false) cur.incorrect += 1;
    sectionMap.set(q.section, cur);
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/tests" className="text-xs text-[#1d4ed8] hover:underline">
            ← Back to Tests
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Test Result Summary</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/tests"
            className="px-4 py-2 rounded-xl border border-[#1d4ed8] text-[#1d4ed8] text-sm font-medium hover:bg-[#eff6ff]"
          >
            Fresh Random Re-attempt
          </Link>
          <Link
            href="/practice?mode=revision"
            className="px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af]"
          >
            Revise weak cards
          </Link>
        </div>
      </div>

      {/* Score Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Score</div>
          <div className="text-xl font-bold tabular-nums text-slate-900 mt-1">
            {attempt.score} / {attempt.max_score}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Accuracy</div>
          <div className="text-xl font-bold tabular-nums text-[#1d4ed8] mt-1">{accuracy}%</div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <div className="text-xs text-emerald-700">Correct</div>
          <div className="text-xl font-bold tabular-nums text-emerald-900 mt-1">{attempt.correct}</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="text-xs text-red-700">Incorrect</div>
          <div className="text-xl font-bold tabular-nums text-red-900 mt-1">{attempt.incorrect}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Time spent</div>
          <div className="text-xl font-bold tabular-nums text-slate-900 mt-1">
            {formatDuration(attempt.time_spent_sec)}
          </div>
        </div>
      </div>

      {/* Section breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Section-wise breakdown</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from(sectionMap.entries()).map(([sec, stats]) => (
            <div key={sec} className="rounded-lg bg-slate-50 border border-slate-100 p-3 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-800">{sec}</span>
              <span className="text-xs tabular-nums text-slate-600">
                <span className="text-emerald-700 font-semibold">{stats.correct}✓</span>{" "}
                <span className="text-red-700 font-semibold ml-1">{stats.incorrect}✗</span>{" "}
                <span className="ml-1">/ {stats.total}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Previous attempts comparison */}
      {(prevRes.data?.length ?? 0) > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-2">Previous Attempts on This Test</h2>
          <div className="flex flex-wrap gap-3">
            {(prevRes.data ?? []).map((p) => (
              <Link
                key={p.id}
                href={`/tests/result/${p.id}`}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs tabular-nums hover:border-[#1d4ed8]"
              >
                {p.score}/{p.max_score} · {new Date(p.submitted_at).toLocaleDateString()}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Solutions Review */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Solutions &amp; Review</h2>
        {questions.map((q, idx) => {
          const ans = answerMap.get(q.id);
          const sol = solutionMap.get(q.id);
          const status =
            ans?.is_correct === true ? "correct" : ans?.is_correct === false ? "wrong" : "skipped";

          return (
            <div key={q.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  {status === "correct" && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                  {status === "wrong" && <XCircle className="w-4 h-4 text-red-700" />}
                  {status === "skipped" && <MinusCircle className="w-4 h-4 text-slate-400" />}
                  Q.{idx + 1} · {status.toUpperCase()}
                </span>
                <span className="text-slate-500 tabular-nums">
                  {ans?.time_spent_sec ?? 0}s spent · {q.source}
                </span>
              </div>

              <MarkdownView content={tr(q.body, lang)} className="text-sm font-medium text-slate-900" />
              {q.code_snippet && <CodeBlock code={q.code_snippet} language={q.language} />}

              <div className="text-xs space-y-1 bg-slate-50 border border-slate-100 rounded-lg p-3">
                <div>
                  <strong>Your answer:</strong>{" "}
                  {ans?.response?.option_id
                    ? ans.response.option_id.toUpperCase()
                    : ans?.response?.text || "Not attempted"}
                </div>
                {sol?.correct?.option_id && (
                  <div className="text-emerald-800">
                    <strong>Correct answer:</strong> {String(sol.correct.option_id).toUpperCase()}
                  </div>
                )}
                {Array.isArray(sol?.accepted) && sol.accepted.length > 0 && (
                  <div className="text-emerald-800">
                    <strong>Accepted:</strong> {sol.accepted.join(", ")}
                  </div>
                )}
              </div>

              {sol?.explanation && tr(sol.explanation, lang) && (
                <div className="rounded-lg bg-blue-50/70 border border-blue-100 p-3 text-sm">
                  <MarkdownView content={tr(sol.explanation, lang)} />
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <Link
                  href={`/tutor?q=${encodeURIComponent(q.id)}&body=${encodeURIComponent(tr(q.body, lang))}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1d4ed8] hover:underline"
                >
                  <Sparkles className="w-3.5 h-3.5" /> {t("common", "askAi", lang)}
                </Link>
                <ReportErrorButton entityType="question" entityId={q.id} lang={lang} />
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
