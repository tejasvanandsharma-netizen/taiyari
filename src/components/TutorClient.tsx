"use client";

import { useState } from "react";
import { Send, Sparkles, Trash2, Lightbulb } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { MarkdownView } from "./MarkdownView";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function TutorClient({
  lang,
  initialRemaining,
  dailyLimit,
  initialQuestionId,
  initialQuestionBody,
  initialMessages,
  threadId,
}: {
  lang: Lang;
  initialRemaining: number;
  dailyLimit: number;
  initialQuestionId?: string;
  initialQuestionBody?: string;
  initialMessages: Message[];
  threadId: string | null;
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState(
    initialQuestionBody ? `Help me understand: ${initialQuestionBody}` : "",
  );
  const [remaining, setRemaining] = useState(initialRemaining);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(threadId);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cachedNotice, setCachedNotice] = useState(false);

  const ensureThread = async (firstMessage: string): Promise<string | null> => {
    if (activeThreadId) return activeThreadId;
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;
      const { data } = await supabase
        .from("ai_threads")
        .insert({
          user_id: user.id,
          title: firstMessage.slice(0, 60),
          question_id: initialQuestionId || null,
        })
        .select("id")
        .single();
      if (data?.id) {
        setActiveThreadId(data.id);
        return data.id;
      }
    } catch {
      // Optional history
    }
    return null;
  };

  const sendMessage = async (intent: "general" | "explain" | "hint") => {
    const text = input.trim();
    if (!text || streaming) return;
    setError(null);
    setCachedNotice(false);
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }, { role: "assistant", content: "" }]);
    setStreaming(true);

    try {
      const tid = await ensureThread(text);
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          lang,
          intent,
          threadId: tid,
          questionContext: initialQuestionBody
            ? {
                id: initialQuestionId,
                body: initialQuestionBody,
              }
            : undefined,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({ error: "Unable to reach tutor." }));
        setError(errJson.error ?? "Unable to reach tutor.");
        setMessages((prev) => prev.slice(0, -1));
        if (typeof errJson.remaining === "number") setRemaining(errJson.remaining);
        setStreaming(false);
        return;
      }

      const cached = res.headers.get("X-AI-Cached") === "1";
      if (cached) setCachedNotice(true);
      const remHeader = res.headers.get("X-AI-Remaining");
      if (remHeader !== null) setRemaining(Number(remHeader));

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) {
        setStreaming(false);
        return;
      }

      let acc = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const copy = prev.slice();
          copy[copy.length - 1] = { role: "assistant", content: acc };
          return copy;
        });
      }
    } catch {
      setError("Network error while contacting AI tutor. Please try again.");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setStreaming(false);
    }
  };

  const handleClearHistory = async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.from("ai_threads").delete().eq("user_id", user.id);
      setActiveThreadId(null);
      setMessages([]);
    } catch {
      setError("Could not clear chat history.");
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-3 text-xs">
        <div className="flex items-center gap-2 text-slate-700">
          <Sparkles className="w-4 h-4 text-[#1d4ed8]" />
          <span className="font-medium tabular-nums">
            {remaining} / {dailyLimit} AI questions left today
          </span>
          {cachedNotice && (
            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              Cached (0 quota used)
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleClearHistory}
          className="inline-flex items-center gap-1 text-slate-500 hover:text-red-700"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete my chats
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 min-h-[320px] max-h-[55vh] overflow-y-auto space-y-4">
        {messages.length === 0 ? (
          <div className="text-sm text-slate-500 space-y-2 py-8 text-center">
            <p className="font-medium text-slate-700">
              Ask any study doubt in Hindi or English.
            </p>
            <p className="text-xs">
              Try: &ldquo;Explain ratio shortcut with an example&rdquo; or &ldquo;Give me a hint on binary search complexity&rdquo;.
            </p>
          </div>
        ) : (
          messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-xl p-3.5 text-sm ${
                m.role === "user"
                  ? "bg-[#eff6ff] border border-blue-100 ml-8 text-slate-900"
                  : "bg-slate-50 border border-slate-200 mr-4"
              }`}
            >
              <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                {m.role === "user" ? "You" : "Tutor"}
              </div>
              {m.role === "assistant" ? (
                <MarkdownView content={m.content || (streaming && i === messages.length - 1 ? "..." : "")} />
              ) : (
                <p className="whitespace-pre-wrap">{m.content}</p>
              )}
            </div>
          ))
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2">
        <textarea
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            lang === "hi"
              ? "अपना प्रश्न यहाँ लिखें (व्यक्तिगत जानकारी न लिखें)..."
              : "Type your study question (do not include personal info)..."
          }
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-500">
            {t("common", "aiDisclaimer", lang)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={streaming || !input.trim()}
              onClick={() => sendMessage("hint")}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Lightbulb className="w-3.5 h-3.5" /> Hint first
            </button>
            <button
              type="button"
              disabled={streaming || !input.trim()}
              onClick={() => sendMessage(initialQuestionId ? "explain" : "general")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1d4ed8] text-white text-xs font-medium hover:bg-[#1e40af] disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {streaming ? "Thinking..." : "Ask Tutor"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
