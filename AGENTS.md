# AGENTS.md — Quick Guide for Coding Agents

Read `PROJECT_SPEC.md` and `PROGRESS.md` before starting any work.

## Stack & Zero-Cost Rule
- **Everything must cost ₹0.** Use only free tiers and MIT/Apache/BSD libraries. Never add paid APIs, SMS OTP, or paid licences.
- **App:** Next.js 16 (App Router, `src/proxy.ts`), React 19, TypeScript strict, Tailwind CSS v4.
- **Backend/DB/Auth:** Supabase Free (`@supabase/ssr`, Postgres RLS, security-definer RPCs). Keep DB text-only (no blobs).
- **AI:** Gemini API free tier (`@google/genai`), server-side only (`GEMINI_API_KEY`). Model via `GEMINI_MODEL` env.
- **Hosting:** Vercel Hobby (non-commercial personal use). Keep bundles small; lazy-load charts, markdown, KaTeX.
- **Validation/Tests:** `zod`, `vitest`. Icons: `lucide-react`. Charts: `recharts`.

## Commands
- `npm run dev` — local dev server
- `npm run lint` — ESLint
- `npx tsc --noEmit` — TypeScript strict check
- `npm run test` — Vitest unit tests
- `npm run build` — production build

## Conventions
- Never hard-code the app name; use `NEXT_PUBLIC_APP_NAME` via `src/lib/config.ts`.
- Accept either `NEXT_PUBLIC_SUPABASE_ANON_KEY` or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- If env vars are missing, render the friendly "Setup incomplete" screen — never crash.
- Bilingual everywhere (`en` / `hi`). Translatable DB fields are jsonb `{ "en": "...", "hi": "..." }`; use `tr(field, lang)`.
- **Security:** `question_answers` is never readable by students. Scoring happens strictly server-side via RPCs. Use `getClaims()` in `src/proxy.ts` and `getUser()` in mutative actions, API routes, and admin checks. Users can never change their own `role`.
- **Honesty:** Every content item requires `source` and `licence`. Never fabricate news, vacancies, notifications, or "actual past papers".
- **Secrets:** `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` are strictly server-only (`src/lib/supabase/admin.ts`, `src/lib/ai/`).
- **Markdown:** Render with `react-markdown` + `remark-gfm` + `remark-math` + `rehype-katex` + `rehype-sanitize` (no `rehype-raw`).

## Design Rules
- Calm, serious, study-focused light UI (`#F8F9FA` canvas, `#FFFFFF` cards, `#1E293B` text, `#1D4ED8` primary accent).
- Mobile-first: desktop left sidebar + mobile bottom tab bar (Home, Practice, Tests, Tutor, More).
- `Inter` + `Noto Sans Devanagari` fonts; `tabular-nums` for timers and scores; generous whitespace; no ads or dark patterns.
- Commit after every phase and update `PROGRESS.md` + `DECISIONS.md`. Always leave the repo building cleanly.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
