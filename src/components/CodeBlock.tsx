"use client";

import { useState } from "react";
import { Highlight, themes } from "prism-react-renderer";
import { Check, Copy } from "lucide-react";

const LANG_MAP: Record<string, string> = {
  py: "python",
  python: "python",
  js: "javascript",
  javascript: "javascript",
  ts: "typescript",
  typescript: "typescript",
  c: "c",
  cpp: "cpp",
  "c++": "cpp",
  java: "java",
  sql: "sql",
  html: "markup",
  css: "css",
};

export function CodeBlock({
  code,
  language = "text",
}: {
  code: string;
  language?: string | null;
}) {
  const [copied, setCopied] = useState(false);
  const normalizedLang = LANG_MAP[(language ?? "text").toLowerCase()] ?? "clike";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable on insecure contexts
    }
  };

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-950 my-3">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-xs text-slate-300">
        <span className="uppercase tracking-wider font-mono text-[11px]">
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-slate-800 text-slate-200 transition-colors"
          aria-label="Copy code"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <Highlight theme={themes.nightOwl} code={code.trimEnd()} language={normalizedLang}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className={`${className} p-4 overflow-x-auto text-sm leading-relaxed font-mono`}
            style={{ ...style, margin: 0, background: "transparent" }}
          >
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
