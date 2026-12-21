import { z } from "zod";

export const APP_NAME =
  (process.env.NEXT_PUBLIC_APP_NAME && process.env.NEXT_PUBLIC_APP_NAME.trim()) ||
  "Taiyari";

export const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL && process.env.NEXT_PUBLIC_SITE_URL.trim().replace(/\/$/, "")) ||
  "http://localhost:3000";

export const GOOGLE_AUTH_ENABLED =
  process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  const v = value.trim().toLowerCase();
  return (
    v === "" ||
    v.includes("your-project-ref") ||
    v.includes("your-anon") ||
    v.includes("your-publishable") ||
    v.includes("your-service-role") ||
    v.includes("your-gemini-api-key")
  );
}

export function getPublicSupabaseUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (isPlaceholder(url)) return null;
  const parsed = z.string().url().safeParse(url?.trim());
  return parsed.success ? parsed.data : null;
}

export function getPublicSupabaseKey(): string | null {
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (isPlaceholder(key)) return null;
  return key!.trim();
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getPublicSupabaseUrl() && getPublicSupabaseKey());
}

export interface SetupStatus {
  configured: boolean;
  missingRequired: string[];
  missingOptional: string[];
}

export function getSetupStatus(): SetupStatus {
  const missingRequired: string[] = [];
  const missingOptional: string[] = [];

  if (!getPublicSupabaseUrl()) {
    missingRequired.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!getPublicSupabaseKey()) {
    missingRequired.push("NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)");
  }

  if (typeof window === "undefined") {
    if (isPlaceholder(process.env.SUPABASE_SERVICE_ROLE_KEY)) {
      missingOptional.push("SUPABASE_SERVICE_ROLE_KEY (needed for account deletion & AI cache)");
    }
    if (isPlaceholder(process.env.GEMINI_API_KEY)) {
      missingOptional.push("GEMINI_API_KEY (needed for AI tutor, writing feedback & AI question drafting)");
    }
  }

  return {
    configured: missingRequired.length === 0,
    missingRequired,
    missingOptional,
  };
}

export function getServerAiConfig() {
  const rawUser = Number(process.env.AI_DAILY_LIMIT_PER_USER ?? "15");
  const rawGlobal = Number(process.env.AI_DAILY_LIMIT_GLOBAL ?? "200");
  const model =
    process.env.GEMINI_MODEL && process.env.GEMINI_MODEL.trim()
      ? process.env.GEMINI_MODEL.trim()
      : "gemini-3.5-flash-lite";
  const apiKey =
    !isPlaceholder(process.env.GEMINI_API_KEY)
      ? process.env.GEMINI_API_KEY!.trim()
      : null;

  return {
    apiKey,
    model,
    userDailyLimit: Number.isFinite(rawUser) && rawUser > 0 ? Math.floor(rawUser) : 15,
    globalDailyLimit: Number.isFinite(rawGlobal) && rawGlobal > 0 ? Math.floor(rawGlobal) : 200,
    fallbackModels: [
      model,
      "gemini-3.8-flash",
      "gemini-3.6-flash",
      "gemini-3.1-flash-lite",
    ].filter((m, idx, arr) => arr.indexOf(m) === idx),
  };
}
