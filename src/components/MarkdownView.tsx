"use client";

import dynamic from "next/dynamic";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import { CodeBlock } from "./CodeBlock";

// Allow KaTeX-generated safe elements/classes while blocking raw HTML/scripts
const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames ?? []),
    "math",
    "semantics",
    "mrow",
    "mi",
    "mo",
    "mn",
    "ms",
    "mtext",
    "msup",
    "msub",
    "msubsup",
    "mfrac",
    "msqrt",
    "mroot",
    "mover",
    "munder",
    "munderover",
    "mtable",
    "mtr",
    "mtd",
    "mspace",
    "annotation",
    "span",
    "div",
  ],
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "className", "style", "aria-hidden"],
    annotation: ["encoding"],
  },
};

function MarkdownInner({ content, className = "" }: { content: string; className?: string }) {
  if (!content) return null;
  return (
    <div className={`study-prose ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, [rehypeSanitize, sanitizeSchema]]}
        components={{
          code({ className: codeClass, children }) {
            const match = /language-(\w+)/.exec(codeClass || "");
            const text = String(children).replace(/\n$/, "");
            if (match || text.includes("\n")) {
              return <CodeBlock code={text} language={match?.[1] ?? "text"} />;
            }
            return <code className={codeClass}>{children}</code>;
          },
          a({ href, children }) {
            const safeHref =
              href && /^(https?:|mailto:|\/)/i.test(href) ? href : "#";
            const isExternal = /^https?:/i.test(safeHref);
            return (
              <a
                href={safeHref}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export const MarkdownView = dynamic(() => Promise.resolve(MarkdownInner), {
  ssr: true,
});
