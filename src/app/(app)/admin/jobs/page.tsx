import { createClient } from "@/lib/supabase/server";
import { AdminSimpleCrud } from "@/components/AdminSimpleCrud";

export const dynamic = "force-dynamic";

export default async function AdminJobsPage() {
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase.from("job_updates").select("*").order("created_at", { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Manage Job Updates &amp; Notices</h1>
      <AdminSimpleCrud kind="job_updates" items={data ?? []} />
    </div>
  );
}
