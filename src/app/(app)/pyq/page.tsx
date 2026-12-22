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
          No interactive CBT PYQ papers have been imported into the test engine yet. We never label sample practice questions as actual past papers.
        </div>
      ) : (
        <TestsListClient tests={papers} lang={lang} />
      )}

      <section className="space-y-3 pt-2">
        <h2 className="text-base font-semibold text-slate-900">
          {lang === "hi"
            ? "आधिकारिक निःशुल्क पिछले प्रश्नपत्र (PDF संग्रह)"
            : "Official Free Previous-Year Paper Archives"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            {
              title: "UPSC Official Previous Question Papers (PDF)",
              org: "UPSC — CSE, NDA, CDS, IFoS",
              url: "https://www.upsc.gov.in",
              hint: "Examinations → Previous Question Papers",
            },
            {
              title: "SSC Official Portal (Answer Keys & Notices)",
              org: "Staff Selection Commission",
              url: "https://ssc.gov.in",
              hint: "Official syllabus & tentative/final keys",
            },
            {
              title: "NTA Official Free Mock Tests & Prep",
              org: "National Testing Agency",
              url: "https://nta.ac.in",
              hint: "Official CBT practice resources",
            },
            {
              title: "NDLI Competitive Exam Repository",
              org: "Ministry of Education / IIT Kharagpur",
              url: "https://ndl.iitkgp.ac.in",
              hint: "Free solved papers & textbooks",
            },
          ].map((item) => (
            <a
              key={item.url}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white border border-slate-200 rounded-xl p-4 hover:border-[#1d4ed8] transition-colors space-y-1"
            >
              <div className="text-sm font-semibold text-slate-900">{item.title}</div>
              <div className="text-xs text-slate-600">{item.org}</div>
              <div className="text-[11px] text-[#1d4ed8]">
                {item.hint} · {t("common", "externalSite", lang)} ↗
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
