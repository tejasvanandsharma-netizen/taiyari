"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { APP_NAME, isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import { signupSchema, otpSchema } from "@/lib/validators";
import { validatePasswordStrength } from "@/lib/utils";
import { OtpInput } from "@/components/OtpInput";

export default function SignupPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [step, setStep] = useState<"details" | "otp">("details");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const strength = validatePasswordStrength(password);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = signupSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details.");
      return;
    }
    if (!configured) {
      router.push("/setup");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: { full_name: parsed.data.fullName },
        },
      });
      if (err) {
        if (/error sending confirmation email/i.test(err.message)) {
          setError(
            "Verification email could not be sent right now (SMTP error). Admin: check Supabase → Logs → Auth and verify Custom SMTP host, port, username, and App/SMTP password.",
          );
        } else {
          setError(err.message);
        }
      } else {
        setStep("otp");
        setCooldown(60);
        setInfo("We sent a 6-digit verification code to your email.");
      }
    } catch {
      setError("Unable to sign up right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = otpSchema.safeParse({ email, token: otp });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter the 6-digit code.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.verifyOtp({
        email: parsed.data.email,
        token: parsed.data.token,
        type: "signup",
      });
      if (err) {
        if (/error sending confirmation email/i.test(err.message)) {
          setError(
            "Verification email could not be sent right now (SMTP error). Admin: check Supabase → Logs → Auth and verify Custom SMTP host, port, username, and App/SMTP password.",
          );
        } else {
          setError(err.message);
        }
      } else {
        router.push("/onboarding");
        router.refresh();
      }
    } catch {
      setError("Verification failed. Check the code and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setError(null);
    setInfo(null);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.resend({
        type: "signup",
        email,
      });
      if (err) {
        if (/error sending confirmation email/i.test(err.message)) {
          setError(
            "Verification email could not be sent right now (SMTP error). Admin: check Supabase → Logs → Auth and verify Custom SMTP host, port, username, and App/SMTP password.",
          );
        } else {
          setError(err.message);
        }
      } else {
        setCooldown(60);
        setInfo("A new 6-digit code has been sent.");
      }
    } catch {
      setError("Could not resend code. Please wait and try again.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="mb-6">
          <Link href="/" className="font-bold text-lg text-slate-900">
            {APP_NAME}
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-3">
            {step === "details" ? "Create free account" : "Verify your email"}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {step === "details"
              ? "100% free forever. No credit card, no phone number required."
              : `Enter the 6-digit code sent to ${email}.`}
          </p>
        </div>

        {!configured && (
          <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
            Supabase is not configured yet.{" "}
            <Link href="/setup" className="underline font-medium">
              Open setup guide
            </Link>
          </div>
        )}

        {step === "details" ? (
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="fullName">
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="password">
                Password (min 8 characters)
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
              />
              {password.length > 0 && (
                <p
                  className={`text-xs mt-1 ${
                    strength.label === "strong"
                      ? "text-emerald-700"
                      : strength.label === "fair"
                        ? "text-amber-700"
                        : "text-red-700"
                  }`}
                >
                  Strength: {strength.label}
                  {strength.label !== "strong" && " — mix uppercase, numbers, or symbols."}
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#1d4ed8] text-white py-2.5 text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60 transition-colors"
            >
              {loading ? "Sending code..." : "Continue with email OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <OtpInput value={otp} onChange={setOtp} disabled={loading} />
            {info && (
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-blue-800">
                {info}
              </div>
            )}
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full rounded-xl bg-[#1d4ed8] text-white py-2.5 text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60 transition-colors"
            >
              {loading ? "Verifying..." : "Verify & continue"}
            </button>
            <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
              <button
                type="button"
                onClick={() => setStep("details")}
                className="hover:underline"
              >
                Change email
              </button>
              <button
                type="button"
                disabled={cooldown > 0}
                onClick={handleResend}
                className="text-[#1d4ed8] disabled:text-slate-400 hover:underline tabular-nums"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}

        <p className="text-sm text-slate-600 text-center mt-6">
          Already registered?{" "}
          <Link href="/login" className="text-[#1d4ed8] font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
