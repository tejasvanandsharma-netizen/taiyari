import Link from "next/link";
import { BookOpen, Code2, Info, PenTool } from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import type { Lang, Subject, Topic } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PrivateHubPage() {
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let subjects: Subject[] = [];
  let topics: Topic[] = [];

  if (supabase) {
    const [sRes, tRes] = await Promise.all([
      supabase.from("subjects").select("*").in("track", ["private", "shared"]).order("position"),
      supabase.from("topics").select("*").order("position"),
    ]);
    subjects = (sRes.data ?? []) as Subject[];
    topics = (tRes.data ?? []) as Topic[];
  }

  const progSubjects = subjects.filter((s) => s.track === "private");
  const sharedSubjects = subjects.filter((s) => s.track === "shared");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "hi" ? "प्राइवेट / प्रोग्रामिंग ट्रैक" : "Private & Programming Track"}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          {lang === "hi"
            ? "नोट्स, MCQ, रिक्त स्थान भरें, आउटपुट अनुमान और इंटरव्यू प्रश्न।"
            : "Notes, MCQs, fill-in-the-blank, predict-the-output, and interview sets — read-only highlighted code."}
        </p>
      </div>

      {/* Reserved extension point notice (section 7.9) */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 flex items-center gap-2">
        <Info className="w-4 h-4 text-slate-400 shrink-0" />
        <span>{t("common", "comingSoonCode", lang)}</span>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Languages &amp; Core CS</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {progSubjects.map((sub) => {
            const subTopics = topics.filter((tp) => tp.subject_id === sub.id);
            return (
              <div key={sub.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
                <div className="flex items-center gap-2 mb-1.5">
                  <Code2 className="w-4 h-4 text-[#1d4ed8]" />
                  <h3 className="font-semibold text-slate-900">{tr(sub.name, lang)}</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed flex-1">
                  {tr(sub.description, lang)}
                </p>
                {subTopics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {subTopics.map((tp) => (
                      <Link
                        key={tp.id}
                        href={`/practice?subject=${sub.id}&topic=${tp.id}`}
                        className="text-[11px] px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-700 hover:border-[#1d4ed8]"
                      >
                        {tr(tp.name, lang)}
                      </Link>
                    ))}
                  </div>
                )}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
                  <Link href={`/practice?subject=${sub.id}`} className="inline-flex items-center gap-1 text-[#1d4ed8] hover:underline">
                    <PenTool className="w-3.5 h-3.5" /> Practice
                  </Link>
                  <Link href={`/library?subject=${sub.id}`} className="inline-flex items-center gap-1 text-slate-700 hover:underline">
                    <BookOpen className="w-3.5 h-3.5" /> Chapters
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {sharedSubjects.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Shared Aptitude &amp; Reasoning
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sharedSubjects.map((sub) => (
              <div key={sub.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{tr(sub.name, lang)}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{tr(sub.description, lang)}</div>
                </div>
                <Link
                  href={`/practice?subject=${sub.id}`}
                  className="shrink-0 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-50"
                >
                  Practise
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
