import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getPublicSupabaseUrl } from "@/lib/config";

/**
 * Server-only Supabase admin client using SUPABASE_SERVICE_ROLE_KEY.
 * Use ONLY where RLS cannot do the job (account deletion, ai_cache, admin bulk ops).
 * NEVER import this module in any Client Component.
 */
export function createAdminClient() {
  const url = getPublicSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !serviceKey || serviceKey.includes("your-service-role")) {
    return null;
  }

  return createSupabaseClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
