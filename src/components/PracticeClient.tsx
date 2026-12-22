"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Bookmark, CheckCircle2, XCircle, Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { t, tr } from "@/lib/i18n";
import { shuffleArray } from "@/lib/utils";
import type { CheckAnswerResult, Lang, Question, Subject, Topic } from "@/lib/types";
import { MarkdownView } from "./MarkdownView";
import { CodeBlock } from "./CodeBlock";
import { ReportErrorButton } from "./ReportErrorButton";

export function PracticeClient({
  subjects,
  topics,
  initialSubject,
  initialTopic,
  initialMode,
  lang,
}: {
  subjects: Subject[];
  topics: Topic[];
  initialSubject?: string;
  initialTopic?: string;
  initialMode?: string;
  lang: Lang;
}) {
  const [subjectId, setSubjectId] = useState(initialSubject ?? "");
  const [topicId, setTopicId] = useState(initialTopic ?? "");
  const [difficulty, setDifficulty] = useState<string>("");
  const [count, setCount] = useState(10);
  const [filterMode, setFilterMode] = useState<"standard" | "revision">(
    initialMode === "revision" ? "revision" : "standard",
  );
  const [viewLangOverride, setViewLangOverride] = useState<Lang | null>(null);
  const viewLang: Lang = viewLangOverride ?? lang;

  const [session, setSession] = useState<Question[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState("");
  const [blankText, setBlankText] = useState("");
  const [feedback, setFeedback] = useState<CheckAnswerResult | null>(null);
  const [results, setResults] = useState<Array<{ q: Question; isCorrect: boolean }>>([]);
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredTopics = topics.filter((tp) => !subjectId || tp.subject_id === subjectId);

  const startSession = useCallback(async (overrideQuestions?: Question[]) => {
    setError(null);
    setResults([]);
    setIdx(0);
    setSelectedOpt("");
    setBlankText("");
    setFeedback(null);

    if (overrideQuestions) {
      setSession(overrideQuestions);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (filterMode === "revision" && user) {
        const { data: due } = await supabase
          .from("revision_cards")
          .select("question_id")
          .eq("user_id", user.id)
          .lte("next_review_at", new Date().toISOString())
          .limit(count);
        const ids = (due ?? []).map((r) => r.question_id);
        if (ids.length === 0) {
          setError("No revision cards are due right now! Great job staying caught up.");
          setLoading(false);
          return;
        }
        const { data: qs } = await supabase
          .from("questions")
          .select("*")
          .in("id", ids)
          .eq("status", "published");
        setSession((qs ?? []) as Question[]);
      } else {
        let query = supabase
          .from("questions")
          .select("*")
          .eq("status", "published")
          .in("type", ["mcq", "fill_blank"])
          .limit(100);
        if (subjectId) query = query.eq("subject_id", subjectId);
        if (topicId) query = query.eq("topic_id", topicId);
        if (difficulty) query = query.eq("difficulty", Number(difficulty));

        const { data: qs, error: qErr } = await query;
        if (qErr) {
          setError(qErr.message);
        } else if (!qs || qs.length === 0) {
          setError("No published questions match those filters yet.");
        } else {
          // Randomize both question order and MCQ option order every session
          const picked = shuffleArray(qs as Question[])
            .slice(0, count)
            .map((q) => ({
              ...q,
              options: q.type === "mcq" && Array.isArray(q.options) ? shuffleArray(q.options) : q.options,
            }));
          setSession(picked);
        }
      }

      if (user) {
        const { data: bms } = await supabase
          .from("bookmarks")
          .select("question_id")
          .eq("user_id", user.id)
          .not("question_id", "is", null);
        setBookmarked(new Set((bms ?? []).map((b) => b.question_id as string)));
      }
    } catch {
      setError("Unable to load questions.");
    } finally {
      setLoading(false);
    }
  }, [count, difficulty, filterMode, subjectId, topicId]);

  const currentQ = session && idx < session.length ? session[idx] : null;
  const finished = session !== null && idx >= session.length;

  const handleCheck = async () => {
    if (!currentQ) return;
    const response =
      currentQ.type === "mcq"
        ? { option_id: selectedOpt }
        : { text: blankText };
    if (currentQ.type === "mcq" && !selectedOpt) return;
    if (currentQ.type === "fill_blank" && !blankText.trim()) return;

    setChecking(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: rpcErr } = await supabase.rpc("check_answer", {
        p_question_id: currentQ.id,
        p_response: response,
        p_mode: filterMode === "revision" ? "revision" : "practice",
      });
      if (rpcErr || !data) {
        setError(rpcErr?.message ?? "Could not check answer.");
      } else {
        const res = data as CheckAnswerResult;
        setFeedback(res);
        setResults((prev) => [...prev, { q: currentQ, isCorrect: Boolean(res.is_correct) }]);
      }
    } catch {
      setError("Could not check answer.");
    } finally {
      setChecking(false);
    }
  };

  const handleNext = () => {
    setSelectedOpt("");
    setBlankText("");
    setFeedback(null);
    setIdx((i) => i + 1);
  };

  const toggleBookmark = async (qid: string) => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      if (bookmarked.has(qid)) {
        await supabase.from("bookmarks").delete().eq("user_id", user.id).eq("question_id", qid);
        setBookmarked((prev) => {
          const next = new Set(prev);
          next.delete(qid);
          return next;
        });
      } else {
        await supabase.from("bookmarks").insert({ user_id: user.id, question_id: qid });
        setBookmarked((prev) => new Set(prev).add(qid));
      }
    } catch {
      // Ignore transient bookmark errors
    }
  };

  // Setup View
  if (!session) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 max-w-2xl">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setFilterMode("standard")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium ${
              filterMode === "standard" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            Topic Practice
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("revision")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium ${
              filterMode === "revision" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            Revision Due (Leitner)
          </button>
        </div>

        {filterMode === "standard" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Subject / Language</label>
              <select
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setTopicId("");
                }}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">All subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {tr(s.name, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Topic</label>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">All topics</option>
                {filteredTopics.map((tp) => (
                  <option key={tp.id} value={tp.id}>
                    {tr(tp.name, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="">Any level</option>
                <option value="1">Beginner (1)</option>
                <option value="2">Intermediate (2)</option>
                <option value="3">Interview / Hard (3)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Question count</label>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value={10}>10 questions</option>
                <option value={20}>20 questions</option>
                <option value={30}>30 questions</option>
              </select>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => startSession()}
          className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
        >
          {loading ? "Loading..." : "Start untimed practice"}
        </button>
      </div>
    );
  }

  // Summary View
  if (finished) {
    const correctCount = results.filter((r) => r.isCorrect).length;
    const wrongQuestions = results.filter((r) => !r.isCorrect).map((r) => r.q);
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl space-y-5">
        <h2 className="text-xl font-bold text-slate-900">Practice complete</h2>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="text-2xl font-bold tabular-nums text-slate-900">{results.length}</div>
            <div className="text-xs text-slate-500">Attempted</div>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
            <div className="text-2xl font-bold tabular-nums text-emerald-800">{correctCount}</div>
            <div className="text-xs text-emerald-700">Correct</div>
          </div>
          <div className="rounded-xl bg-red-50 border border-red-200 p-3">
            <div className="text-2xl font-bold tabular-nums text-red-800">{wrongQuestions.length}</div>
            <div className="text-xs text-red-700">To review</div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => startSession(wrongQuestions)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af]"
            >
              <RotateCcw className="w-4 h-4" /> Retry wrong ones ({wrongQuestions.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setSession(null)}
            className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            New session
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) return null;

  const isSaved = bookmarked.has(currentQ.id);
  const askAiHref = `/tutor?q=${encodeURIComponent(currentQ.id)}&body=${encodeURIComponent(
    tr(currentQ.body, viewLang),
  )}`;

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span className="font-medium tabular-nums">
          Question {idx + 1} of {session.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewLangOverride(viewLang === "en" ? "hi" : "en")}
            className="px-2 py-1 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-700"
          >
            {viewLang === "en" ? "हिंदी में देखें" : "View in English"}
          </button>
          <button
            type="button"
            onClick={() => toggleBookmark(currentQ.id)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs ${
              isSaved
                ? "border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8]"
                : "border-slate-300 bg-white text-slate-700"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isSaved ? "Saved" : "Bookmark"}
          </button>
          <button
            type="button"
            onClick={() => setSession(null)}
            className="text-slate-500 hover:text-slate-800 underline"
          >
            Exit
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
          <span className="px-2 py-0.5 rounded bg-slate-100 uppercase font-medium">
            {currentQ.type.replace("_", " ")}
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-100">
            Difficulty {currentQ.difficulty}/3
          </span>
          {currentQ.ai_generated && (
            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
              AI-drafted (reviewed)
            </span>
          )}
        </div>

        <MarkdownView content={tr(currentQ.body, viewLang)} className="font-medium text-slate-900" />

        {currentQ.code_snippet && (
          <CodeBlock code={currentQ.code_snippet} language={currentQ.language} />
        )}

        {currentQ.type === "mcq" ? (
          <div className="space-y-2.5 pt-1">
            {(currentQ.options ?? []).map((opt) => {
              const chosen = selectedOpt === opt.id;
              const isCorrectOpt = feedback?.correct?.option_id === opt.id;
              let style = "border-slate-200 bg-white hover:bg-slate-50";
              if (feedback) {
                if (isCorrectOpt) style = "border-emerald-500 bg-emerald-50 text-emerald-950";
                else if (chosen && !feedback.is_correct) style = "border-red-400 bg-red-50 text-red-950";
              } else if (chosen) {
                style = "border-[#1d4ed8] bg-[#eff6ff] text-slate-900";
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => setSelectedOpt(opt.id)}
                  className={`w-full text-left flex items-start gap-3 p-3.5 rounded-xl border transition-colors ${style}`}
                >
                  <span className="w-6 h-6 rounded-md border border-slate-300 bg-white text-xs font-semibold flex items-center justify-center uppercase shrink-0">
                    {opt.id}
                  </span>
                  <span className="text-sm leading-relaxed">{tr(opt.text, viewLang)}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="pt-1">
            <input
              type="text"
              disabled={Boolean(feedback)}
              value={blankText}
              onChange={(e) => setBlankText(e.target.value)}
              placeholder="Type your answer..."
              className="w-full max-w-md rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            />
          </div>
        )}

        {error && <p className="text-xs text-red-700">{error}</p>}

        {!feedback ? (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={
                checking ||
                (currentQ.type === "mcq" ? !selectedOpt : !blankText.trim())
              }
              onClick={handleCheck}
              className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-50"
            >
              {checking ? "Checking..." : "Check answer"}
            </button>
            <ReportErrorButton entityType="question" entityId={currentQ.id} lang={viewLang} />
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            <div
              className={`rounded-xl border p-4 space-y-2 ${
                feedback.is_correct
                  ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                  : "bg-red-50 border-red-200 text-red-950"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                {feedback.is_correct ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Correct!
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-red-700" /> Not quite right.
                    {currentQ.type === "fill_blank" && feedback.accepted.length > 0 && (
                      <span className="font-normal">
                        Accepted: <code>{feedback.accepted.join(", ")}</code>
                      </span>
                    )}
                  </>
                )}
              </div>
              <MarkdownView content={tr(feedback.explanation, viewLang)} className="text-sm" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af]"
                >
                  {idx + 1 < session.length ? "Next question" : "View summary"}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  href={askAiHref}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-50"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#1d4ed8]" />
                  {t("common", "askAi", viewLang)}
                </Link>
              </div>
              <ReportErrorButton entityType="question" entityId={currentQ.id} lang={viewLang} />
            </div>
          </div>
        )}

        <div className="border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          {t("common", "source", viewLang)}: {currentQ.source || "Unknown"} ·{" "}
          {t("common", "licence", viewLang)}: {currentQ.licence || "Unspecified"}
        </div>
      </div>
    </div>
  );
}
