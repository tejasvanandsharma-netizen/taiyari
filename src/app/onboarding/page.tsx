"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { APP_NAME } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import type { Exam, Lang, Track } from "@/lib/types";
import { tr } from "@/lib/i18n";

export default function OnboardingPage() {
  const router = useRouter();
  const [exams, setExams] = useState<Exam[]>([]);
  const [tracks, setTracks] = useState<Track[]>(["government"]);
  const [targetExams, setTargetExams] = useState<string[]>([]);
  const [preferredLang, setPreferredLang] = useState<Lang>("en");
  const [examDate, setExamDate] = useState("");
  const [dailyHours, setDailyHours] = useState(2);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase
          .from("exams")
          .select("*")
          .eq("active", true)
          .order("position");
        if (data) setExams(data as Exam[]);
      } catch {
        // Ignore if not configured
      }
    };
    load();
  }, []);

  const toggleTrack = (trk: Track) => {
    setTracks((prev) => {
      if (prev.includes(trk)) {
        return prev.length > 1 ? prev.filter((t) => t !== trk) : prev;
      }
      return [...prev, trk];
    });
  };

  const toggleExam = (slug: string) => {
    setTargetExams((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      const { error: err } = await supabase
        .from("profiles")
        .update({
          tracks,
          target_exams: targetExams,
          preferred_lang: preferredLang,
          exam_date: examDate || null,
          daily_hours: dailyHours,
          daily_goal: dailyGoal,
          onboarding_done: true,
        })
        .eq("id", user.id);

      if (err) {
        setError(err.message);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Could not save preferences.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="text-sm font-semibold text-[#1d4ed8] mb-1">{APP_NAME}</div>
        <h1 className="text-2xl font-bold text-slate-900">Set up your study plan</h1>
        <p className="text-sm text-slate-600 mt-1 mb-6">
          You can change all of these anytime in Settings.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">
              1. Which track(s) are you preparing for?
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: "government" as Track, title: "Government Exams", sub: "SSC & more" },
                { key: "private" as Track, title: "Private / Tech", sub: "Languages, SQL, DSA" },
              ].map((item) => {
                const selected = tracks.includes(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleTrack(item.key)}
                    className={`text-left p-3.5 rounded-xl border transition-colors ${
                      selected
                        ? "border-[#1d4ed8] bg-[#eff6ff] text-slate-900"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <div className="font-semibold text-sm">{item.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{item.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {tracks.includes("government") && exams.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-2">
                2. Target exam(s) (optional)
              </label>
              <div className="flex flex-wrap gap-2">
                {exams.map((ex) => {
                  const selected = targetExams.includes(ex.slug);
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => toggleExam(ex.slug)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        selected
                          ? "border-[#1d4ed8] bg-[#1d4ed8] text-white"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {tr(ex.name, preferredLang)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">
              3. Preferred language
            </label>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setPreferredLang("en")}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium ${
                  preferredLang === "en" ? "bg-white text-[#1d4ed8] shadow-sm" : "text-slate-600"
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setPreferredLang("hi")}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium ${
                  preferredLang === "hi" ? "bg-white text-[#1d4ed8] shadow-sm" : "text-slate-600"
                }`}
              >
                हिंदी (Hindi)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target exam date (optional)
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Daily study hours
              </label>
              <input
                type="number"
                min={0.5}
                max={16}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Daily question goal
              </label>
              <input
                type="number"
                min={5}
                max={500}
                step={5}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-[#1d4ed8] text-white py-2.5 text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Start studying"}
          </button>
        </form>
      </div>
    </div>
  );
}
