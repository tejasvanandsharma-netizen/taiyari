import Link from "next/link";
import { BookOpen, ClipboardList, Code2, Landmark, Sparkles, ShieldCheck } from "lucide-react";
import { APP_NAME, getSetupStatus } from "@/lib/config";
import { ThemePickerButton } from "@/components/ThemeProvider";

export default function LandingPage() {
  const setup = getSetupStatus();

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg text-slate-900 tracking-tight">
            {APP_NAME}
          </Link>
          <div className="flex items-center gap-2">
            <ThemePickerButton />
            <Link
              href="/login"
              className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="px-3.5 py-1.5 rounded-lg text-sm font-medium bg-[#1d4ed8] text-white hover:bg-[#1e40af] transition-colors"
            >
              Sign up free
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full">
        {!setup.configured && (
          <div className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-3">
            <span>
              <strong>Setup incomplete:</strong> Supabase environment variables are not configured yet.
            </span>
            <Link href="/setup" className="font-semibold underline">
              View setup checklist
            </Link>
          </div>
        )}

        <section className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% free for students · No ads · No paywalls
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight mb-4">
            Serious, distraction-free exam preparation in Hindi &amp; English.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8">
            {APP_NAME} is a completely free study platform for Indian government exam aspirants
            (SSC and expandable tracks) and private-sector learners (programming notes, output
            tracing, MCQs, and aptitude). Create a free account to save your progress.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/signup"
              className="px-5 py-2.5 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] transition-colors"
            >
              Start preparing free
            </Link>
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              I already have an account
            </Link>
          </div>
        </section>

        <section className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: Landmark,
              title: "Government Track",
              desc: "SSC exam syllabus hubs, CBT mock tests, section timers, negative marking, and descriptive writing practice.",
            },
            {
              icon: Code2,
              title: "Private Track",
              desc: "Python, C, C++, Java, JavaScript, HTML/CSS, SQL, and DSA notes, fill-in-the-blank, and predict-the-output practice.",
            },
            {
              icon: ClipboardList,
              title: "Realistic CBT Engine",
              desc: "5-state question palette, server-authoritative timer, autosave, and instant topic-wise breakdown after submission.",
            },
            {
              icon: BookOpen,
              title: "Bilingual Library",
              desc: "Clean Markdown reading view with formulas (KaTeX), code highlighting, source & licence labels on every item.",
            },
            {
              icon: Sparkles,
              title: "Quota-Aware AI Tutor",
              desc: "Ask doubts in Hindi or English with hints before full answers and daily free-tier limits clearly shown.",
            },
            {
              icon: ShieldCheck,
              title: "Honest & Transparent",
              desc: "No fabricated vacancies or fake past-paper claims. Every question and note carries attribution and a Report button.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white border border-slate-200 rounded-xl p-5"
              >
                <Icon className="w-5 h-5 text-[#1d4ed8] mb-3" />
                <h2 className="font-semibold text-slate-900 mb-1">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>{APP_NAME} — Free study platform. No ads. No payments.</span>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-slate-800">Terms</Link>
            <Link href="/privacy" className="hover:text-slate-800">Privacy</Link>
            <Link href="/content-policy" className="hover:text-slate-800">Content Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
