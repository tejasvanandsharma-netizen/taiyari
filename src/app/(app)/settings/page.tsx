import { redirect } from "next/navigation";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { SettingsClient } from "@/components/SettingsClient";
import { t } from "@/lib/i18n";
import type { Exam, Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { userId, email, profile } = await getAuthContext();
  if (!userId || !profile) redirect("/login");
  const lang: Lang = profile.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let exams: Exam[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("exams")
      .select("*")
      .eq("track", "government")
      .eq("active", true)
      .order("position");
    exams = (data ?? []) as Exam[];
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "settings", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Manage your tracks, target exams, language, daily goal, password, and account data.
        </p>
      </div>
      <SettingsClient profile={profile} email={email} exams={exams} />
    </div>
  );
}
