import Link from "next/link";
import {
  Flame,
  Target,
  Sparkles,
  CalendarClock,
  ArrowRight,
  AlertCircle,
  PlayCircle,
  Briefcase,
  Newspaper,
} from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { getServerAiConfig } from "@/lib/config";
import { t, tr } from "@/lib/i18n";
import type { CurrentAffair, JobUpdate, Lang, TestSummary } from "@/lib/types";

export const dynamic = "force-dynamic";

function computeStreak(days: string[]): number {
  if (days.length === 0) return 0;
  const set = new Set(days);
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const iso = cursor.toISOString().slice(0, 10);
    if (set.has(iso)) {
      streak += 1;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else if (i === 0) {
      // Allow streak to continue if user hasn't practised yet today
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export default async function DashboardPage() {
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const selectedTracks =
    Array.isArray(profile?.tracks) && profile.tracks.length > 0
      ? profile.tracks
      : ["government"];
  const wantsGovt = selectedTracks.includes("government");
  const supabase = await createClient();
  const aiCfg = getServerAiConfig();

  const todayIso = new Date().toISOString().slice(0, 10);

  let todayDone = 0;
  let streak = 0;
  let aiRemaining = aiCfg.userDailyLimit;
  let lastAttempt: { id: string; mode: string; test_id: string | null } | null = null;
  let weakTopics: Array<{ topic_id: string; topic_name: { en?: string; hi?: string }; accuracy: number; attempted: number }> = [];
  let dailyQuiz: (TestSummary & { question_count?: number }) | null = null;
  let recentCa: CurrentAffair[] = [];
  let recentJobs: JobUpdate[] = [];

  if (supabase && userId) {
    const [
      activityRes,
      quotaRes,
      unfinishedRes,
      analyticsRes,
      quizRes,
      caRes,
      jobsRes,
    ] = await Promise.all([
      supabase
        .from("daily_activity")
        .select("day, questions_answered")
        .eq("user_id", userId)
        .order("day", { ascending: false })
        .limit(60),
      supabase.rpc("get_ai_quota", {
        p_user_limit: aiCfg.userDailyLimit,
        p_global_limit: aiCfg.globalDailyLimit,
      }),
      supabase
        .from("attempts")
        .select("id, mode, test_id")
        .eq("user_id", userId)
        .is("submitted_at", null)
        .order("started_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.rpc("get_student_analytics"),
      supabase
        .from("tests")
        .select("*, test_questions(count)")
        .eq("kind", "daily_quiz")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("current_affairs")
        .select("*")
        .eq("status", "published")
        .order("date", { ascending: false })
        .limit(3),
      supabase
        .from("job_updates")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(3),
    ]);

    const actRows = activityRes.data ?? [];
    const todayRow = actRows.find((r) => r.day === todayIso);
    todayDone = todayRow?.questions_answered ?? 0;
    streak = computeStreak(
      actRows.filter((r) => (r.questions_answered ?? 0) > 0).map((r) => r.day),
    );
    if (quotaRes.data && typeof quotaRes.data.remaining === "number") {
      aiRemaining = Math.max(0, Math.min(aiCfg.userDailyLimit, quotaRes.data.remaining));
    }
    if (unfinishedRes.data) lastAttempt = unfinishedRes.data;
    if (analyticsRes.data?.by_topic && Array.isArray(analyticsRes.data.by_topic)) {
      weakTopics = analyticsRes.data.by_topic
        .filter((item: { attempted: number; accuracy: number }) => item.attempted >= 1 && item.accuracy < 70)
        .slice(0, 3);
    }
    if (quizRes.data) {
      const qData = quizRes.data as TestSummary & { test_questions?: Array<{ count: number }> };
      dailyQuiz = { ...qData, question_count: qData.test_questions?.[0]?.count ?? 0 };
    }
    if (caRes.data) recentCa = caRes.data as CurrentAffair[];
    if (jobsRes.data) recentJobs = jobsRes.data as JobUpdate[];
  }

  const dailyGoal = profile?.daily_goal ?? 30;
  const goalPct = Math.min(100, Math.round((todayDone / Math.max(1, dailyGoal)) * 100));

  let daysToExam: number | null = null;
  if (profile?.exam_date) {
    const diff = new Date(`${profile.exam_date}T00:00:00Z`).getTime() - new Date(`${todayIso}T00:00:00Z`).getTime();
    daysToExam = Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {lang === "hi" ? "नमस्ते" : "Welcome back"}
            {profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {lang === "hi"
              ? "आज के लक्ष्य पर ध्यान दें। छोटा और नियमित अभ्यास सबसे अच्छा है।"
              : "Focus on today's goal. Steady daily practice wins."}
          </p>
        </div>
        <Link
          href="/practice"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] transition-colors"
        >
          <PlayCircle className="w-4 h-4" />
          {t("nav", "practice", lang)}
        </Link>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <Target className="w-4 h-4 text-[#1d4ed8]" />
            {lang === "hi" ? "आज का लक्ष्य" : "Today's goal"}
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {todayDone} <span className="text-sm font-normal text-slate-500">/ {dailyGoal}</span>
          </div>
          <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-[#1d4ed8] rounded-full transition-all" style={{ width: `${goalPct}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <Flame className="w-4 h-4 text-amber-600" />
            {lang === "hi" ? "लगातार दिन" : "Study streak"}
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {streak}{" "}
            <span className="text-sm font-normal text-slate-500">
              {lang === "hi" ? "दिन" : streak === 1 ? "day" : "days"}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <CalendarClock className="w-4 h-4 text-emerald-700" />
            {lang === "hi" ? "परीक्षा शेष दिन" : "Exam countdown"}
          </div>
          {daysToExam !== null ? (
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {daysToExam >= 0 ? daysToExam : 0}{" "}
              <span className="text-sm font-normal text-slate-500">{lang === "hi" ? "दिन" : "days"}</span>
            </div>
          ) : (
            <Link href="/settings" className="text-sm font-medium text-[#1d4ed8] hover:underline">
              {lang === "hi" ? "तिथि सेट करें" : "Set exam date"}
            </Link>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <Sparkles className="w-4 h-4 text-[#1d4ed8]" />
            {lang === "hi" ? "AI प्रश्न शेष" : "AI questions left"}
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums">
            {aiRemaining} <span className="text-sm font-normal text-slate-500">/ {aiCfg.userDailyLimit}</span>
          </div>
        </div>
      </div>

      {/* Continue where you left off */}
      {lastAttempt && (
        <div className="bg-[#eff6ff] border border-blue-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              {lang === "hi" ? "जारी रखें" : "Continue where you left off"}
            </div>
            <div className="text-sm font-medium text-slate-900 mt-0.5">
              Unfinished {lastAttempt.mode} attempt is saved and ready.
            </div>
          </div>
          <Link
            href={`/tests/attempt/${lastAttempt.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af]"
          >
            Resume <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Middle grid: Daily Quiz + Weak Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            {lang === "hi" ? "दैनिक क्विज़" : "Today's Daily Quiz"}
          </h2>
          {dailyQuiz ? (
            <div className="space-y-3">
              <div>
                <div className="font-medium text-slate-900">{tr(dailyQuiz.title, lang)}</div>
                <p className="text-xs text-slate-600 mt-0.5">{tr(dailyQuiz.description, lang)}</p>
                <div className="text-xs text-slate-500 mt-2 tabular-nums">
                  {dailyQuiz.question_count ?? 0} Qs · {dailyQuiz.duration_min} min · {t("common", "source", lang)}: {dailyQuiz.source}
                </div>
              </div>
              <Link
                href={`/tests?start=${dailyQuiz.id}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1d4ed8] hover:underline"
              >
                Start quiz <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              No daily quiz published yet.{" "}
              <Link href="/practice" className="text-[#1d4ed8] hover:underline font-medium">
                Start practice
              </Link>
            </p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            {lang === "hi" ? "कमज़ोर विषय (अभ्यास करें)" : "Top Weak Topics"}
          </h2>
          {weakTopics.length > 0 ? (
            <div className="space-y-2.5">
              {weakTopics.map((wt) => (
                <div
                  key={wt.topic_id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {tr(wt.topic_name, lang)}
                    </div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {wt.accuracy}% accuracy ({wt.attempted} attempts)
                    </div>
                  </div>
                  <Link
                    href={`/practice?topic=${wt.topic_id}`}
                    className="shrink-0 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-100"
                  >
                    Practise
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">
              Attempt a few questions to see your weak topics here.{" "}
              <Link href="/practice" className="text-[#1d4ed8] hover:underline font-medium">
                Open Practice
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* Bottom grid: Current Affairs + Job Updates (Government track only) */}
      {wantsGovt && (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-slate-500" />
              {t("nav", "currentAffairs", lang)}
            </h2>
            <Link href="/current-affairs" className="text-xs text-[#1d4ed8] hover:underline">
              View all
            </Link>
          </div>
          {recentCa.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {recentCa.map((item) => (
                <li key={item.id} className="py-2 text-sm">
                  <div className="font-medium text-slate-900">{tr(item.title, lang)}</div>
                  <div className="text-xs text-slate-500">{item.date} · {item.category}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600">
              No curated current affairs yet.{" "}
              <Link href="/newspaper" className="text-[#1d4ed8] hover:underline font-medium">
                Read daily newspaper
              </Link>
            </p>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-slate-500" />
              {t("nav", "jobs", lang)}
            </h2>
            <Link href="/jobs" className="text-xs text-[#1d4ed8] hover:underline">
              View all
            </Link>
          </div>
          {recentJobs.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {recentJobs.map((job) => (
                <li key={job.id} className="py-2 text-sm flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">{tr(job.title, lang)}</div>
                    <div className="text-xs text-slate-500">{job.org} · {job.type.replace("_", " ")}</div>
                  </div>
                  <a
                    href={job.link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#1d4ed8] shrink-0 hover:underline"
                  >
                    Official
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600">
              No job updates posted yet. We never publish unverified vacancies.{" "}
              <Link href="/jobs" className="text-[#1d4ed8] hover:underline font-medium">
                View notices
              </Link>
            </p>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
