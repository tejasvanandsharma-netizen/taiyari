import { ExternalLink } from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import type { CurrentAffair, Lang } from "@/lib/types";
import { MarkdownView } from "@/components/MarkdownView";
import { ReportErrorButton } from "@/components/ReportErrorButton";

export const dynamic = "force-dynamic";

export default async function CurrentAffairsPage() {
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let items: CurrentAffair[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("current_affairs")
      .select("*")
      .eq("status", "published")
      .order("date", { ascending: false })
      .limit(40);
    items = (data ?? []) as CurrentAffair[];
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "currentAffairs", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Admin-curated summaries with original source links. We never auto-scrape or invent news.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
          No current affairs summaries have been published yet. Admins can add verified items from the Admin panel.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <article key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span className="px-2 py-0.5 rounded bg-slate-100 uppercase font-medium">
                  {item.category}
                </span>
                <span className="tabular-nums">{item.date}</span>
              </div>
              <h2 className="text-lg font-semibold text-slate-900">{tr(item.title, lang)}</h2>
              <MarkdownView content={tr(item.summary_md, lang)} className="text-sm" />
              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span>{t("common", "source", lang)}: {item.source}</span>
                  {item.source_url && (
                    <a
                      href={item.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#1d4ed8] hover:underline"
                    >
                      Source link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
                <ReportErrorButton entityType="current_affairs" entityId={item.id} lang={lang} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
