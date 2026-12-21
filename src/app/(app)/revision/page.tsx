import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RevisionPage() {
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let cards: Array<{
    question_id: string;
    box: number;
    next_review_at: string;
    questions: { body: { en?: string; hi?: string }; source: string } | null;
  }> = [];

  if (supabase && userId) {
    const { data } = await supabase
      .from("revision_cards")
      .select("question_id, box, next_review_at, questions(body, source)")
      .eq("user_id", userId)
      .order("next_review_at", { ascending: true })
      .limit(50);
    cards = (data ?? []) as unknown as typeof cards;
  }

  const now = new Date().toISOString();
  const dueCount = cards.filter((c) => c.next_review_at <= now).length;
  const boxes = [1, 2, 3, 4, 5].map((b) => ({
    box: b,
    days: [1, 3, 7, 14, 30][b - 1],
    count: cards.filter((c) => c.box === b).length,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t("nav", "revision", lang)}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Leitner spaced-repetition boxes: wrong answers return to Box 1 (due tomorrow). Correct answers move up (1, 3, 7, 14, 30 days).
          </p>
        </div>
        <Link
          href="/practice?mode=revision"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-sm font-medium hover:bg-[#1e40af]"
        >
          <RotateCcw className="w-4 h-4" />
          Review due ({dueCount})
        </Link>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {boxes.map((b) => (
          <div key={b.box} className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 text-center">
            <div className="text-xs text-slate-500">Box {b.box}</div>
            <div className="text-2xl font-bold tabular-nums text-slate-900 mt-1">{b.count}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">{b.days}d</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Scheduled Cards</h2>
        {cards.length === 0 ? (
          <p className="text-sm text-slate-600">
            Any question you miss in Practice or Mock Tests is automatically added to Box 1 here.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {cards.map((c) => {
              const due = c.next_review_at <= now;
              return (
                <li key={c.question_id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">
                      {c.questions ? tr(c.questions.body, lang) : c.question_id}
                    </div>
                    <div className="text-xs text-slate-500">
                      Box {c.box} · Next: {new Date(c.next_review_at).toLocaleDateString()}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                      due ? "bg-amber-50 text-amber-800 border border-amber-200" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {due ? "Due now" : "Scheduled"}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
