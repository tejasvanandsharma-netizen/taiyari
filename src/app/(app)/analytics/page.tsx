import Link from "next/link";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { AnalyticsCharts } from "@/components/AnalyticsCharts";
import { t, tr } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let bySubject: Array<{ subject_id: string; subject_name: { en?: string; hi?: string }; attempted: number; correct: number; accuracy: number; avg_time_sec: number }> = [];
  let byTopic: Array<{ topic_id: string; topic_name: { en?: string; hi?: string }; subject_name: { en?: string; hi?: string }; attempted: number; accuracy: number }> = [];
  let activity30d: Array<{ day: string; questions_answered: number; minutes: number }> = [];
  let scoreTrend: Array<{ id: string; submitted_at: string; accuracy: number; score: number }> = [];

  if (supabase) {
    const { data } = await supabase.rpc("get_student_analytics");
    if (data) {
      bySubject = data.by_subject ?? [];
      byTopic = data.by_topic ?? [];
      activity30d = data.activity_30d ?? [];
      scoreTrend = data.score_trend ?? [];
    }
  }

  const weakTopics = byTopic.filter((tp) => tp.accuracy < 50 && tp.attempted >= 5);
  const subjectChartData = bySubject.map((s) => ({
    name: tr(s.subject_name, lang).slice(0, 14),
    accuracy: Number(s.accuracy ?? 0),
    attempted: s.attempted,
  }));
  const trendChartData = scoreTrend.map((x, idx) => ({
    label: `#${idx + 1}`,
    accuracy: Number(x.accuracy ?? 0),
    score: Number(x.score ?? 0),
  }));

  const activityMap = new Map(activity30d.map((a) => [a.day, a.questions_answered]));
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - (29 - i));
    const iso = d.toISOString().slice(0, 10);
    return { day: iso, count: activityMap.get(iso) ?? 0 };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "analytics", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Your accuracy, test trends, weak topics, and 30-day practice calendar.
        </p>
      </div>

      <AnalyticsCharts subjectData={subjectChartData} trendData={trendChartData} />

      {/* 30-Day Activity Calendar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Last 30 Days Activity</h2>
        <div className="grid grid-cols-10 sm:grid-cols-15 gap-1.5">
          {last30Days.map((d) => {
            const bg =
              d.count >= 25
                ? "bg-emerald-700"
                : d.count >= 10
                  ? "bg-emerald-500"
                  : d.count > 0
                    ? "bg-emerald-200"
                    : "bg-slate-100";
            return (
              <div
                key={d.day}
                title={`${d.day}: ${d.count} questions`}
                className={`aspect-square rounded ${bg}`}
              />
            );
          })}
        </div>
      </div>

      {/* Weak Topics */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">
          Weak Topics (accuracy &lt; 50% with 5+ attempts)
        </h2>
        {weakTopics.length === 0 ? (
          <p className="text-sm text-slate-600">
            No weak topics flagged right now. Keep practising!
          </p>
        ) : (
          <div className="space-y-2">
            {weakTopics.map((tp) => (
              <div key={tp.topic_id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-red-50/60 border border-red-100">
                <div>
                  <div className="text-sm font-medium text-slate-900">{tr(tp.topic_name, lang)}</div>
                  <div className="text-xs text-slate-600 tabular-nums">
                    {tr(tp.subject_name, lang)} · {tp.accuracy}% ({tp.attempted} attempts)
                  </div>
                </div>
                <Link
                  href={`/practice?topic=${tp.topic_id}`}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-300 text-xs font-medium hover:bg-slate-50"
                >
                  Practise
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
