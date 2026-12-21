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
- Security invariants enforced in SQL + server code:
  - `question_answers` has zero student SELECT access; evaluated only in security-definer RPCs.
  - `profiles.role` cannot be modified by non-admins (DB trigger).
  - `src/proxy.ts` uses `getClaims()`; mutative API routes and admin checks use `getUser()`.
  - `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are strictly server-only.
- Minimal honest seed data (`Sample (original)`, `CC0-1.0`); zero fabricated news, vacancies, notifications, or fake PYQs.

## What Is Next (Human-Only Setup — see `SETUP.md`)
1. Create a free Supabase project, paste env vars into `.env.local`, run `supabase/schema.sql` then `supabase/seed.sql`.
2. Configure Email auth + Custom SMTP (Gmail App Password or Brevo) + OTP templates from `supabase/email-templates/`.
3. Sign up once and promote yourself to admin using the SQL snippet in `SETUP.md`.
4. Add a free `GEMINI_API_KEY` from Google AI Studio and deploy to Vercel Hobby with `SITE_URL` GitHub Actions secret for the keep-alive cron.

## Known Notes / Deferred for v2
- Interactive code editor / execution (`code_practice`) is reserved as a schema enum + UI notice only (non-goal for v1).
- Hindi typing is out of scope for v1 (English WPM/accuracy only).
- Cloudflare Turnstile bot protection can be added later on signup/forgot-password if needed.
- Live browser E2E testing against real Supabase/Gemini credentials requires the owner's keys from `SETUP.md`; core logic is covered by Vitest.
