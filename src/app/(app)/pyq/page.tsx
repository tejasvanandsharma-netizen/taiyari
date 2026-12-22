import { createClient, getAuthContext } from "@/lib/supabase/server";
import { TestsListClient, type TestWithCount } from "@/components/TestsListClient";
import { t } from "@/lib/i18n";
import type { Lang, TestSummary } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PyqPage({
  searchParams,
}: {
  searchParams: Promise<{ exam?: string }>;
}) {
  const sp = await searchParams;
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let papers: TestWithCount[] = [];
  if (supabase) {
    let query = supabase
      .from("tests")
      .select("*, test_questions(count)")
      .eq("kind", "pyq")
      .eq("status", "published")
      .order("year", { ascending: false });
    if (sp.exam) query = query.eq("exam_id", sp.exam);
    const { data } = await query;
    const raw = (data ?? []) as Array<
      TestSummary & { test_questions?: Array<{ count: number }> }
    >;
    papers = raw.map((item) => ({
      ...item,
      question_count: item.test_questions?.[0]?.count ?? 0,
    }));
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "pyq", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Only previous-year papers with a verified source and licence are listed here.
        </p>
      </div>
      {papers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-600">
          No verified PYQ papers have been imported yet. We never label sample practice questions as actual past papers.
        </div>
      ) : (
        <TestsListClient tests={papers} lang={lang} />
      )}
    </div>
  );
}
