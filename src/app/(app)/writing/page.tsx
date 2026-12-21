import { createClient, getAuthContext } from "@/lib/supabase/server";
import { getServerAiConfig } from "@/lib/config";
import { WritingClient } from "@/components/WritingClient";
import { t } from "@/lib/i18n";
import type { Lang, Question } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function WritingPage() {
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();
  const aiCfg = getServerAiConfig();

  let prompts: Question[] = [];
  let remaining = aiCfg.userDailyLimit;

  if (supabase) {
    const [pRes, qRes] = await Promise.all([
      supabase
        .from("questions")
        .select("*")
        .eq("type", "subjective")
        .eq("status", "published")
        .order("created_at", { ascending: true }),
      supabase.rpc("get_ai_quota", {
        p_user_limit: aiCfg.userDailyLimit,
        p_global_limit: aiCfg.globalDailyLimit,
      }),
    ]);
    prompts = (pRes.data ?? []) as Question[];
    if (typeof qRes.data?.remaining === "number") {
      remaining = Math.max(0, Math.min(aiCfg.userDailyLimit, qRes.data.remaining));
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "writing", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          SSC descriptive-style essay, letter, and application practice with local autosave, model answers, and optional AI rubric feedback.
        </p>
      </div>
      <WritingClient prompts={prompts} lang={lang} initialRemaining={remaining} />
    </div>
  );
}
