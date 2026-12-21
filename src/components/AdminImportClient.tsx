"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { bulkQuestionRowSchema, parseCsv, safeCsvCell, type BulkQuestionRow } from "@/lib/utils";
import type { Subject, Topic } from "@/lib/types";

const TEMPLATE_HEADERS = [
  "subject_slug",
  "topic_slug",
  "type",
  "body_en",
  "body_hi",
  "option_a",
  "option_b",
  "option_c",
  "option_d",
  "correct_option",
  "accepted_blanks",
  "explanation_en",
  "explanation_hi",
  "code_snippet",
  "language",
  "difficulty",
  "marks",
  "negative_marks",
  "year",
  "shift",
  "source",
  "licence",
];

export function AdminImportClient({
  subjects,
  topics,
}: {
  subjects: Subject[];
  topics: Topic[];
}) {
  const [validRows, setValidRows] = useState<BulkQuestionRow[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [publishDirectly, setPublishDirectly] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const downloadTemplate = () => {
    const sample = [
      TEMPLATE_HEADERS.join(","),
      [
        "quant",
        "percentage",
        "mcq",
        "What is 10% of 200?",
        "200 का 10% क्या है?",
        "10",
        "20",
        "30",
        "40",
        "b",
        "",
        "10% of 200 = 20",
        "200 का 10% = 20",
        "",
        "",
        "1",
        "2",
        "0.5",
        "",
        "",
        "Sample (original)",
        "CC0-1.0",
      ]
        .map(safeCsvCell)
        .join(","),
    ].join("\n");

    const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "taiyari-questions-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResultMsg(null);
    setErrors([]);
    setValidRows([]);

    const text = await file.text();
    let rawRows: Record<string, unknown>[] = [];
    if (file.name.toLowerCase().endsWith(".json")) {
      try {
        const parsed = JSON.parse(text);
        rawRows = Array.isArray(parsed) ? parsed : [];
      } catch {
        setErrors(["Invalid JSON file."]);
        return;
      }
    } else {
      rawRows = parseCsv(text);
    }

    const ok: BulkQuestionRow[] = [];
    const errs: string[] = [];
    const subjectSlugs = new Set(subjects.map((s) => s.slug));

    rawRows.forEach((raw, idx) => {
      const check = bulkQuestionRowSchema.safeParse(raw);
      if (!check.success) {
        errs.push(`Row ${idx + 2}: ${check.error.issues[0]?.message ?? "Invalid row"}`);
        return;
      }
      if (!subjectSlugs.has(check.data.subject_slug)) {
        errs.push(`Row ${idx + 2}: Unknown subject_slug "${check.data.subject_slug}"`);
        return;
      }
      ok.push(check.data);
    });

    setValidRows(ok);
    setErrors(errs);
  };

  const handleCommit = async () => {
    if (validRows.length === 0) return;
    setCommitting(true);
    setResultMsg(null);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const subMap = new Map(subjects.map((s) => [s.slug, s.id]));
    const topicMap = new Map(topics.map((tp) => [`${tp.subject_id}:${tp.slug}`, tp.id]));

    let inserted = 0;
    for (const row of validRows) {
      const subjectId = subMap.get(row.subject_slug);
      if (!subjectId) continue;
      const topicId = row.topic_slug ? topicMap.get(`${subjectId}:${row.topic_slug}`) ?? null : null;

      const { data: q, error } = await supabase
        .from("questions")
        .insert({
          subject_id: subjectId,
          topic_id: topicId,
          type: row.type,
          body: { en: row.body_en, hi: row.body_hi },
          options:
            row.type === "mcq"
              ? [
                  { id: "a", text: { en: row.option_a } },
                  { id: "b", text: { en: row.option_b } },
                  { id: "c", text: { en: row.option_c } },
                  { id: "d", text: { en: row.option_d } },
                ].filter((o) => o.text.en)
              : [],
          code_snippet: row.code_snippet || null,
          language: row.language || null,
          difficulty: row.difficulty,
          marks: row.marks,
          negative_marks: row.negative_marks,
          year: row.year ? Number(row.year) : null,
          shift: row.shift || null,
          source: row.source,
          licence: row.licence,
          status: publishDirectly ? "published" : "needs_review",
          created_by: user?.id ?? null,
        })
        .select("id")
        .single();

      if (error || !q) continue;

      await supabase.from("question_answers").insert({
        question_id: q.id,
        correct: row.type === "mcq" ? { option_id: row.correct_option || "a" } : null,
        accepted:
          row.type === "fill_blank"
            ? row.accepted_blanks.split("|").map((s) => s.trim()).filter(Boolean)
            : [],
        explanation: { en: row.explanation_en, hi: row.explanation_hi },
      });
      inserted += 1;
    }

    await supabase.from("admin_audit").insert({
      admin_id: user?.id,
      action: "bulk_import",
      entity: "questions",
      details: { count: inserted, published: publishDirectly },
    });

    setResultMsg(`Imported ${inserted} question(s) as ${publishDirectly ? "published" : "needs_review"}.`);
    setValidRows([]);
    setCommitting(false);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">1. Download CSV Template</h2>
            <p className="text-xs text-slate-500">Every row requires source &amp; licence. Supports CSV or JSON upload.</p>
          </div>
          <button
            type="button"
            onClick={downloadTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" /> CSV template
          </button>
        </div>

        <label className="block border-2 border-dashed border-slate-300 rounded-xl p-6 text-center cursor-pointer hover:border-[#1d4ed8]">
          <Upload className="w-5 h-5 mx-auto text-slate-400 mb-1" />
          <span className="text-sm text-slate-700">Choose a CSV or JSON file for dry-run validation</span>
          <input type="file" accept=".csv,.json" onChange={handleFile} className="hidden" />
        </label>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={publishDirectly}
            onChange={(e) => setPublishDirectly(e.target.checked)}
          />
          Publish directly (default: lands in <code>needs_review</code>)
        </label>
      </div>

      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-900 space-y-1">
          <div className="font-semibold">Validation errors ({errors.length})</div>
          {errors.slice(0, 15).map((e) => (
            <div key={e}>• {e}</div>
          ))}
        </div>
      )}

      {validRows.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="text-sm font-semibold text-emerald-800">
            Dry-run passed: {validRows.length} valid row(s) ready to import.
          </div>
          <ul className="text-xs text-slate-600 space-y-1 max-h-40 overflow-y-auto">
            {validRows.slice(0, 10).map((r, i) => (
              <li key={i}>• [{r.subject_slug}] {r.body_en} ({r.source})</li>
            ))}
          </ul>
          <button
            type="button"
            disabled={committing}
            onClick={handleCommit}
            className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
          >
            {committing ? "Importing..." : `Commit ${validRows.length} questions`}
          </button>
        </div>
      )}

      {resultMsg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-900">
          {resultMsg}
        </div>
      )}
    </div>
  );
}
