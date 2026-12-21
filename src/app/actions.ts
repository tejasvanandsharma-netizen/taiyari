"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Lang, Track } from "@/lib/types";

export async function updateLanguageAction(lang: Lang) {
  const supabase = await createClient();
  if (!supabase) return { error: "Setup incomplete." };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated." };

  const { error } = await supabase
    .from("profiles")
    .update({ preferred_lang: lang })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function updateActiveTrackAction(track: Track) {
  const supabase = await createClient();
  if (!supabase) return { error: "Setup incomplete." };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated." };

  const { data: profile } = await supabase
    .from("profiles")
    .select("tracks")
    .eq("id", user.id)
    .single();

  const existing: string[] = Array.isArray(profile?.tracks) ? profile.tracks : [];
  const nextTracks = [track, ...existing.filter((t) => t !== track)];

  const { error } = await supabase
    .from("profiles")
    .update({ tracks: nextTracks })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function logoutAction() {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login");
}

export async function deleteAccountAction() {
  const supabase = await createClient();
  if (!supabase) return { error: "Setup incomplete." };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated." };

  const admin = createAdminClient();
  if (!admin) {
    return {
      error:
        "Account deletion requires SUPABASE_SERVICE_ROLE_KEY on the server. See SETUP.md.",
    };
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return { error: error.message };

  await supabase.auth.signOut();
  redirect("/");
}
