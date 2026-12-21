import { createClient } from "@/lib/supabase/server";
import { AdminSimpleCrud } from "@/components/AdminSimpleCrud";

export const dynamic = "force-dynamic";

export default async function AdminTestsPage() {
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase.from("tests").select("*").order("created_at", { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Manage Tests</h1>
      <AdminSimpleCrud kind="tests" items={data ?? []} />
    </div>
  );
}
