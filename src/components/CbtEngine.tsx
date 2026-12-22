"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Flag, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { t, tr } from "@/lib/i18n";
import { formatDuration, shuffleArray } from "@/lib/utils";
import type { AttemptQuestion, Lang, QuestionResponse } from "@/lib/types";
import { MarkdownView } from "./MarkdownView";
import { CodeBlock } from "./CodeBlock";

interface LocalAnswer {
  response: QuestionResponse | null;
  marked: boolean;
  visited: boolean;
  timeSpent: number;
}

function hasResponse(res: QuestionResponse | null | undefined): boolean {
  if (!res) return false;
  return Boolean((res.option_id && res.option_id.trim()) || (res.text && res.text.trim()));
}

export function CbtEngine({
  attemptId,
  deadlineAt,
  initialQuestions,
  lang,
}: {
  attemptId: string;
  deadlineAt: string | null;
  initialQuestions: AttemptQuestion[];
  lang: Lang;
}) {
  const router = useRouter();
  // Seeded per-attempt shuffle inside each section: fresh order on every new attempt,
  // stable order if the student refreshes mid-attempt.
  const [questions] = useState<AttemptQuestion[]>(() => {
    const grouped = new Map<string, AttemptQuestion[]>();
    for (const q of initialQuestions) {
      const list = grouped.get(q.section) ?? [];
      list.push({
        ...q,
        options:
          q.type === "mcq" && Array.isArray(q.options)
            ? shuffleArray(q.options, `${attemptId}:opt:${q.id}`)
            : q.options,
      });
      grouped.set(q.section, list);
    }
    const result: AttemptQuestion[] = [];
    for (const [sec, list] of grouped.entries()) {
      result.push(...shuffleArray(list, `${attemptId}:sec:${sec}`));
    }
    return result;
  });
  const [currentIdx, setCurrentIdx] = useState(0);
  const [viewLang, setViewLang] = useState<Lang>(lang);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");

  const [answers, setAnswers] = useState<Record<string, LocalAnswer>>(() => {
    const map: Record<string, LocalAnswer> = {};
    initialQuestions.forEach((q, idx) => {
      map[q.id] = {
        response: q.saved_response,
        marked: Boolean(q.marked_for_review),
        visited: idx === 0 || hasResponse(q.saved_response) || Boolean(q.marked_for_review),
        timeSpent: q.time_spent_sec ?? 0,
      };
    });
    return map;
  });

  const sections = useMemo(() => {
    const list: string[] = [];
    for (const q of questions) {
      if (!list.includes(q.section)) list.push(q.section);
    }
    return list;
  }, [questions]);

  const currentQ = questions[currentIdx];
  const currentAns = useMemo<LocalAnswer>(
    () =>
      answers[currentQ.id] ?? {
        response: null,
        marked: false,
        visited: true,
        timeSpent: 0,
      },
    [answers, currentQ.id],
  );

  // Server-authoritative countdown timer
  const [remainingSec, setRemainingSec] = useState<number>(() => {
    if (!deadlineAt) return 3600;
    return Math.max(0, Math.floor((new Date(deadlineAt).getTime() - Date.now()) / 1000));
  });

  const submittedRef = useRef(false);
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const persistOne = useCallback(
    async (questionId: string, state: LocalAnswer) => {
      setSaveState("saving");
      try {
        const supabase = createClient();
        await supabase.rpc("save_answer", {
          p_attempt_id: attemptId,
          p_question_id: questionId,
          p_response: state.response,
          p_marked: state.marked,
          p_time_spent: state.timeSpent,
        });
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    },
    [attemptId],
  );

  const handleSubmitTest = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const supabase = createClient();
      const q = questions[currentIdx];
      if (q && answersRef.current[q.id]) {
        await persistOne(q.id, answersRef.current[q.id]);
      }
      await supabase.rpc("submit_attempt", { p_attempt_id: attemptId });
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      router.push(`/tests/result/${attemptId}`);
    } catch {
      submittedRef.current = false;
      setSubmitting(false);
    }
  }, [attemptId, currentIdx, persistOne, questions, router]);

  // Countdown tick + auto-submit on expiry
  useEffect(() => {
    if (!deadlineAt) return;
    const tick = setInterval(() => {
      const left = Math.max(0, Math.floor((new Date(deadlineAt).getTime() - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) {
        clearInterval(tick);
        handleSubmitTest();
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [deadlineAt, handleSubmitTest]);

  // Time spent per active question + autosave every 15s
  useEffect(() => {
    const qid = currentQ.id;
    const timer = setInterval(() => {
      setAnswers((prev) => ({
        ...prev,
        [qid]: {
          ...(prev[qid] ?? { response: null, marked: false, visited: true, timeSpent: 0 }),
          timeSpent: (prev[qid]?.timeSpent ?? 0) + 1,
        },
      }));
    }, 1000);

    const autosave = setInterval(() => {
      const st = answersRef.current[qid];
      if (st) persistOne(qid, st);
    }, 15_000);

    return () => {
      clearInterval(timer);
      clearInterval(autosave);
    };
  }, [currentQ.id, persistOne]);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(questions.length - 1, nextIdx));
      const nextQ = questions[clamped];
      setAnswers((prev) => ({
        ...prev,
        [nextQ.id]: {
          ...(prev[nextQ.id] ?? { response: null, marked: false, visited: true, timeSpent: 0 }),
          visited: true,
        },
      }));
      setCurrentIdx(clamped);
    },
    [questions],
  );

  const updateCurrentResponse = useCallback(
    (response: QuestionResponse | null) => {
      const nextState: LocalAnswer = {
        ...currentAns,
        response,
        visited: true,
      };
      setAnswers((prev) => ({ ...prev, [currentQ.id]: nextState }));
      persistOne(currentQ.id, nextState);
    },
    [currentAns, currentQ.id, persistOne],
  );

  const handleClear = useCallback(() => {
    updateCurrentResponse(null);
  }, [updateCurrentResponse]);

  const handleMarkNext = useCallback(() => {
    const nextState: LocalAnswer = {
      ...currentAns,
      marked: true,
      visited: true,
    };
    setAnswers((prev) => ({ ...prev, [currentQ.id]: nextState }));
    persistOne(currentQ.id, nextState);
    if (currentIdx + 1 < questions.length) goToIndex(currentIdx + 1);
  }, [currentAns, currentIdx, currentQ.id, goToIndex, persistOne, questions.length]);

  const handleSaveNext = useCallback(() => {
    persistOne(currentQ.id, currentAns);
    if (currentIdx + 1 < questions.length) goToIndex(currentIdx + 1);
  }, [currentAns, currentIdx, currentQ.id, goToIndex, persistOne, questions.length]);

  // Desktop keyboard shortcuts (N next, P previous, M mark, C clear)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      if (k === "n") handleSaveNext();
      else if (k === "p") goToIndex(currentIdx - 1);
      else if (k === "m") handleMarkNext();
      else if (k === "c") handleClear();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentIdx, goToIndex, handleClear, handleMarkNext, handleSaveNext]);

  // 5-state palette stats
  const counts = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let marked = 0;
    let answeredMarked = 0;
    let notVisited = 0;

    for (const q of questions) {
      const st = answers[q.id];
      const has = hasResponse(st?.response);
      if (!st?.visited) notVisited += 1;
      else if (has && st.marked) answeredMarked += 1;
      else if (st.marked) marked += 1;
      else if (has) answered += 1;
      else notAnswered += 1;
    }
    return { answered, notAnswered, marked, answeredMarked, notVisited };
  }, [answers, questions]);

  const paletteClass = (qId: string, isCurrent: boolean) => {
    const st = answers[qId];
    const has = hasResponse(st?.response);
    let base = "bg-slate-100 text-slate-600 border-slate-200"; // not visited
    if (st?.visited) {
      if (has && st.marked) base = "bg-purple-600 text-white border-purple-700";
      else if (st.marked) base = "bg-amber-500 text-white border-amber-600";
      else if (has) base = "bg-emerald-600 text-white border-emerald-700";
      else base = "bg-red-50 text-red-700 border-red-300";
    }
    return `${base} ${isCurrent ? "ring-2 ring-offset-1 ring-[#1d4ed8]" : ""}`;
  };

  return (
    <div className="space-y-4">
      {/* Top CBT Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-14 z-20">
        <div className="flex flex-wrap items-center gap-2">
          {sections.map((sec) => {
            const firstIdx = questions.findIndex((q) => q.section === sec);
            const active = currentQ.section === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => goToIndex(firstIdx)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  active
                    ? "bg-[#1d4ed8] text-white border-[#1d4ed8]"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-slate-500">
            {saveState === "saving" ? "Saving..." : saveState === "error" ? "Sync retry" : "Saved"}
          </span>
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-mono text-sm font-semibold tabular-nums border ${
              remainingSec < 120
                ? "bg-red-50 text-red-700 border-red-200"
                : "bg-slate-50 text-slate-900 border-slate-200"
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatDuration(remainingSec)}
          </div>
          <button
            type="button"
            onClick={() => setConfirmSubmit(true)}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800"
          >
            {t("cbt", "submitTest", viewLang)}
          </button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Question Area */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="text-sm font-semibold text-slate-900 tabular-nums">
              Q.{currentIdx + 1} / {questions.length}{" "}
              <span className="text-xs font-normal text-slate-500 ml-2">
                +{currentQ.marks} / -{currentQ.negative_marks}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setViewLang((l) => (l === "en" ? "hi" : "en"))}
              className="px-2.5 py-1 rounded-md border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {viewLang === "en" ? "हिंदी" : "English"}
            </button>
          </div>

          <MarkdownView content={tr(currentQ.body, viewLang)} className="text-slate-900 font-medium" />
          {currentQ.code_snippet && (
            <CodeBlock code={currentQ.code_snippet} language={currentQ.language} />
          )}

          {currentQ.type === "mcq" ? (
            <div className="space-y-2.5">
              {(currentQ.options ?? []).map((opt) => {
                const chosen = currentAns.response?.option_id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateCurrentResponse({ option_id: opt.id })}
                    className={`w-full text-left flex items-start gap-3 p-3.5 rounded-xl border transition-colors ${
                      chosen
                        ? "border-[#1d4ed8] bg-[#eff6ff] text-slate-900"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span className="w-6 h-6 rounded-md border border-slate-300 bg-white text-xs font-semibold uppercase flex items-center justify-center shrink-0">
                      {opt.id}
                    </span>
                    <span className="text-sm">{tr(opt.text, viewLang)}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <input
              type="text"
              value={currentAns.response?.text ?? ""}
              onChange={(e) => updateCurrentResponse({ text: e.target.value })}
              placeholder="Type your answer..."
              className="w-full max-w-md rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          )}

          {/* Action Bar */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleMarkNext}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-medium hover:bg-amber-100"
              >
                <Flag className="w-3.5 h-3.5" />
                {t("cbt", "markNext", viewLang)}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {t("cbt", "clearResponse", viewLang)}
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => goToIndex(currentIdx - 1)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 disabled:opacity-40"
              >
                {t("cbt", "previous", viewLang)}
              </button>
              <button
                type="button"
                onClick={handleSaveNext}
                className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-medium hover:bg-[#1e40af]"
              >
                {t("cbt", "saveNext", viewLang)}
              </button>
            </div>
          </div>
        </div>

        {/* 5-State Question Palette */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Question Palette</h2>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => goToIndex(i)}
                className={`h-9 rounded-lg border text-xs font-semibold tabular-nums transition-all ${paletteClass(
                  q.id,
                  i === currentIdx,
                )}`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-emerald-600 inline-block" />
              {t("cbt", "answered", viewLang)} ({counts.answered})
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-red-50 border border-red-300 inline-block" />
              {t("cbt", "notAnswered", viewLang)} ({counts.notAnswered})
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-amber-500 inline-block" />
              {t("cbt", "marked", viewLang)} ({counts.marked})
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-purple-600 inline-block" />
              {t("cbt", "answeredMarked", viewLang)} ({counts.answeredMarked})
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-slate-100 border border-slate-200 inline-block" />
              {t("cbt", "notVisited", viewLang)} ({counts.notVisited})
            </div>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {confirmSubmit && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Submit this test?</h3>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5">
                <div className="text-lg font-bold text-emerald-800 tabular-nums">
                  {counts.answered + counts.answeredMarked}
                </div>
                Answered
              </div>
              <div className="rounded-lg bg-red-50 border border-red-200 p-2.5">
                <div className="text-lg font-bold text-red-800 tabular-nums">
                  {counts.notAnswered + counts.notVisited}
                </div>
                Unanswered
              </div>
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5">
                <div className="text-lg font-bold text-amber-800 tabular-nums">
                  {counts.marked + counts.answeredMarked}
                </div>
                Marked
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700"
              >
                Resume test
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitTest}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 disabled:opacity-60"
              >
                <CheckCircle2 className="w-4 h-4" />
                {submitting ? "Scoring..." : "Confirm submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
