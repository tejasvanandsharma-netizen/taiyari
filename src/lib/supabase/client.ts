"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseKey, getPublicSupabaseUrl } from "@/lib/config";

export function createClient() {
  const url = getPublicSupabaseUrl();
  const key = getPublicSupabaseKey();
  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured.");
  }
  return createBrowserClient(url, key);
}
