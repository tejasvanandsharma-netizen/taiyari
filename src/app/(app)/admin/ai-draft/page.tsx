import { createClient } from "@/lib/supabase/server";
import { AdminAiDraftClient } from "@/components/AdminAiDraftClient";
import type { Subject, Topic } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminAiDraftPage() {
  const supabase = await createClient();
  let subjects: Subject[] = [];
  let topics: Topic[] = [];

  if (supabase) {
    const [sRes, tRes] = await Promise.all([
      supabase.from("subjects").select("*").order("position"),
      supabase.from("topics").select("*").order("position"),
    ]);
    subjects = (sRes.data ?? []) as Subject[];
    topics = (tRes.data ?? []) as Topic[];
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">AI Question Drafting</h1>
      <AdminAiDraftClient subjects={subjects} topics={topics} />
    </div>
  );
}
