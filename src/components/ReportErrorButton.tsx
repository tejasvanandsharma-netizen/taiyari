"use client";

import { useState } from "react";
import { Flag, X, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Lang } from "@/lib/types";
import { t } from "@/lib/i18n";

export function ReportErrorButton({
  entityType,
  entityId,
  lang = "en",
}: {
  entityType: "question" | "material" | "current_affairs" | "job_update";
  entityId: string;
  lang?: Lang;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("wrong_answer");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        setError("Please log in to report an error.");
        setSaving(false);
        return;
      }
      const { error: insertErr } = await supabase.from("content_reports").insert({
        user_id: user.id,
        entity_type: entityType,
        entity_id: entityId,
        reason,
        message: message.trim(),
      });
      if (insertErr) {
        setError(insertErr.message);
      } else {
        setDone(true);
        setMessage("");
        setTimeout(() => {
          setOpen(false);
          setDone(false);
        }, 1200);
      }
    } catch {
      setError("Could not submit report.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-700 transition-colors"
      >
        <Flag className="w-3.5 h-3.5" />
        <span>{t("common", "reportError", lang)}</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 p-5 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-slate-900">
                {t("common", "reportError", lang)}
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {done ? (
              <div className="flex items-center gap-2 text-emerald-700 text-sm py-4">
                <Check className="w-4 h-4" />
                Thank you. An admin will review this report.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Reason
                  </label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    <option value="wrong_answer">Wrong answer / calculation</option>
                    <option value="typo">Typo or unclear text</option>
                    <option value="translation">Hindi / English translation issue</option>
                    <option value="outdated">Outdated information</option>
                    <option value="copyright">Source / licence concern</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Details (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Briefly describe the issue..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                {error && <p className="text-xs text-red-700">{error}</p>}
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    {t("common", "cancel", lang)}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-1.5 rounded-lg bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af] disabled:opacity-60"
                  >
                    {saving ? "Sending..." : t("common", "submit", lang)}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
