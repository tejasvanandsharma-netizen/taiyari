import { createClient } from "@/lib/supabase/server";
import { AdminSimpleCrud } from "@/components/AdminSimpleCrud";

export const dynamic = "force-dynamic";

export default async function AdminCurrentAffairsPage() {
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase.from("current_affairs").select("*").order("date", { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Manage Current Affairs</h1>
      <AdminSimpleCrud kind="current_affairs" items={data ?? []} />
    </div>
  );
}
