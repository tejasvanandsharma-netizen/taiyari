import { createClient } from "@/lib/supabase/server";
import { AdminSimpleCrud } from "@/components/AdminSimpleCrud";
import type { Subject } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminMaterialsPage() {
  const supabase = await createClient();
  const [mRes, sRes] = supabase
    ? await Promise.all([
        supabase.from("materials").select("*").order("created_at", { ascending: false }),
        supabase.from("subjects").select("*").order("position"),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Manage Library Materials</h1>
      <AdminSimpleCrud kind="materials" items={mRes.data ?? []} subjects={(sRes.data ?? []) as Subject[]} />
    </div>
  );
}
