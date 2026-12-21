import { createClient, getAuthContext } from "@/lib/supabase/server";
import { PracticeClient } from "@/components/PracticeClient";
import { t } from "@/lib/i18n";
import type { Lang, Subject, Topic } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; topic?: string; mode?: string }>;
}) {
  const sp = await searchParams;
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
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
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "practice", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Untimed question-by-question practice with instant explanations and revision scheduling.
        </p>
      </div>
      <PracticeClient
        subjects={subjects}
        topics={topics}
        initialSubject={sp.subject}
        initialTopic={sp.topic}
        initialMode={sp.mode}
        lang={lang}
      />
    </div>
  );
}
