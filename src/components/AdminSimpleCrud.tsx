"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ContentStatus, Subject } from "@/lib/types";
import { tr } from "@/lib/i18n";

export function AdminSimpleCrud({
  kind,
  items,
  subjects = [],
}: {
  kind: "tests" | "materials" | "current_affairs" | "job_updates";
  items: Array<Record<string, unknown>>;
  subjects?: Subject[];
}) {
  const router = useRouter();
  const [titleEn, setTitleEn] = useState("");
  const [titleHi, setTitleHi] = useState("");
  const [body, setBody] = useState("");
  const [extra, setExtra] = useState("");
  const [url, setUrl] = useState("");
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [subKind, setSubKind] = useState(
    kind === "tests"
      ? "mock"
      : kind === "materials"
        ? "note"
        : kind === "job_updates"
          ? "notification"
          : "general",
  );
  const [source, setSource] = useState("");
  const [licence, setLicence] = useState("CC0-1.0");
  const [status, setStatus] = useState<ContentStatus>("draft");
  const [err, setErr] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    setErr(null);
    setMsg(null);
    try {
      // 1. Request signed upload URL (tiny JSON — works for up to 25 MB on Vercel Hobby)
      const res = await fetch("/api/admin/upload-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          sizeBytes: file.size,
          contentType: file.type || "application/pdf",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.path || !data.token) {
        setErr(data.error ?? "Could not start PDF upload.");
        return;
      }

      // 2. Upload PDF directly from browser to Supabase Storage
      const supabase = createClient();
      const { error: uploadErr } = await supabase.storage
        .from("materials")
        .uploadToSignedUrl(data.path, data.token, file, {
          contentType: "application/pdf",
        });

      if (uploadErr) {
        setErr(`Upload failed: ${uploadErr.message}`);
        return;
      }

      setUrl(data.publicUrl);
      setSubKind("ebook");
      if (!titleEn.trim()) setTitleEn(file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " "));
      setMsg(`PDF uploaded (${(file.size / (1024 * 1024)).toFixed(1)} MB)! Fill Source & Licence, then click Save.`);
    } catch {
      setErr("Network error while uploading PDF.");
    } finally {
      setUploadingPdf(false);
      e.target.value = "";
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    if (status === "published" && (!source.trim() || !licence.trim())) {
      setErr("Source and licence are required to publish.");
      return;
    }

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    let payload: Record<string, unknown> = {};
    if (kind === "tests") {
      payload = {
        kind: subKind,
        title: { en: titleEn, hi: titleHi },
        description: { en: body },
        duration_min: Number(extra) || 30,
        source: source.trim(),
        licence: licence.trim(),
        status,
      };
    } else if (kind === "materials") {
      payload = {
        subject_id: subjectId,
        kind: subKind,
        title: { en: titleEn, hi: titleHi },
        body_md: { en: body },
        external_url: url || null,
        source: source.trim(),
        licence: licence.trim(),
        attribution: extra,
        status,
      };
    } else if (kind === "current_affairs") {
      payload = {
        date: extra || new Date().toISOString().slice(0, 10),
        title: { en: titleEn, hi: titleHi },
        summary_md: { en: body },
        category: subKind,
        source_url: url || null,
        source: source.trim(),
        licence: licence.trim(),
        status,
      };
    } else {
      payload = {
        title: { en: titleEn, hi: titleHi },
        org: body || "Official Organisation",
        type: subKind,
        last_date: extra || null,
        link_url: url || "https://ssc.gov.in",
        source: source.trim(),
        licence: licence.trim(),
        status,
      };
    }

    const { error } = await supabase.from(kind).insert(payload);
    if (error) {
      setErr(error.message);
      return;
    }
    await supabase.from("admin_audit").insert({
      admin_id: user?.id,
      action: `${kind}_created_${status}`,
      entity: kind,
    });
    setTitleEn("");
    setTitleHi("");
    setBody("");
    setUrl("");
    setMsg("Saved.");
    router.refresh();
  };

  const setItemStatus = async (row: Record<string, unknown>, next: ContentStatus) => {
    setErr(null);
    if (next === "published" && (!String(row.source ?? "").trim() || !String(row.licence ?? "").trim())) {
      setErr("Cannot publish without source and licence.");
      return;
    }
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase.from(kind).update({ status: next }).eq("id", row.id);
    if (error) {
      setErr(error.message);
      return;
    }
    await supabase.from("admin_audit").insert({
      admin_id: user?.id,
      action: `${kind}_${next}`,
      entity: kind,
      entity_id: String(row.id),
    });
    router.refresh();
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Title (English)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input value={titleHi} onChange={(e) => setTitleHi(e.target.value)} placeholder="Title (Hindi, optional)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {kind === "materials" && (
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{tr(s.name, "en")}</option>
              ))}
            </select>
          )}
          <select value={subKind} onChange={(e) => setSubKind(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
            {kind === "tests" && (
              <>
                <option value="mock">mock</option>
                <option value="sectional">sectional</option>
                <option value="virtual">virtual</option>
                <option value="pyq">pyq</option>
                <option value="daily_quiz">daily_quiz</option>
              </>
            )}
            {kind === "materials" && (
              <>
                <option value="note">note</option>
                <option value="ebook">ebook</option>
                <option value="link">link</option>
              </>
            )}
            {kind === "current_affairs" && (
              <>
                <option value="general">general</option>
                <option value="economy">economy</option>
                <option value="polity">polity</option>
                <option value="science">science</option>
              </>
            )}
            {kind === "job_updates" && (
              <>
                <option value="notification">notification</option>
                <option value="vacancy">vacancy</option>
                <option value="admit_card">admit_card</option>
                <option value="result">result</option>
              </>
            )}
          </select>
          <input
            value={extra}
            onChange={(e) => setExtra(e.target.value)}
            placeholder={
              kind === "tests"
                ? "Duration (minutes)"
                : kind === "materials"
                  ? "Attribution text"
                  : kind === "current_affairs"
                    ? "Date (YYYY-MM-DD)"
                    : "Last date (YYYY-MM-DD)"
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select value={status} onChange={(e) => setStatus(e.target.value as ContentStatus)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
            <option value="draft">Draft</option>
            <option value="needs_review">Needs review</option>
            <option value="published">Published</option>
          </select>
        </div>

        <textarea
          rows={kind === "job_updates" ? 1 : 3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={kind === "job_updates" ? "Organisation name" : "Description / Markdown body"}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        {kind === "materials" && (
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-dashed border-[#1d4ed8] bg-[#eff6ff] text-[#1d4ed8] text-xs font-medium cursor-pointer hover:opacity-90 w-fit">
            <Upload className="w-3.5 h-3.5" />
            {uploadingPdf ? "Uploading PDF..." : "Upload PDF from device (max 25 MB, free Storage)"}
            <input type="file" accept="application/pdf,.pdf" onChange={handlePdfUpload} className="hidden" />
          </label>
        )}

        {kind !== "tests" && (
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Official / Source URL"
            required={kind === "job_updates"}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={source} onChange={(e) => setSource(e.target.value)} placeholder="Source (required to publish)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input required value={licence} onChange={(e) => setLicence(e.target.value)} placeholder="Licence (e.g. CC0-1.0)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>

        {err && <p className="text-xs text-red-700">{err}</p>}
        {msg && <p className="text-xs text-emerald-700">{msg}</p>}

        <button type="submit" className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af]">
          Save item
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {items.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No items created yet.</p>
        ) : (
          items.map((row) => (
            <div key={String(row.id)} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div>
                <div className="font-medium text-slate-900">
                  {tr(row.title as { en?: string; hi?: string }, "en")}
                </div>
                <div className="text-xs text-slate-500">
                  Status: <strong>{String(row.status)}</strong> · Source: {String(row.source ?? "missing")}
                </div>
              </div>
              <div className="flex gap-2">
                {row.status !== "published" && (
                  <button
                    type="button"
                    onClick={() => setItemStatus(row, "published")}
                    className="px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium"
                  >
                    Publish
                  </button>
                )}
                {row.status !== "unpublished" && (
                  <button
                    type="button"
                    onClick={() => setItemStatus(row, "unpublished")}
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
