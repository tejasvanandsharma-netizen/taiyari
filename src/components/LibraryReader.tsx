"use client";

import { useState } from "react";
import { Bookmark, CheckCircle2, Download, ExternalLink, Minus, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { t, tr } from "@/lib/i18n";
import type { Lang, Material } from "@/lib/types";
import { MarkdownView } from "./MarkdownView";
import { ReportErrorButton } from "./ReportErrorButton";

export function LibraryReader({
  material,
  initialRead,
  initialBookmarked,
  initialNote,
  lang,
}: {
  material: Material;
  initialRead: boolean;
  initialBookmarked: boolean;
  initialNote: string;
  lang: Lang;
}) {
  const [fontScale, setFontScale] = useState<number>(1);
  const [isRead, setIsRead] = useState(initialRead);
  const [isSaved, setIsSaved] = useState(initialBookmarked);
  const [note, setNote] = useState(initialNote);
  const [noteSaved, setNoteSaved] = useState(false);

  const toggleRead = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    if (isRead) {
      await supabase.from("material_reads").delete().eq("user_id", user.id).eq("material_id", material.id);
      setIsRead(false);
    } else {
      await supabase.from("material_reads").upsert({ user_id: user.id, material_id: material.id });
      setIsRead(true);
    }
  };

  const toggleBookmark = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    if (isSaved) {
      await supabase.from("bookmarks").delete().eq("user_id", user.id).eq("material_id", material.id);
      setIsSaved(false);
    } else {
      await supabase.from("bookmarks").insert({ user_id: user.id, material_id: material.id });
      setIsSaved(true);
    }
  };

  const saveNote = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("notes").upsert(
      {
        user_id: user.id,
        entity_type: "material",
        entity_id: material.id,
        body: note,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,entity_type,entity_id" },
    );
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1500);
  };

  const markdownText = tr(material.body_md, lang);
  const externalUrl = material.external_url?.trim() || "";
  const isPdfUrl =
    Boolean(externalUrl) &&
    (/\.pdf(\?|#|$)/i.test(externalUrl) || externalUrl.includes("/storage/v1/object/public/materials/"));

  return (
    <div className="space-y-6">
      {/* Reader Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-3">
        <div className="flex items-center gap-1.5">
          {!isPdfUrl && (
            <>
              <span className="text-xs text-slate-500 mr-1">Text</span>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                aria-label="Decrease font size"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.min(1.35, Number((s + 0.1).toFixed(2))))}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                aria-label="Increase font size"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          {isPdfUrl && (
            <>
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1d4ed8] text-white text-xs font-medium hover:bg-[#1e40af]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open fullscreen
              </a>
              <a
                href={externalUrl}
                download
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </a>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleRead}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
              isRead
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isRead ? "Marked as read" : "Mark as read"}
          </button>
          <button
            type="button"
            onClick={toggleBookmark}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
              isSaved
                ? "bg-[#eff6ff] border-[#1d4ed8] text-[#1d4ed8]"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {isSaved ? "Saved" : "Bookmark"}
          </button>
        </div>
      </div>

      {/* Article / Embedded PDF Reader */}
      <article
        className={`bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 ${
          isPdfUrl ? "max-w-5xl" : "max-w-[70ch]"
        }`}
      >
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mb-4">{tr(material.title, lang)}</h1>

        {isPdfUrl && (
          <div className="mb-5 space-y-2">
            <iframe
              src={externalUrl}
              title={tr(material.title, lang)}
              className="w-full h-[78vh] min-h-[520px] rounded-xl border border-slate-200 bg-slate-50"
            />
            <p className="text-[11px] text-slate-500">
              If your mobile browser doesn&apos;t preview PDFs inline, tap{" "}
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1d4ed8] underline"
              >
                Open fullscreen
              </a>{" "}
              or{" "}
              <a href={externalUrl} download className="text-[#1d4ed8] underline">
                Download PDF
              </a>
              .
            </p>
          </div>
        )}

        {!isPdfUrl && externalUrl && (
          <div className="mb-4">
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af]"
            >
              Open resource ({t("common", "externalSite", lang)}) <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}

        {markdownText && (
          <div style={{ fontSize: `${fontScale}rem` }}>
            <MarkdownView content={markdownText} />
          </div>
        )}

        <footer className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            <strong>{t("common", "source", lang)}:</strong> {material.source} ·{" "}
            <strong>{t("common", "licence", lang)}:</strong> {material.licence}
            {material.attribution && ` — ${material.attribution}`}
          </div>
          <ReportErrorButton entityType="material" entityId={material.id} lang={lang} />
        </footer>
      </article>

      {/* Personal Notes */}
      <section
        className={`bg-white border border-slate-200 rounded-2xl p-5 space-y-3 ${
          isPdfUrl ? "max-w-5xl" : "max-w-[70ch]"
        }`}
      >
        <h2 className="text-sm font-semibold text-slate-900">Your personal notes</h2>
        <textarea
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Write key formulas, shortcuts, or reminders..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={saveNote}
            className="px-4 py-1.5 rounded-lg bg-[#1d4ed8] text-white text-xs font-medium hover:bg-[#1e40af]"
          >
            Save note
          </button>
          {noteSaved && <span className="text-xs text-emerald-700">Saved!</span>}
        </div>
      </section>
    </div>
  );
}
