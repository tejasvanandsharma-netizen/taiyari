# Progress Log (`PROGRESS.md`)

## Checklist
- [x] Phase 0 — Project scaffold (Next.js 16, TS strict, Tailwind v4), `AGENTS.md`, `DECISIONS.md`, `SETUP.md`, `.env.example`, `.github/workflows/keep-alive.yml`, git repo initialized
- [x] Phase 1 — Supabase `schema.sql` (all tables, RLS, role-escalation trigger, security-definer RPCs), minimal honest `seed.sql`, 6-digit OTP email templates
- [x] Phase 2 — Core libs (`config`, `types`, `i18n`, `utils`, `validators`), Supabase clients (`client`, `server`, `admin`), Next.js 16 `src/proxy.ts`, Gemini `@google/genai` client + single prompt file
- [x] Phase 3 — UI components (`SetupBanner`, `CodeBlock`, `MarkdownView`, `OtpInput`, `ReportErrorButton`, `AppShell`), public pages (`/`, `/setup`, `/terms`, `/privacy`, `/content-policy`), auth pages (`/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback`), `/onboarding`
- [x] Phase 4 — Student hubs (`/dashboard`, `/govt`, `/private`), `/practice` (MCQ + fill-blank + code output + revision due), `/tests` + `/pyq` + CBT engine (`/tests/attempt/[id]`) + results (`/tests/result/[id]`), `/library` + reader (`/library/[id]`)
- [x] Phase 5 — AI Tutor (`/tutor` + `POST /api/ai/tutor`), `/analytics` (lazy Recharts), `/revision` (Leitner), `/bookmarks`, `/planner`, `/current-affairs`, `/jobs`, `/writing`, `/typing`, `/settings`
- [x] Phase 6 — Admin console (`/admin`, `/admin/questions`, `/admin/tests`, `/admin/materials`, `/admin/current-affairs`, `/admin/jobs`, `/admin/import`, `/admin/ai-draft` + `POST /api/admin/ai-draft`, `/admin/reports`, `/admin/users`)
- [x] Phase 7 — Vitest unit tests, lint, typecheck, production build verification

## What Is Done
- Full end-to-end free-tier architecture built cleanly with zero paid services or licences.
- Missing environment variables safely show the friendly `/setup` screen (no crashes).
- **Live Supabase & Gemini connected and verified (2026-12-22):**
  - `.env.local` configured (gitignored) with Supabase URL (base URL, no `/rest/v1/`), publishable/anon key, service-role secret key, and `GEMINI_API_KEY` (`gemini-3.5-flash-lite => OK`).
  - `schema.sql`, `seed.sql`, and `grants-fix.sql` executed on live Supabase project.
  - `/api/health` returns `200 OK` (`{"ok":true,"status":"healthy"}`).
  - RLS & security verified live: anon blocked (`401`) from sensitive tables, student sees `0` rows on `question_answers`, role escalation to `admin` blocked by DB trigger.
  - Full live browser QA pass completed (0 console errors): **10/10 student flows** (including CBT mock test scoring & live Gemini AI tutor streaming) + **10/10 admin console pages**.
  - Fixed during live QA (`e3a911b`, `4640f67`): SetupBanner inline code wrap, `/forgot-password` label, `get_ai_quota` / `consume_ai_quota` NULL handling (`supabase/quota-fix.sql`), mobile bottom nav hidden on desktop (`1280px`), streak singularization (`1 day`).
  - Temporary QA accounts deleted cleanly; `vitest` (13/13), `eslint` (0 errors), `tsc --noEmit` (0 errors), and `next build` all pass.
- Security invariants enforced in SQL + server code:
  - `question_answers` has zero student SELECT access; evaluated only in security-definer RPCs.
  - `profiles.role` cannot be modified by non-admins (DB trigger).
  - `src/proxy.ts` uses `getClaims()`; mutative API routes and admin checks use `getUser()`.
  - `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are strictly server-only.
- Minimal honest seed data (`Sample (original)`, `CC0-1.0`); zero fabricated news, vacancies, notifications, or fake PYQs.

## What Is Next (Resume Here Tomorrow)
1. Run `supabase/quota-fix.sql` in Supabase SQL Editor (10 seconds — fixes DB-side `get_ai_quota` when no row exists for today).
2. Start dev server (`npm run dev`), sign up with your real email at `http://localhost:3000/signup` to test your Custom SMTP + 6-digit OTP email live.
3. Promote your account to admin using the SQL snippet in `SETUP.md`.
4. Rotate Supabase secret key & Gemini API key before public launch (since they were shared in chat).
5. Push repo to GitHub, deploy to Vercel Hobby (free) with env vars, and add GitHub Actions secret `SITE_URL` for the 3-day keep-alive cron.

## Known Notes / Deferred for v2
- Interactive code editor / execution (`code_practice`) is reserved as a schema enum + UI notice only (non-goal for v1).
- Hindi typing is out of scope for v1 (English WPM/accuracy only).
- Cloudflare Turnstile bot protection can be added later on signup/forgot-password if needed.
- Live browser E2E testing against real Supabase/Gemini credentials requires the owner's keys from `SETUP.md`; core logic is covered by Vitest.
