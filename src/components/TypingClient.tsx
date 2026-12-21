"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { computeTypingMetrics, formatDuration } from "@/lib/utils";

// Original public-domain-style short English practice passages (no copyrighted material)
const PASSAGES = [
  "Consistent daily practice builds lasting confidence for competitive examinations. Focus first on understanding basic concepts clearly, then gradually increase your speed and accuracy while avoiding careless mistakes.",
  "Public libraries open doors to knowledge for every student regardless of income. Quiet reading rooms, reliable reference books, and disciplined schedules help learners prepare calmly for long-term goals.",
  "Clear writing uses short sentences, direct verbs, and logical structure. Before submitting an essay or formal application, take one quiet minute to review grammar, spelling, and tone.",
];

export function TypingClient({ bestWpmInitial }: { bestWpmInitial: number | null }) {
  const [passageIdx, setPassageIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [bestWpm, setBestWpm] = useState<number | null>(bestWpmInitial);
  const [savedMsg, setSavedMsg] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const target = PASSAGES[passageIdx];
  const metrics = computeTypingMetrics(target, typed, elapsed);

  useEffect(() => {
    if (!started || finished) return;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, finished]);

  const handleSave = async (finalWpm: number) => {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const today = new Date().toISOString().slice(0, 10);
      const nextBest = bestWpm === null ? finalWpm : Math.max(bestWpm, finalWpm);
      const { data: existing } = await supabase
        .from("daily_activity")
        .select("questions_answered, minutes, typing_best_wpm")
        .eq("user_id", user.id)
        .eq("day", today)
        .maybeSingle();

      await supabase.from("daily_activity").upsert({
        user_id: user.id,
        day: today,
        questions_answered: existing?.questions_answered ?? 0,
        minutes: (existing?.minutes ?? 0) + 1,
        typing_best_wpm: Math.max(existing?.typing_best_wpm ?? 0, nextBest),
      });
      setBestWpm(nextBest);
      setSavedMsg(true);
    } catch {
      // Non-critical client-side practice save
    }
  };

  const handleChange = (val: string) => {
    if (!started && val.length > 0) setStarted(true);
    setTyped(val);
    if (val.length >= target.length && !finished) {
      setFinished(true);
      const doneMetrics = computeTypingMetrics(target, val, Math.max(1, elapsed));
      handleSave(doneMetrics.wpm);
    }
  };

  const handleReset = (nextIdx = passageIdx) => {
    setPassageIdx(nextIdx);
    setTyped("");
    setElapsed(0);
    setStarted(false);
    setFinished(false);
    setSavedMsg(false);
    inputRef.current?.focus();
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {PASSAGES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handleReset(i)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              passageIdx === i
                ? "bg-[#1d4ed8] text-white border-[#1d4ed8]"
                : "bg-white text-slate-700 border-slate-300"
            }`}
          >
            Passage {i + 1}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-xs text-slate-500">Speed</div>
          <div className="text-xl font-bold tabular-nums text-slate-900">{metrics.wpm} WPM</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-xs text-slate-500">Accuracy</div>
          <div className="text-xl font-bold tabular-nums text-emerald-700">{metrics.accuracy}%</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-xs text-slate-500">Time</div>
          <div className="text-xl font-bold tabular-nums text-slate-900">{formatDuration(elapsed)}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="text-xs text-slate-500">Today&apos;s best</div>
          <div className="text-xl font-bold tabular-nums text-[#1d4ed8]">
            {bestWpm !== null ? `${bestWpm} WPM` : "—"}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
        <p className="text-base leading-relaxed font-mono select-none bg-slate-50 border border-slate-200 rounded-xl p-4">
          {target.split("").map((ch, i) => {
            let cls = "text-slate-500";
            if (i < typed.length) {
              cls = typed[i] === ch ? "text-emerald-700 bg-emerald-50" : "text-red-700 bg-red-100";
            } else if (i === typed.length) {
              cls = "bg-blue-200 text-slate-900";
            }
            return (
              <span key={i} className={cls}>
                {ch}
              </span>
            );
          })}
        </p>

        <textarea
          ref={inputRef}
          rows={4}
          value={typed}
          disabled={finished}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Start typing the passage above..."
          className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleReset(passageIdx)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-4 h-4" /> Restart
          </button>
          {finished && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              Session complete {savedMsg ? "· saved to activity!" : ""}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
