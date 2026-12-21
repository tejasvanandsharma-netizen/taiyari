"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { APP_NAME, isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import { otpSchema } from "@/lib/validators";
import { OtpInput } from "@/components/OtpInput";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [step, setStep] = useState<"email" | "otp" | "new_password">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const sendCode = async () => {
    setError(null);
    setMessage(null);
    if (!configured) {
      router.push("/setup");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      await supabase.auth.resetPasswordForEmail(email.trim());
    } catch {
      // Intentionally swallow to avoid email enumeration
    } finally {
      setLoading(false);
      setStep("otp");
      setCooldown(60);
      // Neutral message whether or not the email exists (anti-enumeration)
      setMessage(
        "If an account exists for that email, a 6-digit recovery code has been sent. Check your inbox and spam folder.",
      );
    }
  };

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendCode();
  };

  const handleVerify = async (e: React.FormEvent) => {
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
        type: "recovery",
      });
      if (err) {
        setError("Invalid or expired code. Please check and try again.");
      } else {
        setStep("new_password");
        setMessage("Code verified. Choose your new password.");
      }
    } catch {
      setError("Could not verify code right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.auth.updateUser({ password: newPassword });
      if (err) {
        setError(err.message);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Could not update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <Link href="/" className="font-bold text-lg text-slate-900">
          {APP_NAME}
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-3 mb-1">
          {step === "email"
            ? "Reset password"
            : step === "otp"
              ? "Enter recovery code"
              : "Set new password"}
        </h1>
        <p className="text-sm text-slate-600 mb-5">
          Only someone with access to the inbox can reset a password.
        </p>

        {message && (
          <div className="mb-4 rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-blue-900">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800">
            {error}
          </div>
        )}

        {step === "email" && (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="reset-email">
                Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#1d4ed8] text-white py-2.5 text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send 6-digit code"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerify} className="space-y-4">
            <OtpInput value={otp} onChange={setOtp} disabled={loading} />
            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full rounded-xl bg-[#1d4ed8] text-white py-2.5 text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify code"}
            </button>
            <div className="flex justify-between text-xs text-slate-600">
              <button type="button" onClick={() => setStep("email")} className="hover:underline">
                Change email
              </button>
              <button
                type="button"
                disabled={cooldown > 0}
                onClick={sendCode}
                className="text-[#1d4ed8] disabled:text-slate-400 hover:underline tabular-nums"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
              </button>
            </div>
          </form>
        )}

        {step === "new_password" && (
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 8 chars)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#1d4ed8] text-white py-2.5 text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
            >
              {loading ? "Updating..." : "Save new password"}
            </button>
          </form>
        )}

        <p className="text-sm text-slate-600 text-center mt-6">
          <Link href="/login" className="text-[#1d4ed8] hover:underline">
            Back to log in
          </Link>
        </p>
      </div>
    </div>
  );
}
