import Link from "next/link";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { t, tr } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function BookmarksPage() {
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();

  let qBookmarks: Array<{
    id: string;
    question_id: string;
    questions: { body: { en?: string; hi?: string }; source: string; type: string } | null;
  }> = [];
  let mBookmarks: Array<{
    id: string;
    material_id: string;
    materials: { title: { en?: string; hi?: string }; kind: string; source: string } | null;
  }> = [];
  const noteMap = new Map<string, string>();

  if (supabase && userId) {
    const [qb, mb, notesRes] = await Promise.all([
      supabase
        .from("bookmarks")
        .select("id, question_id, questions(body, source, type)")
        .eq("user_id", userId)
        .not("question_id", "is", null)
        .order("created_at", { ascending: false }),
      supabase
        .from("bookmarks")
        .select("id, material_id, materials(title, kind, source)")
        .eq("user_id", userId)
        .not("material_id", "is", null)
        .order("created_at", { ascending: false }),
      supabase
        .from("notes")
        .select("entity_id, body")
        .eq("user_id", userId),
    ]);
    qBookmarks = (qb.data ?? []) as unknown as typeof qBookmarks;
    mBookmarks = (mb.data ?? []) as unknown as typeof mBookmarks;
    for (const n of notesRes.data ?? []) {
      noteMap.set(n.entity_id, n.body);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t("nav", "bookmarks", lang)}</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Your saved questions, library chapters, and attached personal notes.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Saved Questions ({qBookmarks.length})</h2>
        {qBookmarks.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-5 text-sm text-slate-600">
            No bookmarked questions yet. Save tricky ones from{" "}
            <Link href="/practice" className="text-[#1d4ed8] hover:underline">Practice</Link>.
          </div>
        ) : (
          <div className="space-y-2.5">
            {qBookmarks.map((b) => (
              <div key={b.id} className="bg-white border border-slate-200 rounded-xl p-4 text-sm space-y-1">
                <div className="font-medium text-slate-900">
                  {b.questions ? tr(b.questions.body, lang) : b.question_id}
                </div>
                <div className="text-xs text-slate-500">
                  {b.questions?.type} · {b.questions?.source}
                </div>
                {noteMap.get(b.question_id) && (
                  <p className="text-xs text-slate-700 bg-slate-50 rounded p-2 mt-1">
                    Note: {noteMap.get(b.question_id)}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Saved Library Items ({mBookmarks.length})</h2>
        {mBookmarks.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-5 text-sm text-slate-600">
            No bookmarked chapters yet. Browse the{" "}
            <Link href="/library" className="text-[#1d4ed8] hover:underline">Library</Link>.
          </div>
        ) : (
          <div className="space-y-2.5">
            {mBookmarks.map((b) => (
              <div key={b.id} className="bg-white border border-slate-200 rounded-xl p-4 text-sm space-y-1">
                <Link
                  href={`/library/${b.material_id}`}
                  className="font-medium text-[#1d4ed8] hover:underline"
                >
                  {b.materials ? tr(b.materials.title, lang) : b.material_id}
                </Link>
                <div className="text-xs text-slate-500">
                  {b.materials?.kind} · {b.materials?.source}
                </div>
                {noteMap.get(b.material_id) && (
                  <p className="text-xs text-slate-700 bg-slate-50 rounded p-2 mt-1">
                    Note: {noteMap.get(b.material_id)}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
