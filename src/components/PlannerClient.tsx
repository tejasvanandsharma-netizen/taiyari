"use client";

import { useState } from "react";
import { RefreshCw, CheckSquare, Square } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { generateWeeklyPlan } from "@/lib/utils";
import type { Lang, Subject, Track } from "@/lib/types";

interface PlanTaskRow {
  id: string;
  date: string;
  subject_id: string | null;
  label: string;
  minutes: number;
  done: boolean;
}

export function PlannerClient({
  initialTasks,
  subjects,
  weakSubjectIds,
  initialHours,
  tracks,
  lang,
}: {
  initialTasks: PlanTaskRow[];
  subjects: Subject[];
  weakSubjectIds: string[];
  initialHours: number;
  tracks: Track[];
  lang: Lang;
}) {
  const [tasks, setTasks] = useState<PlanTaskRow[]>(initialTasks);
  const [dailyHours, setDailyHours] = useState(initialHours);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const todayIso = new Date().toISOString().slice(0, 10);
      const generated = generateWeeklyPlan({
        startDate: todayIso,
        dailyHours,
        subjects,
        weakSubjectIds,
        tracks,
        lang,
      });

      // Clear unfinished upcoming tasks from today onwards before inserting new plan
      await supabase
        .from("plan_tasks")
        .delete()
        .eq("user_id", user.id)
        .gte("date", todayIso);

      const { data, error: insErr } = await supabase
        .from("plan_tasks")
        .insert(
          generated.map((g) => ({
            user_id: user.id,
            date: g.date,
            subject_id: g.subjectId,
            label: g.label,
            minutes: g.minutes,
            done: false,
          })),
        )
        .select("*")
        .order("date", { ascending: true });

      if (insErr) {
        setError(insErr.message);
      } else {
        setTasks((data ?? []) as PlanTaskRow[]);
      }
    } catch {
      setError("Could not generate study plan.");
    } finally {
      setGenerating(false);
    }
  };

  const toggleTask = async (task: PlanTaskRow) => {
    const nextDone = !task.done;
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: nextDone } : t)));
    try {
      const supabase = createClient();
      await supabase.from("plan_tasks").update({ done: nextDone }).eq("id", task.id);
    } catch {
      // Revert if failed
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: !nextDone } : t)));
    }
  };

  const grouped = new Map<string, PlanTaskRow[]>();
  for (const row of tasks) {
    const list = grouped.get(row.date) ?? [];
    list.push(row);
    grouped.set(row.date, list);
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Daily study hours
          </label>
          <input
            type="number"
            min={0.5}
            max={16}
            step={0.5}
            value={dailyHours}
            onChange={(e) => setDailyHours(Number(e.target.value))}
            className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
          />
        </div>
        <button
          type="button"
          disabled={generating}
          onClick={handleGenerate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
        >
          <RefreshCw className="w-4 h-4" />
          {generating ? "Generating..." : "Generate 7-day plan"}
        </button>
        <p className="text-xs text-slate-500">
          Rule-based (no AI): prioritises subject weights and weak topics automatically.
        </p>
      </div>

      {error && <p className="text-xs text-red-700">{error}</p>}

      {tasks.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
          Click <strong>Generate 7-day plan</strong> to build your weekly schedule.
        </div>
      ) : (
        <div className="space-y-3">
          {Array.from(grouped.entries()).map(([date, dayTasks]) => (
            <div key={date} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700 tabular-nums">
                {date}
              </div>
              <ul className="divide-y divide-slate-100">
                {dayTasks.map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      onClick={() => toggleTask(task)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
                    >
                      <span className="inline-flex items-center gap-2.5 text-sm">
                        {task.done ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className={task.done ? "line-through text-slate-400" : "text-slate-900"}>
                          {task.label}
                        </span>
                      </span>
                      <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
                        {task.minutes} min
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
