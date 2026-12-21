import { createClient, getAuthContext } from "@/lib/supabase/server";
import { PlannerClient } from "@/components/PlannerClient";
import { t } from "@/lib/i18n";
import type { Lang, Subject, Track } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PlannerPage() {
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let subjects: Subject[] = [];
  let tasks: Array<{ id: string; date: string; subject_id: string | null; label: string; minutes: number; done: boolean }> = [];
  let weakSubjectIds: string[] = [];

  if (supabase && userId) {
    const [sRes, tRes, aRes] = await Promise.all([
      supabase.from("subjects").select("*").order("position"),
      supabase
        .from("plan_tasks")
        .select("id, date, subject_id, label, minutes, done")
        .eq("user_id", userId)
        .order("date", { ascending: true }),
      supabase.rpc("get_student_analytics"),
    ]);
    subjects = (sRes.data ?? []) as Subject[];
    tasks = tRes.data ?? [];
    if (Array.isArray(aRes.data?.by_subject)) {
      weakSubjectIds = aRes.data.by_subject
        .filter((s: { accuracy: number; attempted: number }) => s.accuracy < 50 && s.attempted >= 3)
        .map((s: { subject_id: string }) => s.subject_id);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "planner", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Simple weekly schedule built from your study hours, subject weights, and weak areas.
        </p>
      </div>
      <PlannerClient
        initialTasks={tasks}
        subjects={subjects}
        weakSubjectIds={weakSubjectIds}
        initialHours={profile?.daily_hours ?? 2}
        tracks={(profile?.tracks as Track[]) ?? ["government"]}
        lang={lang}
      />
    </div>
  );
}
