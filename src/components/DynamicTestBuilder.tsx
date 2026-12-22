"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle, Play } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { tr } from "@/lib/i18n";
import { shuffleArray } from "@/lib/utils";
import type { AttemptMode, Lang, Subject, Topic } from "@/lib/types";

export function DynamicTestBuilder({
  subjects,
  topics,
  lang,
}: {
  subjects: Subject[];
  topics: Topic[];
  lang: Lang;
}) {
  const router = useRouter();
  const [subjectId, setSubjectId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [count, setCount] = useState(15);
  const [mode, setMode] = useState<AttemptMode>("mock");
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredTopics = topics.filter((tp) => !subjectId || tp.subject_id === subjectId);

  const handleStart = async () => {
    setStarting(true);
    setError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      const allowedSubIds = subjects.map((s) => s.id);
      let query = supabase
        .from("questions")
        .select("id")
        .eq("status", "published")
        .in("type", ["mcq", "fill_blank"])
        .limit(200);

      if (subjectId) {
        query = query.eq("subject_id", subjectId);
      } else if (allowedSubIds.length > 0) {
        query = query.in("subject_id", allowedSubIds);
      }
      if (topicId) query = query.eq("topic_id", topicId);

      const { data: pool, error: poolErr } = await query;
      if (poolErr || !pool || pool.length === 0) {
        setError("No published questions found for this subject/chapter yet.");
        setStarting(false);
        return;
      }

      // Prioritise questions NOT recently answered, and shuffle fresh every attempt!
      let seenIds = new Set<string>();
      if (user) {
        const { data: recent } = await supabase
          .from("attempt_answers")
          .select("question_id, attempts!inner(user_id)")
          .eq("attempts.user_id", user.id)
          .limit(200);
        seenIds = new Set((recent ?? []).map((r) => r.question_id as string));
      }

      const allIds = pool.map((p) => p.id as string);
      const unseen = shuffleArray(allIds.filter((id) => !seenIds.has(id)));
      const seen = shuffleArray(allIds.filter((id) => seenIds.has(id)));
      const chosen = [...unseen, ...seen].slice(0, Math.min(count, allIds.length));

      const durationMin = Math.max(5, Math.round(chosen.length * 1.2));
      const { data: attemptId, error: rpcErr } = await supabase.rpc("start_attempt", {
        p_test_id: null,
        p_mode: mode,
        p_question_ids: chosen,
        p_duration_min: durationMin,
      });

      if (rpcErr || !attemptId) {
        setError(rpcErr?.message ?? "Could not start randomized test.");
        setStarting(false);
        return;
      }

      if (mode === "virtual" && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      router.push(`/tests/attempt/${attemptId}`);
    } catch {
      setError("Failed to generate randomized test.");
      setStarting(false);
    }
  };

  return (
    <div className="bg-white border border-[#1d4ed8] ring-1 ring-blue-100 rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#eff6ff] text-[#1d4ed8] flex items-center justify-center shrink-0">
          <Shuffle className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {lang === "hi"
              ? "नया रैंडम चैप्टर/मॉक टेस्ट शुरू करें"
              : "Start Fresh Randomized Exam-Style Test"}
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            {lang === "hi"
              ? "हर बार अलग व रैंडम प्रश्न — ठीक असली परीक्षा की तरह!"
              : "Every attempt shuffles a fresh set of questions (unattempted first) — just like a real exam."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select
          value={subjectId}
          onChange={(e) => {
            setSubjectId(e.target.value);
            setTopicId("");
          }}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">Mixed (all track subjects)</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {tr(s.name, lang)}
            </option>
          ))}
        </select>

        <select
          value={topicId}
          onChange={(e) => setTopicId(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">All chapters / topics</option>
          {filteredTopics.map((tp) => (
            <option key={tp.id} value={tp.id}>
              {tr(tp.name, lang)}
            </option>
          ))}
        </select>

        <select
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white tabular-nums"
        >
          <option value={10}>10 Questions (~12 min)</option>
          <option value={15}>15 Questions (~18 min)</option>
          <option value={20}>20 Questions (~24 min)</option>
          <option value={25}>25 Questions (~30 min)</option>
          <option value={30}>30 Questions (~36 min)</option>
        </select>

        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as AttemptMode)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="mock">Standard Mock</option>
          <option value="virtual">Virtual Exam (fullscreen)</option>
        </select>
      </div>

      {error && <p className="text-xs text-red-700">{error}</p>}

      <button
        type="button"
        disabled={starting}
        onClick={handleStart}
        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
      >
        <Play className="w-4 h-4" />
        {starting ? "Generating fresh paper..." : "Start Fresh Randomized Test"}
      </button>
    </div>
  );
}
