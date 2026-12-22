"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { deleteAccountAction } from "@/app/actions";
import type { Exam, Lang, Profile, Track } from "@/lib/types";
import { tr } from "@/lib/i18n";
import { ThemeSettingsGrid } from "@/components/ThemeProvider";

export function SettingsClient({
  profile,
  email,
  exams = [],
}: {
  profile: Profile;
  email: string | null;
  exams?: Exam[];
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [lang, setLang] = useState<Lang>(profile.preferred_lang === "hi" ? "hi" : "en");
  const [tracks, setTracks] = useState<Track[]>(
    Array.isArray(profile.tracks) && profile.tracks.length > 0
      ? (profile.tracks.filter((x) => x === "government" || x === "private") as Track[])
      : ["government"],
  );
  const [targetExams, setTargetExams] = useState<string[]>(
    Array.isArray(profile.target_exams) ? profile.target_exams : [],
  );
  const [examDate, setExamDate] = useState(profile.exam_date ?? "");
  const [dailyHours, setDailyHours] = useState(profile.daily_hours ?? 2);
  const [dailyGoal, setDailyGoal] = useState(profile.daily_goal ?? 30);
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const toggleTrack = (trk: Track) => {
    setTracks((prev) => {
      if (prev.includes(trk)) {
        return prev.length > 1 ? prev.filter((x) => x !== trk) : prev;
      }
      return [...prev, trk];
    });
  };

  const toggleExam = (slug: string) => {
    setTargetExams((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  const [confirmDelete, setConfirmDelete] = useState("");
  const [delErr, setDelErr] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        preferred_lang: lang,
        tracks,
        target_exams: targetExams,
        exam_date: examDate || null,
        daily_hours: dailyHours,
        daily_goal: dailyGoal,
      })
      .eq("id", profile.id);
    setSaving(false);
    if (error) {
      setProfileMsg(`Error: ${error.message}`);
    } else {
      setProfileMsg("Preferences saved.");
      router.refresh();
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr(null);
    setPwMsg(null);
    if (newPassword.length < 8) {
      setPwErr("Password must be at least 8 characters.");
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) setPwErr(error.message);
    else {
      setPwMsg("Password updated.");
      setNewPassword("");
    }
  };

  const handleDelete = async () => {
    if (confirmDelete !== "DELETE") {
      setDelErr('Type "DELETE" to confirm permanent account deletion.');
      return;
    }
    setDeleting(true);
    setDelErr(null);
    const res = await deleteAccountAction();
    if (res?.error) {
      setDelErr(res.error);
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Appearance &amp; Theme</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose from 5 calm light color palettes or standard Dark Mode for night study.
          </p>
        </div>
        <ThemeSettingsGrid />
      </div>

      <form onSubmit={saveProfile} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Profile &amp; Study Preferences</h2>
        <div className="text-xs text-slate-500">Account email: {email ?? "—"} · Role: {profile.role}</div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Full name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Language</label>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Daily hours</label>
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
            <label className="block text-xs font-medium text-slate-700 mb-1">Daily goal (Qs)</label>
            <input
              type="number"
              min={5}
              max={500}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Active Track(s)
          </label>
          <div className="flex flex-wrap gap-2">
            {(["government", "private"] as Track[]).map((trk) => {
              const selected = tracks.includes(trk);
              return (
                <button
                  key={trk}
                  type="button"
                  onClick={() => toggleTrack(trk)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selected
                      ? "bg-[#1d4ed8] text-white border-[#1d4ed8]"
                      : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {trk === "government" ? "Government Exams" : "Private / Tech"}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Only the track(s) selected here appear in your sidebar, practice, tests, and library.
          </p>
        </div>

        {tracks.includes("government") && exams.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Target Government Exam(s)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {exams.map((ex) => {
                const selected = targetExams.includes(ex.slug);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => toggleExam(ex.slug)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      selected
                        ? "bg-[#eff6ff] text-[#1d4ed8] border-[#1d4ed8]"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {tr(ex.name, lang)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Target exam date</label>
          <input
            type="date"
            value={examDate}
            onChange={(e) => setExamDate(e.target.value)}
            className="w-full max-w-xs rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {profileMsg && <p className="text-xs text-emerald-700">{profileMsg}</p>}
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save preferences"}
        </button>
      </form>

      <form onSubmit={changePassword} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
        <input
          type="password"
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New password (min 8 chars)"
          className="w-full max-w-sm rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
        />
        {pwErr && <p className="text-xs text-red-700">{pwErr}</p>}
        {pwMsg && <p className="text-xs text-emerald-700">{pwMsg}</p>}
        <div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Update password
          </button>
        </div>
      </form>

      <div className="bg-white border border-red-200 rounded-2xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-red-800">Delete Account</h2>
        <p className="text-xs text-slate-600">
          Permanently removes your login and cascades all attempts, bookmarks, notes, and revision data. This cannot be undone.
        </p>
        <input
          type="text"
          value={confirmDelete}
          onChange={(e) => setConfirmDelete(e.target.value)}
          placeholder='Type "DELETE" to confirm'
          className="w-full max-w-xs rounded-xl border border-red-200 px-3.5 py-2 text-sm"
        />
        {delErr && <p className="text-xs text-red-700">{delErr}</p>}
        <div>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="px-4 py-2 rounded-xl bg-red-700 text-white text-sm font-medium hover:bg-red-800 disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete my account permanently"}
          </button>
        </div>
      </div>
    </div>
  );
}
