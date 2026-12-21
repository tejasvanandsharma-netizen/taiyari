import { createClient } from "@/lib/supabase/server";
import { AdminReportsClient } from "@/components/AdminReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase.from("content_reports").select("*").order("created_at", { ascending: false }).limit(100)
    : { data: [] };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Community Error Reports</h1>
      <AdminReportsClient reports={data ?? []} />
    </div>
  );
}
