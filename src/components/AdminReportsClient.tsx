"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface ReportRow {
  id: string;
  entity_type: "question" | "material" | "current_affairs" | "job_update";
  entity_id: string;
  reason: string;
  message: string;
  status: string;
  created_at: string;
}

const TABLE_MAP = {
  question: "questions",
  material: "materials",
  current_affairs: "current_affairs",
  job_update: "job_updates",
} as const;

export function AdminReportsClient({ reports }: { reports: ReportRow[] }) {
  const router = useRouter();

  const updateReport = async (r: ReportRow, status: "resolved" | "dismissed", unpublish = false) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (unpublish) {
      await supabase
        .from(TABLE_MAP[r.entity_type])
        .update({ status: "unpublished" })
        .eq("id", r.entity_id);
      await supabase.from("admin_audit").insert({
        admin_id: user?.id,
        action: "report_unpublish",
        entity: TABLE_MAP[r.entity_type],
        entity_id: r.entity_id,
      });
    }

    await supabase.from("content_reports").update({ status }).eq("id", r.id);
    router.refresh();
  };

  if (reports.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
        No error reports in the queue.
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
      {reports.map((r) => (
        <div key={r.id} className="p-4 flex flex-wrap items-start justify-between gap-3 text-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-slate-100 uppercase font-medium">
                {r.entity_type}
              </span>
              <span className="text-amber-700 font-medium">{r.reason}</span>
              <span className="text-slate-400">{new Date(r.created_at).toLocaleDateString()}</span>
            </div>
            <p className="text-slate-800">{r.message || "No extra details provided."}</p>
            <div className="text-[11px] font-mono text-slate-400">ID: {r.entity_id} · Status: {r.status}</div>
          </div>
          {r.status === "open" && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateReport(r, "resolved", true)}
                className="px-2.5 py-1 rounded bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
              >
                Unpublish &amp; Resolve
              </button>
              <button
                type="button"
                onClick={() => updateReport(r, "resolved", false)}
                className="px-2.5 py-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium"
              >
                Mark Resolved
              </button>
              <button
                type="button"
                onClick={() => updateReport(r, "dismissed", false)}
                className="px-2.5 py-1 rounded bg-slate-50 border border-slate-200 text-slate-700 text-xs font-medium"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
