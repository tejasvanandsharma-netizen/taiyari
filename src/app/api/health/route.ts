import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getPublicSupabaseKey, getPublicSupabaseUrl, getSetupStatus } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const setup = getSetupStatus();
  if (!setup.configured) {
    return NextResponse.json(
      { ok: false, status: "setup_incomplete", missing: setup.missingRequired },
      { status: 503 },
    );
  }

  const url = getPublicSupabaseUrl()!;
  const key = getPublicSupabaseKey()!;
  const supabase = createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // One cheap query keeps the Supabase Free project from pausing (7-day inactivity rule)
  const { error } = await supabase.from("exams").select("id").limit(1);

  if (error) {
    return NextResponse.json(
      { ok: false, status: "db_error", message: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
}
