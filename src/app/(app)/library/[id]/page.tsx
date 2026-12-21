import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient, getAuthContext } from "@/lib/supabase/server";
import { LibraryReader } from "@/components/LibraryReader";
import type { Lang, Material } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MaterialDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { userId, profile } = await getAuthContext();
  const lang: Lang = profile?.preferred_lang === "hi" ? "hi" : "en";
  const supabase = await createClient();
  if (!supabase) notFound();

  const { data: material } = await supabase
    .from("materials")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (!material) notFound();

  let initialRead = false;
  let initialBookmarked = false;
  let initialNote = "";

  if (userId) {
    const [rRes, bRes, nRes] = await Promise.all([
      supabase.from("material_reads").select("material_id").eq("user_id", userId).eq("material_id", id).maybeSingle(),
      supabase.from("bookmarks").select("id").eq("user_id", userId).eq("material_id", id).maybeSingle(),
      supabase.from("notes").select("body").eq("user_id", userId).eq("entity_type", "material").eq("entity_id", id).maybeSingle(),
    ]);
    initialRead = Boolean(rRes.data);
    initialBookmarked = Boolean(bRes.data);
    initialNote = nRes.data?.body ?? "";
  }

  return (
    <div className="space-y-4">
      <Link href="/library" className="text-sm text-[#1d4ed8] hover:underline inline-block">
        ← Back to Library
      </Link>
      <LibraryReader
        material={material as Material}
        initialRead={initialRead}
        initialBookmarked={initialBookmarked}
        initialNote={initialNote}
        lang={lang}
      />
    </div>
  );
}
