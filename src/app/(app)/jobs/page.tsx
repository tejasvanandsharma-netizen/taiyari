import { AlertTriangle, ExternalLink } from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import type { JobUpdate, Lang } from "@/lib/types";
import { ReportErrorButton } from "@/components/ReportErrorButton";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let jobs: JobUpdate[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("job_updates")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(50);
    jobs = (data ?? []) as JobUpdate[];
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "jobs", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Admin-curated exam notifications, admit cards, results, and vacancies.
        </p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          <strong>{t("common", "verifyOfficialSite", lang)}</strong> We do not scrape websites or guarantee dates.
        </span>
      </div>

      {jobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
          No job updates or notifications have been published yet. Check official portals (such as ssc.gov.in) directly.
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div key={job.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="uppercase font-medium px-2 py-0.5 rounded bg-blue-50 text-[#1d4ed8]">
                    {job.type.replace("_", " ")}
                  </span>
                  <span className="text-slate-500">{job.org}</span>
                </div>
                <h2 className="font-semibold text-slate-900">{tr(job.title, lang)}</h2>
                <div className="text-xs text-slate-500">
                  {job.last_date ? `Last date: ${job.last_date} · ` : ""}
                  {t("common", "verifyOfficialSite", lang)}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <a
                  href={job.link_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-medium hover:bg-[#1e40af]"
                >
                  Official link <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <ReportErrorButton entityType="job_update" entityId={job.id} lang={lang} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
