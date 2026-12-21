import { createClient } from "@/lib/supabase/server";
import { AdminQuestionsClient } from "@/components/AdminQuestionsClient";
import type { Question, Subject } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminQuestionsPage() {
  const supabase = await createClient();
  let questions: Question[] = [];
  let subjects: Subject[] = [];

  if (supabase) {
    const [qRes, sRes] = await Promise.all([
      supabase.from("questions").select("*").order("created_at", { ascending: false }).limit(100),
      supabase.from("subjects").select("*").order("position"),
    ]);
    questions = (qRes.data ?? []) as Question[];
    subjects = (sRes.data ?? []) as Subject[];
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Questions &amp; Review Queue</h1>
      <AdminQuestionsClient initialQuestions={questions} subjects={subjects} />
    </div>
  );
}
