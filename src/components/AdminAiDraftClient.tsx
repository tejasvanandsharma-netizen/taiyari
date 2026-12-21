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
  const [count, setCount] = useState(3);
  const [difficulty, setDifficulty] = useState(1);
  const [sourceText, setSourceText] = useState("");
  const [source, setSource] = useState("Original notes + AI-drafted");
  const [licence, setLicence] = useState("CC-BY-4.0");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const filteredTopics = topics.filter((tp) => tp.subject_id === subjectId);

  const handleDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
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
          sourceText,
          source,
          licence,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error ?? "AI drafting failed.");
      } else {
        setMsg(`Created ${data.created} draft question(s) in needs_review queue.`);
        setSourceText("");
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
          AI-drafted questions are saved with <code>status = needs_review</code> and <code>ai_generated = true</code>.
          Always verify facts and calculations before approving them.
        </span>
      </div>

      <form onSubmit={handleDraft} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
            <select value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setTopicId(""); }} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{tr(s.name, "en")}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Topic (optional)</label>
            <select value={topicId} onChange={(e) => setTopicId(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
              <option value="">None</option>
              {filteredTopics.map((tp) => (
                <option key={tp.id} value={tp.id}>{tr(tp.name, "en")}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
            <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
              <option value="mcq">MCQ</option>
              <option value="fill_blank">Fill Blank</option>
              <option value="subjective">Subjective</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Count (1–10)</label>
            <input type="number" min={1} max={10} value={count} onChange={(e) => setCount(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Difficulty</label>
            <select value={difficulty} onChange={(e) => setDifficulty(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
              <option value={1}>1 (Beginner)</option>
              <option value={2}>2 (Intermediate)</option>
              <option value={3}>3 (Hard)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Source material / notes</label>
          <textarea required minLength={10} rows={6} value={sourceText} onChange={(e) => setSourceText(e.target.value)} placeholder="Paste factual notes or textbook summary to draft questions from..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={source} onChange={(e) => setSource(e.target.value)} placeholder="Source attribution" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input required value={licence} onChange={(e) => setLicence(e.target.value)} placeholder="Licence" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>

        {err && <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800">{err}</div>}
        {msg && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
            {msg}{" "}
            <Link href="/admin/questions" className="underline font-semibold">
              Open Review Queue →
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Drafting with Gemini..." : "Draft questions into Review Queue"}
        </button>
      </form>
    </div>
  );
}
