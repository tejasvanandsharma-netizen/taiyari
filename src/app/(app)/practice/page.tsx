import { createClient, getAuthContext } from "@/lib/supabase/server";
import { PracticeClient } from "@/components/PracticeClient";
import { t } from "@/lib/i18n";
import type { Lang, Subject, Topic, Track } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; topic?: string; mode?: string }>;
}) {
  const sp = await searchParams;
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const tracks: Track[] =
    Array.isArray(profile?.tracks) && profile.tracks.length > 0
      ? (profile.tracks as Track[])
      : ["government"];
  const allowedTracks = Array.from(new Set([...tracks, "shared"]));
  const supabase = await createClient();

  let subjects: Subject[] = [];
  let topics: Topic[] = [];

  if (supabase) {
    const [sRes, tRes] = await Promise.all([
      supabase.from("subjects").select("*").in("track", allowedTracks).order("position"),
      supabase.from("topics").select("*").order("position"),
    ]);
    subjects = (sRes.data ?? []) as Subject[];
    const subIds = new Set(subjects.map((s) => s.id));
    topics = ((tRes.data ?? []) as Topic[]).filter((tp) => subIds.has(tp.subject_id));
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "practice", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Untimed question-by-question practice filtered to your selected track(s), with instant explanations.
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
