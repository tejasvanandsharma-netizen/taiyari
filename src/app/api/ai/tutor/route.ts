import { NextResponse } from "next/server";
import { getServerAiConfig } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildTutorSystemPrompt } from "@/lib/ai/prompts";
import {
  checkPerMinuteThrottle,
  isQuotaError,
  streamGeminiResponse,
} from "@/lib/ai/client";
import { tutorRequestSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Setup incomplete: Supabase environment variables are missing." },
      { status: 503 },
    );
  }

  // Strict server-side user verification for mutative / quota-consuming API routes
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to use the AI tutor." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = tutorRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  const { message, lang, intent, threadId, questionContext } = parsed.data;
  const aiConfig = getServerAiConfig();

  // Check cache first for question explanation/hint requests (saves free-tier quota!)
  const cacheKey =
    questionContext?.id && (intent === "explain" || intent === "hint")
      ? `${questionContext.id}:${intent}`
      : null;

  const adminClient = createAdminClient();
  if (cacheKey && adminClient) {
    const { data: cached } = await adminClient
      .from("ai_cache")
      .select("answer_md")
      .eq("key", cacheKey)
      .eq("lang", lang)
      .maybeSingle();

    if (cached?.answer_md) {
      return new Response(cached.answer_md, {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "X-AI-Cached": "1",
        },
      });
    }
  }

  if (!aiConfig.apiKey) {
    return NextResponse.json(
      {
        error:
          "AI tutor is not configured yet (missing GEMINI_API_KEY). Check the stored explanation below the question instead.",
      },
      { status: 503 },
    );
  }

  // Per-minute throttle guard
  if (!checkPerMinuteThrottle(user.id)) {
    return NextResponse.json(
      {
        error:
          "You are sending messages too quickly. Please wait a minute before asking again.",
      },
      { status: 429 },
    );
  }

  // Atomic DB quota check (per-user daily + global daily)
  const { data: quotaData, error: quotaError } = await supabase.rpc("consume_ai_quota", {
    p_user_limit: aiConfig.userDailyLimit,
    p_global_limit: aiConfig.globalDailyLimit,
  });

  if (quotaError || !quotaData?.allowed) {
    const isGlobal = quotaData?.reason === "global_limit";
    return NextResponse.json(
      {
        error: isGlobal
          ? "Today's free AI quota for all students is temporarily exhausted. Please use the stored explanations and try again tomorrow."
          : "You have used all your AI questions for today. Please use the stored explanations and come back tomorrow.",
        remaining: 0,
      },
      { status: 429 },
    );
  }

  // Build prompt WITHOUT any personal data (no email, no name, no user id)
  const contextParts: string[] = [];
  if (questionContext) {
    contextParts.push(`Question: ${questionContext.body}`);
    if (questionContext.options && questionContext.options.length > 0) {
      contextParts.push(`Options:\n${questionContext.options.join("\n")}`);
    }
    if (questionContext.studentAnswer) {
      contextParts.push(`Student's answer: ${questionContext.studentAnswer}`);
    }
    if (questionContext.storedExplanation) {
      contextParts.push(`Reference explanation: ${questionContext.storedExplanation}`);
    }
  }
  contextParts.push(`Student request: ${message}`);

  const systemInstruction = buildTutorSystemPrompt(lang, intent);
  const userContent = contextParts.join("\n\n");

  try {
    const { stream } = await streamGeminiResponse({
      systemInstruction,
      userContent,
    });

    const encoder = new TextEncoder();
    let fullText = "";

    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            fullText += chunk;
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();

          // Persist cache and optional thread messages after stream completes
          if (cacheKey && adminClient && fullText.trim().length > 20) {
            await adminClient.from("ai_cache").upsert({
              key: cacheKey,
              lang,
              answer_md: fullText,
            });
          }

          if (threadId && fullText.trim().length > 0) {
            await supabase.from("ai_messages").insert([
              { thread_id: threadId, user_id: user.id, role: "user", content_md: message },
              { thread_id: threadId, user_id: user.id, role: "assistant", content_md: fullText },
            ]);
          }
        } catch (err) {
          const msg = isQuotaError(err)
            ? "\n\n[AI rate limit reached. Please use the stored explanation and try again shortly.]"
            : "\n\n[Response interrupted. Please try again.]";
          controller.enqueue(encoder.encode(msg));
          controller.close();
        }
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-AI-Remaining": String(quotaData.remaining ?? 0),
        "X-AI-Cached": "0",
      },
    });
  } catch (err) {
    if (isQuotaError(err)) {
      return NextResponse.json(
        {
          error:
            "The free AI tier rate limit was reached right now. Please refer to the stored explanation and try again in a minute.",
        },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: "Unable to reach the AI tutor right now. Please try again later." },
      { status: 502 },
    );
  }
}
