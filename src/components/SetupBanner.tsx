import Link from "next/link";
import { Wrench, AlertTriangle, CheckCircle2 } from "lucide-react";
import { APP_NAME, type SetupStatus } from "@/lib/config";

export function SetupBanner({ status }: { status: SetupStatus }) {
  return (
    <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {APP_NAME} — Setup incomplete
            </h1>
            <p className="text-sm text-slate-600">
              सेटअप अधूरा है — कृपया नीचे दिए गए वातावरण चर (env vars) जोड़ें।
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed mb-5">
          The app is running safely without crashing, but it cannot connect to Supabase yet.
          Follow <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">SETUP.md</code>{" "}
          step by step to connect your free Supabase project and Gemini key.
        </p>

        {status.missingRequired.length > 0 && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-red-800 mb-2">
              <AlertTriangle className="w-4 h-4" />
              Missing required variables
            </div>
            <ul className="space-y-1 text-xs font-mono text-red-900">
              {status.missingRequired.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        )}

        {status.missingOptional.length > 0 && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="text-sm font-semibold text-amber-900 mb-2">
              Optional (recommended) variables
            </div>
            <ul className="space-y-1 text-xs font-mono text-amber-900">
              {status.missingOptional.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="text-sm text-slate-700 space-y-2 mb-6 border-t border-slate-100 pt-4">
          <div className="font-semibold text-slate-900 mb-2">Quick checklist (from SETUP.md)</div>
          <p className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <span>
              Create a free Supabase project and copy URL + anon/publishable key into{" "}
              <code className="bg-slate-100 px-1 rounded text-xs">.env.local</code>
            </span>
          </p>
          <p className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <span>
              Run <code className="bg-slate-100 px-1 rounded text-xs">supabase/schema.sql</code>{" "}
              then <code className="bg-slate-100 px-1 rounded text-xs">supabase/seed.sql</code> in SQL Editor
            </span>
          </p>
          <p className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <span>
              Enable Email auth + Custom SMTP + OTP templates from{" "}
              <code className="bg-slate-100 px-1 rounded text-xs">supabase/email-templates/</code>
            </span>
          </p>
          <p className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
            <span>
              Add a free <code className="bg-slate-100 px-1 rounded text-xs">GEMINI_API_KEY</code>{" "}
              from Google AI Studio for the AI tutor
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] transition-colors"
          >
            Back to home
          </Link>
          <Link
            href="/api/health"
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            Check /api/health
          </Link>
        </div>
      </div>
    </div>
  );
}
