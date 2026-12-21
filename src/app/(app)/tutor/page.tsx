import { createClient, getAuthContext } from "@/lib/supabase/server";
import { getServerAiConfig } from "@/lib/config";
import { TutorClient } from "@/components/TutorClient";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TutorPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; body?: string }>;
}) {
  const sp = await searchParams;
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();
  const aiCfg = getServerAiConfig();

  let remaining = aiCfg.userDailyLimit;
  let threadId: string | null = null;
  let initialMessages: Array<{ role: "user" | "assistant"; content: string }> = [];

  if (supabase && userId) {
    const [qRes, tRes] = await Promise.all([
      supabase.rpc("get_ai_quota", {
        p_user_limit: aiCfg.userDailyLimit,
        p_global_limit: aiCfg.globalDailyLimit,
      }),
      supabase
        .from("ai_threads")
        .select("id")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (typeof qRes.data?.remaining === "number") {
      remaining = Math.max(0, Math.min(aiCfg.userDailyLimit, qRes.data.remaining));
    }

    if (tRes.data?.id && !sp.q) {
      threadId = tRes.data.id;
      const { data: msgs } = await supabase
        .from("ai_messages")
        .select("role, content_md")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true })
        .limit(20);
      initialMessages = (msgs ?? []).map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content_md,
      }));
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "tutor", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Quota-aware bilingual study tutor. Cached explanations save your daily allowance.
        </p>
      </div>
      <TutorClient
        lang={lang}
        initialRemaining={remaining}
        dailyLimit={aiCfg.userDailyLimit}
        initialQuestionId={sp.q}
        initialQuestionBody={sp.body}
        initialMessages={initialMessages}
        threadId={threadId}
      />
    </div>
  );
}
