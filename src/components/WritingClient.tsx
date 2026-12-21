"use client";

import { useEffect, useState } from "react";
import { Sparkles, Eye } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { t, tr } from "@/lib/i18n";
import type { Lang, Question } from "@/lib/types";
import { MarkdownView } from "./MarkdownView";

function readDraft(promptId: string): string {
  if (typeof window === "undefined" || !promptId) return "";
  try {
    return window.localStorage.getItem(`taiyari_writing_draft_${promptId}`) ?? "";
  } catch {
    return "";
  }
}

export function WritingClient({
  prompts,
  lang,
  initialRemaining,
}: {
  prompts: Question[];
  lang: Lang;
  initialRemaining: number;
}) {
  const [selectedId, setSelectedId] = useState(prompts[0]?.id ?? "");
  const [text, setText] = useState(() => readDraft(prompts[0]?.id ?? ""));
  const [modelAnswer, setModelAnswer] = useState<string | null>(null);
  const [aiFeedback, setAiFeedback] = useState("");
  const [remaining, setRemaining] = useState(initialRemaining);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = prompts.find((p) => p.id === selectedId);
  const draftKey = `taiyari_writing_draft_${selectedId}`;

  const selectPrompt = (nextId: string) => {
    setSelectedId(nextId);
    setText(readDraft(nextId));
    setModelAnswer(null);
    setAiFeedback("");
    setError(null);
  };

  useEffect(() => {
    if (!selectedId) return;
    try {
      localStorage.setItem(draftKey, text);
    } catch {
      // Ignore storage quota issues
    }
  }, [draftKey, selectedId, text]);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  const handleShowModel = async () => {
    if (!selected) return;
    setError(null);
    try {
      const supabase = createClient();
      const { data } = await supabase.rpc("get_solution", { p_question_id: selected.id });
      if (data?.model_answer) {
        setModelAnswer(tr(data.model_answer, lang));
      } else {
        // Fallback: call check_answer once to log attempt & reveal model answer
        const { data: chk } = await supabase.rpc("check_answer", {
          p_question_id: selected.id,
          p_response: { text: text.slice(0, 50) || "draft" },
          p_mode: "practice",
        });
        setModelAnswer(tr(chk?.model_answer, lang) || "No model answer stored yet.");
      }
    } catch {
      try {
        const supabase = createClient();
        const { data: chk } = await supabase.rpc("check_answer", {
          p_question_id: selected.id,
          p_response: { text: text.slice(0, 50) || "draft" },
          p_mode: "practice",
        });
        setModelAnswer(tr(chk?.model_answer, lang) || "No model answer stored yet.");
      } catch {
        setError("Could not load model answer.");
      }
    }
  };

  const handleRequestFeedback = async () => {
    if (!selected || wordCount < 15) {
      setError("Write at least 15 words before requesting AI feedback.");
      return;
    }
    setLoadingFeedback(true);
    setAiFeedback("");
    setError(null);
    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Evaluate my descriptive answer:\n\n${text}`,
          lang,
          intent: "writing_feedback",
          questionContext: {
            body: tr(selected.body, lang),
          },
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({ error: "AI feedback unavailable." }));
        setError(j.error ?? "AI feedback unavailable.");
        setLoadingFeedback(false);
        return;
      }
      const rem = res.headers.get("X-AI-Remaining");
      if (rem !== null) setRemaining(Number(rem));
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) return;
      let acc = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setAiFeedback(acc);
      }
    } catch {
      setError("Network error while requesting AI feedback.");
    } finally {
      setLoadingFeedback(false);
    }
  };

  if (prompts.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
        No descriptive writing prompts published yet.
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap gap-2">
        {prompts.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPrompt(p.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              selectedId === p.id
                ? "bg-[#1d4ed8] text-white border-[#1d4ed8]"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            Prompt {i + 1}
          </button>
        ))}
      </div>

      {selected && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="text-base font-medium text-slate-900">
            {tr(selected.body, lang)}
          </div>

          <textarea
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your essay, letter, or application here... (autosaved locally in your browser)"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
            <span className="tabular-nums font-medium">Word count: {wordCount}</span>
            <span className="tabular-nums">AI questions left today: {remaining}</span>
          </div>

          {error && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
              {error}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleShowModel}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              <Eye className="w-4 h-4" /> View model answer
            </button>
            <button
              type="button"
              disabled={loadingFeedback}
              onClick={handleRequestFeedback}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {loadingFeedback ? "Reviewing..." : "Get AI Rubric Feedback"}
            </button>
          </div>

          {modelAnswer && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
              <div className="text-xs font-semibold uppercase text-emerald-800">Model Answer / Structure</div>
              <MarkdownView content={modelAnswer} className="text-sm" />
            </div>
          )}

          {aiFeedback && (
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 space-y-2">
              <div className="text-xs font-semibold uppercase text-blue-800">
                AI Feedback (5-point rubric) — {t("common", "aiDisclaimer", lang)}
              </div>
              <MarkdownView content={aiFeedback} className="text-sm" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
