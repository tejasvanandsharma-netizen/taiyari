import Link from "next/link";
import { APP_NAME } from "@/lib/config";

export default function TermsPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-10">
      <Link href="/" className="text-sm text-[#1d4ed8] hover:underline mb-6 inline-block">
        ← Back to {APP_NAME}
      </Link>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
        <h1 className="text-2xl font-bold text-slate-900">Terms of Use</h1>
        <p>
          {APP_NAME} is provided free of charge for personal, non-commercial exam preparation.
          There are no subscriptions, ads, or paid tiers.
        </p>
        <p>
          Practice questions, sample exam patterns, and AI explanations are provided for study
          purposes only. Always verify official exam dates, syllabus, marking schemes, vacancies,
          and admit cards on the respective official government or organisation website.
        </p>
        <p>
          Please do not abuse authentication, rate limits, or the AI tutor quota. Accounts
          attempting to scrape data or disrupt service for other students may be suspended.
        </p>
      </div>
    </main>
  );
}
