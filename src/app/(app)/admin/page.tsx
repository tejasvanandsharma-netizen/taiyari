import { AlertTriangle, Database, Flag, Sparkles, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getServerAiConfig } from "@/lib/config";

export const dynamic = "force-dynamic";

const FREE_DB_LIMIT_BYTES = 500 * 1024 * 1024; // 500 MB Supabase Free limit

export default async function AdminOverviewPage() {
  const supabase = await createClient();
  const aiCfg = getServerAiConfig();

  let overview: {
    questions_by_status?: Record<string, number>;
    tests_by_status?: Record<string, number>;
    materials_by_status?: Record<string, number>;
    open_reports?: number;
    total_users?: number;
    active_users_7d?: number;
    ai_used_today?: number;
    db_size_bytes?: number;
  } = {};

  if (supabase) {
    const { data } = await supabase.rpc("get_admin_overview");
    if (data) overview = data;
  }

  const dbBytes = Number(overview.db_size_bytes ?? 0);
  const dbMb = (dbBytes / (1024 * 1024)).toFixed(1);
  const dbPct = Math.min(100, Math.round((dbBytes / FREE_DB_LIMIT_BYTES) * 100));
  const aiUsed = Number(overview.ai_used_today ?? 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Admin Overview &amp; Free-Tier Usage</h1>

      {dbPct >= 70 && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>
            <strong>Storage warning:</strong> Database is at {dbPct}% ({dbMb} MB / 500 MB free limit). Clean old logs or cache before hitting the cap.
          </span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Users className="w-4 h-4 text-[#1d4ed8]" /> Total Users
          </div>
          <div className="text-2xl font-bold tabular-nums text-slate-900">
            {overview.total_users ?? 0}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {overview.active_users_7d ?? 0} active (7d)
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Flag className="w-4 h-4 text-amber-600" /> Open Reports
          </div>
          <div className="text-2xl font-bold tabular-nums text-slate-900">
            {overview.open_reports ?? 0}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Sparkles className="w-4 h-4 text-[#1d4ed8]" /> AI Used Today
          </div>
          <div className="text-2xl font-bold tabular-nums text-slate-900">
            {aiUsed} <span className="text-sm font-normal text-slate-500">/ {aiCfg.globalDailyLimit}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Database className="w-4 h-4 text-emerald-700" /> DB Size (500 MB free)
          </div>
          <div className="text-2xl font-bold tabular-nums text-slate-900">{dbMb} MB</div>
          <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${dbPct >= 70 ? "bg-red-600" : "bg-emerald-600"}`}
              style={{ width: `${dbPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: "Questions by Status", data: overview.questions_by_status ?? {} },
          { title: "Tests by Status", data: overview.tests_by_status ?? {} },
          { title: "Materials by Status", data: overview.materials_by_status ?? {} },
        ].map((card) => (
          <div key={card.title} className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">{card.title}</h2>
            <dl className="space-y-1.5 text-sm">
              {["published", "needs_review", "draft", "unpublished"].map((st) => (
                <div key={st} className="flex items-center justify-between">
                  <dt className="text-slate-600 capitalize">{st.replace("_", " ")}</dt>
                  <dd className="font-semibold tabular-nums text-slate-900">
                    {card.data[st] ?? 0}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
