"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { ContentStatus, Question, Subject } from "@/lib/types";
import { tr } from "@/lib/i18n";

export function AdminQuestionsClient({
  initialQuestions,
  subjects,
}: {
  initialQuestions: Question[];
  subjects: Subject[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);

  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [type, setType] = useState<"mcq" | "fill_blank" | "subjective">("mcq");
  const [bodyEn, setBodyEn] = useState("");
  const [bodyHi, setBodyHi] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctOpt, setCorrectOpt] = useState("a");
  const [accepted, setAccepted] = useState("");
  const [explanationEn, setExplanationEn] = useState("");
  const [source, setSource] = useState("");
  const [licence, setLicence] = useState("CC0-1.0");
  const [status, setStatus] = useState<ContentStatus>("needs_review");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const filtered = initialQuestions.filter((q) => {
    if (statusFilter !== "all" && q.status !== statusFilter) return false;
    if (sourceFilter === "sample" && !q.source.toLowerCase().includes("sample")) return false;
    return true;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (status === "published" && (!source.trim() || !licence.trim())) {
      setErr("Source and licence are required before publishing.");
      return;
    }

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: q, error: qErr } = await supabase
      .from("questions")
      .insert({
        subject_id: subjectId,
        type,
        body: { en: bodyEn.trim(), hi: bodyHi.trim() },
        options:
          type === "mcq"
            ? [
                { id: "a", text: { en: optA } },
                { id: "b", text: { en: optB } },
                { id: "c", text: { en: optC } },
                { id: "d", text: { en: optD } },
              ]
            : [],
        source: source.trim(),
        licence: licence.trim(),
        status,
        created_by: user?.id ?? null,
      })
      .select("id")
      .single();

    if (qErr || !q) {
      setErr(qErr?.message ?? "Failed to create question.");
      return;
    }

    await supabase.from("question_answers").insert({
      question_id: q.id,
      correct: type === "mcq" ? { option_id: correctOpt } : null,
      accepted:
        type === "fill_blank"
          ? accepted.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
      explanation: { en: explanationEn.trim() },
      model_answer: type === "subjective" ? { en: explanationEn.trim() } : {},
    });

    await supabase.from("admin_audit").insert({
      admin_id: user?.id,
      action: `question_created_${status}`,
      entity: "questions",
      entity_id: q.id,
    });

    setMsg("Question saved.");
    setBodyEn("");
    setBodyHi("");
    setShowForm(false);
    router.refresh();
  };

  const updateStatus = async (q: Question, nextStatus: ContentStatus) => {
    setErr(null);
    if (nextStatus === "published" && (!q.source?.trim() || !q.licence?.trim())) {
      setErr("Cannot publish without source and licence.");
      return;
    }
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("questions")
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", q.id);

    if (error) {
      setErr(error.message);
      return;
    }
    await supabase.from("admin_audit").insert({
      admin_id: user?.id,
      action: `question_${nextStatus}`,
      entity: "questions",
      entity_id: q.id,
    });
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
          >
            <option value="all">All statuses</option>
            <option value="needs_review">Needs review</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="unpublished">Unpublished</option>
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs bg-white"
          >
            <option value="all">All sources</option>
            <option value="sample">Sample only</option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="px-4 py-1.5 rounded-lg bg-[#1d4ed8] text-white text-xs font-medium hover:bg-[#1e40af]"
        >
          {showForm ? "Close form" : "+ Add question"}
        </button>
      </div>

      {err && <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800">{err}</div>}
      {msg && <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">{msg}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{tr(s.name, "en")}</option>
              ))}
            </select>
            <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
              <option value="mcq">MCQ</option>
              <option value="fill_blank">Fill in the blank</option>
              <option value="subjective">Subjective</option>
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value as ContentStatus)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
              <option value="needs_review">Needs review</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <textarea required rows={2} value={bodyEn} onChange={(e) => setBodyEn(e.target.value)} placeholder="Question (English)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <textarea rows={2} value={bodyHi} onChange={(e) => setBodyHi(e.target.value)} placeholder="Question (Hindi, optional)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          {type === "mcq" && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
              <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
              <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
              <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs" />
              <select value={correctOpt} onChange={(e) => setCorrectOpt(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs bg-white">
                <option value="a">Ans: A</option>
                <option value="b">Ans: B</option>
                <option value="c">Ans: C</option>
                <option value="d">Ans: D</option>
              </select>
            </div>
          )}
          {type === "fill_blank" && (
            <input value={accepted} onChange={(e) => setAccepted(e.target.value)} placeholder="Accepted answers (comma-separated)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          )}
          <textarea rows={2} value={explanationEn} onChange={(e) => setExplanationEn(e.target.value)} placeholder="Explanation / model answer (English)" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={source} onChange={(e) => setSource(e.target.value)} placeholder="Source (required to publish)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input required value={licence} onChange={(e) => setLicence(e.target.value)} placeholder="Licence (e.g. CC0-1.0, CC-BY-4.0)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af]">
            Save question
          </button>
        </form>
      )}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {filtered.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No questions match this filter.</p>
        ) : (
          filtered.map((q) => (
            <div key={q.id} className="p-4 flex flex-wrap items-start justify-between gap-3 text-sm">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="font-medium text-slate-900">{tr(q.body, "en")}</div>
                <div className="text-xs text-slate-500 flex flex-wrap gap-2">
                  <span className="uppercase">{q.type}</span>
                  <span>Status: <strong>{q.status}</strong></span>
                  <span>Source: {q.source || "missing"}</span>
                  <span>Licence: {q.licence || "missing"}</span>
                  {q.ai_generated && <span className="text-amber-700 font-medium">AI-drafted</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {q.status !== "published" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(q, "published")}
                    className="px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium"
                  >
                    Approve / Publish
                  </button>
                )}
                {q.status !== "unpublished" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(q, "unpublished")}
                    className="px-2.5 py-1 rounded bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
                  >
                    Unpublish
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
