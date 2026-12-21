import Link from "next/link";
import { APP_NAME } from "@/lib/config";

export default function PrivacyPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/" className="text-sm text-[#1d4ed8] hover:underline mb-6 inline-block">
        ← Back to {APP_NAME}
      </Link>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl font-bold text-slate-900">Privacy Policy</h1>
        <p>
          {APP_NAME} stores only the minimum data needed to save your study progress: your name,
          email address (managed by Supabase Auth), language and track preferences, test attempts,
          bookmarks, notes, revision schedule, and optional AI chat threads.
        </p>
        <p>
          <strong>No ads or trackers:</strong> We do not sell data or run advertising trackers.
        </p>
        <p>
          <strong>AI Tutor privacy:</strong> When you ask the AI tutor a question, your name,
          email, and account identifiers are never sent to the Gemini API. Avoid pasting personal
          or sensitive information into chat prompts.
        </p>
        <p>
          You can permanently delete your account and all associated progress from{" "}
          <strong>Settings → Delete Account</strong>.
        </p>
      </div>
    </main>
  );
}
