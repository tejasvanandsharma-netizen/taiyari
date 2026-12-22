"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Sparkles } from "lucide-react";
import type { Subject, Topic } from "@/lib/types";
import { tr } from "@/lib/i18n";

export function AdminAiDraftClient({
  subjects,
  topics,
}: {
  subjects: Subject[];
  topics: Topic[];
}) {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [topicId, setTopicId] = useState("");
  const [type, setType] = useState<"mcq" | "fill_blank" | "subjective">("mcq");
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState(1);
  const [sourceText, setSourceText] = useState("");
  const [source, setSource] = useState("AI-generated original practice");
  const [licence, setLicence] = useState("CC0-1.0");
  const [createTest, setCreateTest] = useState(true);
  const [testTitle, setTestTitle] = useState("");
  const [durationMin, setDurationMin] = useState(10);
  const [autoPublish, setAutoPublish] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [createdTestId, setCreatedTestId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const filteredTopics = topics.filter((tp) => tp.subject_id === subjectId);

  const handleDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setCreatedTestId(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/ai-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId,
          topicId: topicId || null,
          type,
          count,
          difficulty,
          sourceText: sourceText.trim(),
          source,
          licence,
          createTest,
          testTitle: testTitle.trim(),
          durationMin,
          autoPublish,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error ?? "AI drafting failed.");
      } else {
        setMsg(
          `Generated ${data.created} question(s) as "${data.status}"${
            data.createdTestId ? " and organised them into a new chapter test!" : "."
          }`,
        );
        setCreatedTestId(data.createdTestId ?? null);
        setSourceText("");
        setTestTitle("");
      }
    } catch {
      setErr("Network error while drafting.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          <strong>No typing or pasting required!</strong> Just choose Subject &amp; Chapter and Gemini creates bilingual MCQs + explanations + an organised test in one click. Always review facts &amp; calculations before publishing.
        </span>
      </div>

      <form onSubmit={handleDraft} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
            <select
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setTopicId("");
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {tr(s.name, "en")}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Chapter / Topic (optional)</label>
            <select
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">Mixed across subject</option>
              {filteredTopics.map((tp) => (
                <option key={tp.id} value={tp.id}>
                  {tr(tp.name, "en")}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as typeof type)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="mcq">MCQ</option>
              <option value="fill_blank">Fill Blank</option>
              <option value="subjective">Subjective</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Count (1–20)</label>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white tabular-nums"
            >
              <option value={5}>5 questions</option>
              <option value={10}>10 questions</option>
              <option value={15}>15 questions</option>
              <option value={20}>20 questions</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value={1}>1 (Beginner)</option>
              <option value={2}>2 (Intermediate)</option>
              <option value={3}>3 (Hard)</option>
            </select>
          </div>
        </div>

        {type !== "subjective" && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800">
              <input
                type="checkbox"
                checked={createTest}
                onChange={(e) => setCreateTest(e.target.checked)}
              />
              Auto-organise into a new chapter test for students
            </label>
            {createTest && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  placeholder="Custom test title (optional)"
                  className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
                />
                <input
                  type="number"
                  min={5}
                  max={180}
                  value={durationMin}
                  onChange={(e) => setDurationMin(Number(e.target.value))}
                  placeholder="Minutes"
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white tabular-nums"
                />
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Source notes / text <span className="text-slate-400 font-normal">(optional — leave blank to auto-generate by topic)</span>
          </label>
          <textarea
            rows={4}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Optional: paste notes if you want questions strictly from them, or leave empty and let Gemini generate original chapter questions..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={source} onChange={(e) => setSource(e.target.value)} placeholder="Source attribution" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input required value={licence} onChange={(e) => setLicence(e.target.value)} placeholder="Licence" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={autoPublish}
            onChange={(e) => setAutoPublish(e.target.checked)}
          />
          Publish immediately (unchecked = safer <code>needs_review</code> queue)
        </label>

        {err && <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800">{err}</div>}
        {msg && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 space-x-2">
            <span>{msg}</span>
            <Link href="/admin/questions" className="underline font-semibold">
              Review Queue →
            </Link>
            {createdTestId && (
              <Link href="/tests" className="underline font-semibold">
                View Tests →
              </Link>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Generating with Gemini..." : "Generate Questions & Organise Test"}
        </button>
      </form>
    </div>
  );
}
