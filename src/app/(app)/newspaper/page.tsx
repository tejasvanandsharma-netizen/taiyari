import Link from "next/link";
import { AlertTriangle, ExternalLink, Newspaper } from "lucide-react";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import type { CurrentAffair, Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

const OFFICIAL_PORTALS = [
  {
    name: "Press Information Bureau (PIB)",
    desc: { en: "Official Government of India press releases (English & Hindi).", hi: "भारत सरकार की आधिकारिक प्रेस विज्ञप्तियाँ (हिंदी व अंग्रेजी)।" },
    url: "https://pib.gov.in/",
    tag: "Official · Free",
  },
  {
    name: "News on AIR (All India Radio)",
    desc: { en: "Daily national & regional news bulletins in Hindi and English.", hi: "हिंदी व अंग्रेजी में दैनिक राष्ट्रीय और क्षेत्रीय समाचार।" },
    url: "https://www.newsonair.gov.in/",
    tag: "Official · Free",
  },
  {
    name: "DD News",
    desc: { en: "Public broadcaster national updates and policy summaries.", hi: "राष्ट्रीय समाचार और सरकारी नीतियों का संक्षेप।" },
    url: "https://ddnews.gov.in/",
    tag: "Official · Free",
  },
  {
    name: "Sansad TV",
    desc: { en: "Parliamentary debates, policy discussions, and budget coverage.", hi: "संसदीय चर्चाएँ, नीतिगत विश्लेषण और बजट कवरेज।" },
    url: "https://sansadtv.nic.in/",
    tag: "Official · Free",
  },
  {
    name: "The Hindu (External)",
    desc: { en: "National news and daily editorials (check publisher subscription rules).", hi: "राष्ट्रीय समाचार और दैनिक संपादकीय (प्रकाशक की नीतियाँ देखें)।" },
    url: "https://www.thehindu.com/",
    tag: "Editorial",
  },
  {
    name: "The Indian Express (External)",
    desc: { en: "Explained articles and daily opinion pieces for exam prep.", hi: "परीक्षा के लिए महत्वपूर्ण 'Explained' लेख और विश्लेषण।" },
    url: "https://indianexpress.com/",
    tag: "Editorial",
  },
];

export default async function NewspaperPage() {
  const { profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let todayItems: CurrentAffair[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("current_affairs")
      .select("*")
      .eq("status", "published")
      .order("date", { ascending: false })
      .limit(5);
    todayItems = (data ?? []) as CurrentAffair[];
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "newspaper", lang)}</h1>
        <p className="text-sm text-slate-600 mt-1">
          {lang === "hi"
            ? "दैनिक समाचार और संपादकीय पढ़ने के लिए विश्वसनीय आधिकारिक और प्रमुख अखबार पोर्टल।"
            : "Curated links to official free Indian news portals and major dailies for daily exam reading."}
        </p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>
          We respect publisher copyright and <strong>never scrape or copy full newspapers</strong>. All links below open on the publisher&apos;s official website.
        </span>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {OFFICIAL_PORTALS.map((portal) => (
          <a
            key={portal.url}
            href={portal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white border border-slate-200 rounded-xl p-5 hover:border-[#1d4ed8] transition-colors flex flex-col"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] mb-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                <Newspaper className="w-3 h-3" /> {portal.tag}
              </span>
              <span className="text-[#1d4ed8] inline-flex items-center gap-1">
                {t("common", "externalSite", lang)} <ExternalLink className="w-3 h-3" />
              </span>
            </div>
            <h2 className="font-semibold text-slate-900">{portal.name}</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tr(portal.desc, lang)}</p>
          </a>
        ))}
      </section>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            {lang === "hi" ? "आज के संक्षिप्त करेंट अफेयर्स" : "Latest Curated Current Affairs"}
          </h2>
          <Link href="/current-affairs" className="text-xs text-[#1d4ed8] hover:underline">
            View all →
          </Link>
        </div>
        {todayItems.length === 0 ? (
          <p className="text-sm text-slate-600">
            No curated summaries posted yet. Use the official portals above for today&apos;s reading, or add summaries from <strong>Admin → Current Affairs</strong>.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {todayItems.map((item) => (
              <li key={item.id} className="py-2.5">
                <div className="font-medium text-slate-900">{tr(item.title, lang)}</div>
                <div className="text-xs text-slate-500">{item.date} · {item.category} · {item.source}</div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
