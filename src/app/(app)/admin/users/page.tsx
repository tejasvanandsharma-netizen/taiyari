import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const { data } = supabase ? await supabase.rpc("get_admin_overview") : { data: null };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Users Summary (Read-Only)</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Registered Accounts</div>
          <div className="text-3xl font-bold tabular-nums text-slate-900 mt-1">
            {data?.total_users ?? 0}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Active (Last 7 Days)</div>
          <div className="text-3xl font-bold tabular-nums text-emerald-700 mt-1">
            {data?.active_users_7d ?? 0}
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        Individual emails and personal data are managed inside Supabase Authentication to protect student privacy.
      </p>
    </div>
  );
}
