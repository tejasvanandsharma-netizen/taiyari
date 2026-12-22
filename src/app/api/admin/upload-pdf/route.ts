import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB safety cap inside 1 GB Supabase Storage free tier

/**
 * Issues a short-lived signed upload URL so PDFs upload directly from the
 * admin browser to Supabase Storage — bypassing Next.js proxy & Vercel's
 * 4.5 MB serverless body size limit.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Setup incomplete." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY is missing." }, { status: 503 });
  }

  let body: { filename?: string; sizeBytes?: number; contentType?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request JSON." }, { status: 400 });
  }

  const filename = String(body.filename ?? "").trim();
  const sizeBytes = Number(body.sizeBytes ?? 0);
  if (!filename || !filename.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "Only PDF files are allowed." }, { status: 400 });
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_PDF_BYTES) {
    return NextResponse.json(
      { error: "PDF size must be between 1 byte and 25 MB (free tier safety)." },
      { status: 400 },
    );
  }

  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const path = `pdfs/${Date.now()}-${safeName}`;

  const { data: signed, error: signErr } = await admin.storage
    .from("materials")
    .createSignedUploadUrl(path);

  if (signErr || !signed) {
    return NextResponse.json(
      { error: signErr?.message ?? "Could not prepare upload URL." },
      { status: 500 },
    );
  }

  const { data: publicData } = admin.storage.from("materials").getPublicUrl(path);
  return NextResponse.json({
    path,
    token: signed.token,
    signedUrl: signed.signedUrl,
    publicUrl: publicData.publicUrl,
  });
}
