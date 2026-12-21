import Link from "next/link";
import { AlertTriangle, BookOpen, PenTool } from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import type { Exam, Lang, Subject, Topic } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function GovtHubPage() {
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let exams: Exam[] = [];
  let subjects: Subject[] = [];
  let topics: Topic[] = [];

  if (supabase) {
    const [eRes, sRes, tRes] = await Promise.all([
      supabase.from("exams").select("*").eq("track", "government").eq("active", true).order("position"),
      supabase.from("subjects").select("*").in("track", ["government", "shared"]).order("position"),
      supabase.from("topics").select("*").order("position"),
    ]);
    exams = (eRes.data ?? []) as Exam[];
    subjects = (sRes.data ?? []) as Subject[];
    topics = (tRes.data ?? []) as Topic[];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "hi" ? "सरकारी परीक्षा हब" : "Government Exams Hub"}
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          {lang === "hi"
            ? "SSC और अन्य आगामी परीक्षाओं के लिए विषयवार अभ्यास और मॉक टेस्ट।"
            : "Structured subjects and mock tests for SSC (and future Railways/Banking/State exams without code changes)."}
        </p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          Exam patterns shown below are sample defaults.{" "}
          <strong>{t("common", "verifyOfficial", lang)}</strong>
        </span>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          {lang === "hi" ? "लक्षित परीक्षाएँ" : "Exams"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((ex) => (
            <div key={ex.id} className="bg-white border border-slate-200 rounded-xl p-5">
              <h3 className="font-semibold text-slate-900">{tr(ex.name, lang)}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tr(ex.description, lang)}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-700">
                {ex.pattern.questions && (
                  <span className="px-2 py-0.5 rounded bg-slate-100 tabular-nums">
                    {ex.pattern.questions} Qs
                  </span>
                )}
                {ex.pattern.marks && (
                  <span className="px-2 py-0.5 rounded bg-slate-100 tabular-nums">
                    {ex.pattern.marks} Marks
                  </span>
                )}
                {ex.pattern.minutes && (
                  <span className="px-2 py-0.5 rounded bg-slate-100 tabular-nums">
                    {ex.pattern.minutes} min
                  </span>
                )}
                {typeof ex.pattern.negative_marking === "number" && (
                  <span className="px-2 py-0.5 rounded bg-red-50 text-red-700 tabular-nums">
                    -{ex.pattern.negative_marking} neg
                  </span>
                )}
              </div>
              <div className="mt-4 flex gap-3 text-sm font-medium">
                <Link href={`/tests?exam=${ex.id}`} className="text-[#1d4ed8] hover:underline">
                  Mock Tests
                </Link>
                <Link href={`/pyq?exam=${ex.id}`} className="text-slate-700 hover:underline">
                  PYQ Papers
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          {lang === "hi" ? "विषय और टॉपिक" : "Subjects & Topics"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjects.map((sub) => {
            const subTopics = topics.filter((tp) => tp.subject_id === sub.id);
            return (
              <div key={sub.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">{tr(sub.name, lang)}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{tr(sub.description, lang)}</p>
                  </div>
                  {sub.track === "shared" && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                      Shared
                    </span>
                  )}
                </div>
                {subTopics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {subTopics.map((tp) => (
                      <Link
                        key={tp.id}
                        href={`/practice?subject=${sub.id}&topic=${tp.id}`}
                        className="text-xs px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 hover:border-[#1d4ed8] hover:text-[#1d4ed8]"
                      >
                        {tr(tp.name, lang)}
                      </Link>
                    ))}
                  </div>
                )}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-4 text-xs font-medium">
                  <Link href={`/practice?subject=${sub.id}`} className="inline-flex items-center gap-1 text-[#1d4ed8] hover:underline">
                    <PenTool className="w-3.5 h-3.5" /> Practice
                  </Link>
                  <Link href={`/library?subject=${sub.id}`} className="inline-flex items-center gap-1 text-slate-700 hover:underline">
                    <BookOpen className="w-3.5 h-3.5" /> Notes
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
