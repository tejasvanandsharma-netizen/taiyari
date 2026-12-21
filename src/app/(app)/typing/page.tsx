import { createClient, getAuthContext } from "@/lib/supabase/server";
import { TypingClient } from "@/components/TypingClient";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TypingPage() {
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let bestWpm: number | null = null;
  if (supabase && userId) {
    const today = new Date().toISOString().slice(0, 10);
    const { data } = await supabase
      .from("daily_activity")
      .select("typing_best_wpm")
      .eq("user_id", userId)
      .eq("day", today)
      .maybeSingle();
    if (typeof data?.typing_best_wpm === "number") bestWpm = data.typing_best_wpm;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "typing", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Client-side English typing practice with live WPM and accuracy tracking. (Hindi typing is out of scope for v1.)
        </p>
      </div>
      <TypingClient bestWpmInitial={bestWpm} />
    </div>
  );
}
