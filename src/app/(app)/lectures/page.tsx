import Link from "next/link";
import { BookOpen, ExternalLink, GraduationCap } from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import type { Lang, Material, Subject, Track } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LecturesPage() {
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const tracks: Track[] =
    Array.isArray(profile?.tracks) && profile.tracks.length > 0
      ? (profile.tracks as Track[])
      : ["government"];
  const allowedTracks = Array.from(new Set([...tracks, "shared"]));
  const supabase = await createClient();

  let subjects: Subject[] = [];
  let resources: Material[] = [];

  if (supabase) {
    const sRes = await supabase
      .from("subjects")
      .select("*")
      .in("track", allowedTracks)
      .order("position");
    subjects = (sRes.data ?? []) as Subject[];
    const subIds = new Set(subjects.map((s) => s.id));

    const mRes = await supabase
      .from("materials")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false });
    resources = ((mRes.data ?? []) as Material[]).filter((m) => subIds.has(m.subject_id));
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "lectures", lang)}</h1>
        <p className="text-sm text-slate-600 mt-1">
          {lang === "hi"
            ? "आपके चुने हुए ट्रैक के लिए निःशुल्क अध्ययन गाइड और आधिकारिक संसाधन।"
            : "Curated free study guides, chapters, and official external learning links filtered to your track(s). No video hosting fees or paywalls."}
        </p>
      </div>

      {resources.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
          No lectures or curated external guides published for your track yet. Admins can add verified free lecture links from{" "}
          <strong>Admin → Materials</strong>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resources.map((item) => {
            const sub = subjects.find((s) => s.id === item.subject_id);
            return (
              <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
                <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-2">
                  <GraduationCap className="w-3.5 h-3.5 text-[#1d4ed8]" />
                  <span className="uppercase font-medium">{item.kind === "link" ? "Official Guide" : item.kind}</span>
                  {sub && <span>· {tr(sub.name, lang)}</span>}
                </div>
                <h2 className="font-semibold text-slate-900">{tr(item.title, lang)}</h2>
                <p className="text-xs text-slate-500 mt-1 flex-1">
                  {t("common", "source", lang)}: {item.source} · {item.licence}
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100">
                  {item.kind === "link" && item.external_url ? (
                    <a
                      href={item.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1d4ed8] hover:underline"
                    >
                      Open ({t("common", "externalSite", lang)}) <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <Link
                      href={`/library/${item.id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1d4ed8] hover:underline"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Read guide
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
