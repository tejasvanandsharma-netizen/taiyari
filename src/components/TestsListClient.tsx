"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, ListChecks, Play, ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { t, tr } from "@/lib/i18n";
import type { AttemptMode, Lang, TestSummary } from "@/lib/types";

export interface TestWithCount extends TestSummary {
  question_count: number;
}

export function TestsListClient({
  tests,
  lang,
  initialStartId,
}: {
  tests: TestWithCount[];
  lang: Lang;
  initialStartId?: string;
}) {
  const router = useRouter();
  const [selectedTest, setSelectedTest] = useState<TestWithCount | null>(
    tests.find((x) => x.id === initialStartId) ?? null,
  );
  const [mode, setMode] = useState<AttemptMode>("mock");
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = async () => {
    if (!selectedTest) return;
    setStarting(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data: attemptId, error: rpcErr } = await supabase.rpc("start_attempt", {
        p_test_id: selectedTest.id,
        p_mode: mode,
        p_duration_min: selectedTest.duration_min,
      });
      if (rpcErr || !attemptId) {
        setError(rpcErr?.message ?? "Could not start test.");
        setStarting(false);
        return;
      }
      if (mode === "virtual" && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      router.push(`/tests/attempt/${attemptId}`);
    } catch {
      setError("Failed to start test.");
      setStarting(false);
    }
  };

  if (selectedTest) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl space-y-5">
        <div>
          <div className="text-xs uppercase font-semibold text-[#1d4ed8] mb-1">
            {mode === "virtual" ? "Virtual Exam Instructions" : "Test Instructions"}
          </div>
          <h2 className="text-xl font-bold text-slate-900">{tr(selectedTest.title, lang)}</h2>
          <p className="text-sm text-slate-600 mt-1">{tr(selectedTest.description, lang)}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-sm">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="font-bold text-slate-900 tabular-nums">{selectedTest.question_count} Qs</div>
            <div className="text-xs text-slate-500">Questions</div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="font-bold text-slate-900 tabular-nums">{selectedTest.duration_min} min</div>
            <div className="text-xs text-slate-500">Duration</div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="font-bold text-red-700 tabular-nums">-{selectedTest.negative_marking}</div>
            <div className="text-xs text-slate-500">Negative marking</div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
            <div className="font-bold text-slate-900">{mode === "virtual" ? "Virtual" : "Mock"}</div>
            <div className="text-xs text-slate-500">Mode</div>
          </div>
        </div>

        <div className="text-xs text-slate-700 space-y-1.5 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="font-semibold text-slate-900 mb-1">Rules &amp; Controls</div>
          <p>• The timer runs on the server and auto-submits when time expires.</p>
          <p>• Your answers autosave immediately and every 15 seconds. Refreshing resumes safely.</p>
          <p>• Desktop shortcuts: <code>N</code> Next · <code>P</code> Previous · <code>M</code> Mark for review · <code>C</code> Clear.</p>
          <p>• Explanations and correct answers are revealed only after submission.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-700">
            <input type="radio" checked={mode === "mock"} onChange={() => setMode("mock")} />
            Standard Mock
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-700">
            <input type="radio" checked={mode === "virtual"} onChange={() => setMode("virtual")} />
            Virtual Exam (full-screen option)
          </label>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={starting || selectedTest.question_count === 0}
            onClick={handleStart}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
          >
            <Play className="w-4 h-4" />
            {starting ? "Starting..." : "I am ready — Begin test"}
          </button>
          <button
            type="button"
            onClick={() => setSelectedTest(null)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (tests.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
        No published tests match your selected track yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {tests.map((test) => (
        <div key={test.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-2">
            <span className="uppercase font-medium px-2 py-0.5 rounded bg-slate-100">
              {test.kind.replace("_", " ")}
            </span>
            <div className="flex items-center gap-3 tabular-nums">
              <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                <ListChecks className="w-3.5 h-3.5" /> {test.question_count} Qs
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {test.duration_min} min
              </span>
            </div>
          </div>
          <h2 className="font-semibold text-slate-900">{tr(test.title, lang)}</h2>
          <p className="text-xs text-slate-600 mt-1 flex-1">{tr(test.description, lang)}</p>
          <div className="text-[11px] text-slate-500 mt-3">
            -{test.negative_marking} neg · {t("common", "source", lang)}: {test.source} · {test.licence}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode("mock");
                setSelectedTest(test);
              }}
              className="px-3.5 py-1.5 rounded-lg bg-[#1d4ed8] text-white text-xs font-medium hover:bg-[#1e40af]"
            >
              Start Mock ({test.question_count} Qs)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("virtual");
                setSelectedTest(test);
              }}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 text-slate-800 text-xs font-medium hover:bg-slate-50"
            >
              Virtual Exam
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
