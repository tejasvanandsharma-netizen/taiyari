import Link from "next/link";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { TestsListClient, type TestWithCount } from "@/components/TestsListClient";
import { DynamicTestBuilder } from "@/components/DynamicTestBuilder";
import { t } from "@/lib/i18n";
import type { Lang, Subject, TestSummary, Topic, Track } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TestsPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string; kind?: string; start?: string }>;
}) {
  const sp = await searchParams;
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const tracks: Track[] =
    Array.isArray(profile?.tracks) && profile.tracks.length > 0
      ? (profile.tracks as Track[])
      : ["government"];
  const wantsGovt = tracks.includes("government");
  const wantsPrivate = tracks.includes("private");
  const supabase = await createClient();

  let tests: TestWithCount[] = [];
  let subjects: Subject[] = [];
  let topics: Topic[] = [];
  let recentAttempts: Array<{
    id: string;
    mode: string;
    score: number;
    max_score: number;
    submitted_at: string;
  }> = [];

  if (supabase) {
    const allowedTracks = Array.from(new Set([...tracks, "shared"]));
    let query = supabase
      .from("tests")
      .select("*, test_questions(count)")
      .eq("status", "published")
      .order("created_at", { ascending: false });
    if (sp.exam) query = query.eq("exam_id", sp.exam);
    if (sp.kind) query = query.eq("kind", sp.kind);
    const [{ data }, sRes, tRes] = await Promise.all([
      query,
      supabase.from("subjects").select("*").in("track", allowedTracks).order("position"),
      supabase.from("topics").select("*").order("position"),
    ]);
    subjects = (sRes.data ?? []) as Subject[];
    const allowedSubIds = new Set(subjects.map((s) => s.id));
    topics = ((tRes.data ?? []) as Topic[]).filter((tp) => allowedSubIds.has(tp.subject_id));

    const rawTests = (data ?? []) as Array<
      TestSummary & { test_questions?: Array<{ count: number }> }
    >;

    tests = rawTests
      .filter((item) => {
        if (sp.exam || (wantsGovt && wantsPrivate)) return true;
        if (wantsGovt) return item.exam_id !== null;
        if (wantsPrivate) return item.exam_id === null;
        return true;
      })
      .map((item) => ({
        ...item,
        question_count: item.test_questions?.[0]?.count ?? 0,
      }));

    if (userId) {
      const { data: atts } = await supabase
        .from("attempts")
        .select("id, mode, score, max_score, submitted_at")
        .eq("user_id", userId)
        .not("test_id", "is", null)
        .not("submitted_at", "is", null)
        .order("submitted_at", { ascending: false })
        .limit(5);
      recentAttempts = atts ?? [];
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "tests", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Exact question count and timer are shown on every card. Filtered to your selected track(s).
        </p>
      </div>

      <DynamicTestBuilder subjects={subjects} topics={topics} lang={lang} />

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Structured Mock &amp; Sectional Tests</h2>
        <TestsListClient tests={tests} lang={lang} initialStartId={sp.start} />
      </div>

      {recentAttempts.length > 0 && (
        <section className="space-y-3 pt-2">
          <h2 className="text-base font-semibold text-slate-900">Recent Completed Tests</h2>
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
            {recentAttempts.map((a) => (
              <div key={a.id} className="p-3.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <span className="font-medium capitalize text-slate-900">{a.mode}</span>
                  <span className="text-xs text-slate-500 ml-2">
                    {new Date(a.submitted_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold tabular-nums text-slate-900">
                    {a.score} / {a.max_score}
                  </span>
                  <Link href={`/tests/result/${a.id}`} className="text-xs text-[#1d4ed8] font-medium hover:underline">
                    View result
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
