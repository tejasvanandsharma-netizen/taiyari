import Link from "next/link";
import { BookOpen, ExternalLink, FileText } from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import type { Lang, Material, Subject, Track } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const sp = await searchParams;
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const tracks: Track[] =
    Array.isArray(profile?.tracks) && profile.tracks.length > 0
      ? (profile.tracks as Track[])
      : ["government"];
  const allowedTracks = Array.from(new Set([...tracks, "shared"]));
  const supabase = await createClient();

  let subjects: Subject[] = [];
  let materials: Material[] = [];
  let readIds = new Set<string>();

  if (supabase) {
    const sRes = await supabase
      .from("subjects")
      .select("*")
      .in("track", allowedTracks)
      .order("position");
    subjects = (sRes.data ?? []) as Subject[];
    const allowedSubIds = new Set(subjects.map((s) => s.id));

    let mQuery = supabase
      .from("materials")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false });
    if (sp.subject) mQuery = mQuery.eq("subject_id", sp.subject);
    const mRes = await mQuery;
    materials = ((mRes.data ?? []) as Material[]).filter((m) =>
      allowedSubIds.has(m.subject_id),
    );

    if (userId) {
      const rRes = await supabase
        .from("material_reads")
        .select("material_id")
        .eq("user_id", userId);
      readIds = new Set((rRes.data ?? []).map((r) => r.material_id));
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "library", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Free markdown notes, e-book chapters, and official reference links for your track(s).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/library"
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
            !sp.subject
              ? "bg-[#1d4ed8] text-white border-[#1d4ed8]"
              : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
          }`}
        >
          All
        </Link>
        {subjects.map((s) => (
          <Link
            key={s.id}
            href={`/library?subject=${s.id}`}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              sp.subject === s.id
                ? "bg-[#1d4ed8] text-white border-[#1d4ed8]"
                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            {tr(s.name, lang)}
          </Link>
        ))}
      </div>

      {materials.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
          No study materials published for this filter yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {materials.map((m) => {
            const sub = subjects.find((s) => s.id === m.subject_id);
            const isRead = readIds.has(m.id);
            return (
              <div key={m.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-2">
                  <span className="inline-flex items-center gap-1 uppercase font-medium px-2 py-0.5 rounded bg-slate-100">
                    {m.kind === "ebook" ? <BookOpen className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                    {m.kind}
                  </span>
                  {isRead && <span className="text-emerald-700 font-medium">Read</span>}
                </div>
                <h2 className="font-semibold text-slate-900">{tr(m.title, lang)}</h2>
                <p className="text-xs text-slate-500 mt-1">
                  {sub ? tr(sub.name, lang) : ""} · {t("common", "source", lang)}: {m.source} · {m.licence}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100">
                  {m.kind === "link" && m.external_url ? (
                    <a
                      href={m.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1d4ed8] hover:underline"
                    >
                      Open ({t("common", "externalSite", lang)}) <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <Link
                      href={`/library/${m.id}`}
                      className="text-sm font-medium text-[#1d4ed8] hover:underline"
                    >
                      Read chapter →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
