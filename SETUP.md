# Setup Guide (`SETUP.md`)

A beginner-friendly, click-by-click guide to running this free exam-prep app on **₹0** infrastructure.

> **Note:** Replace `Taiyari` with whatever name you choose in `NEXT_PUBLIC_APP_NAME`.

---

## 1. Create a Free Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign up (Free plan).
2. Click **New project**. Choose a name (e.g., `taiyari`), a strong database password, and the nearest region (e.g., **South Asia (Mumbai)** for Indian students).
3. Wait ~2 minutes for provisioning.
4. Go to **Project Settings → API** (or **Data API / API Keys** in newer dashboards) and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / publishable key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role / secret key** → `SUPABASE_SERVICE_ROLE_KEY` *(keep this strictly secret!)*
5. Copy `.env.example` to `.env.local` in the project folder and paste these values.

---

## 2. Create the Database Tables, Security Rules & Sample Data

No CLI is needed.

1. In Supabase, open **SQL Editor → New query**.
2. Open [`supabase/schema.sql`](./supabase/schema.sql) from this repo, copy everything, paste it into the SQL Editor, and click **Run**.
3. Open a new query, copy everything from [`supabase/seed.sql`](./supabase/seed.sql), paste it, and click **Run**.
   - All seeded items are original sample items tagged `source = 'Sample (original)'` so you can easily find and replace them later.
   - No fabricated news, vacancies, notifications, or "actual past papers" are seeded.

---

## 3. Configure Authentication & Custom SMTP (Mandatory for Students)

Supabase's built-in email server sends only **2 emails/hour** and only to team members. Custom SMTP is required so students can receive 6-digit OTP codes for signup and password reset.

### 3a. Auth Settings
1. Go to **Authentication → Providers → Email**:
   - Enable **Email**
   - Turn **Confirm email** **ON**
2. Go to **Authentication → Sign In / Providers → Email** (or **Settings → Auth**):
   - Set **Email OTP length** to `6` *(newer Supabase projects default to 8 digits)*.
   - Set **Email OTP expiry** to `600` seconds (10 minutes) or less.
   - Set **Minimum password length** to `8`.
3. Go to **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:3000` (update to your Vercel URL after deploying)
   - **Redirect URLs:** add `http://localhost:3000/**` and `https://YOUR-DOMAIN/**`.

### 3b. Custom SMTP (Choose one free option)

**Option A — Gmail SMTP (quickest for small testing, up to ~500 emails/day)**
1. Turn on 2-Step Verification on your Gmail account.
2. Go to **Google Account → Security → App passwords** and generate one for `Mail`.
3. In Supabase → **Project Settings → Authentication → SMTP Settings**, enable **Custom SMTP**:
   - **Sender email:** your Gmail address
   - **Sender name:** `Taiyari` (your app name)
   - **Host:** `smtp.gmail.com`
   - **Port:** `465` (or `587`)
   - **Username:** your Gmail address
   - **Password:** the 16-character App Password (no spaces)

**Option B — Brevo Free Plan (better for real students)**
1. Create a free account at [https://www.brevo.com](https://www.brevo.com). (Check Brevo's current free daily email cap.)
2. Verify your sender email (and authenticate your domain with SPF/DKIM if you own one).
3. In Brevo → **SMTP & API → SMTP**, copy your SMTP login and key.
4. In Supabase → **SMTP Settings**:
   - **Host:** `smtp-relay.brevo.com`
   - **Port:** `587`
   - **Username:** your Brevo SMTP login
   - **Password:** your Brevo SMTP key

After enabling Custom SMTP, check **Authentication → Rate Limits** (default is 30 emails/hour — you can raise it later if needed).

### 3c. Paste the 6-Digit OTP Email Templates
Editing email templates requires Custom SMTP enabled.
1. Go to **Authentication → Email Templates**.
2. **Confirm signup:** paste the HTML from [`supabase/email-templates/confirm-signup.html`](./supabase/email-templates/confirm-signup.html). Make sure `{{ .Token }}` is present.
3. **Reset password:** paste the HTML from [`supabase/email-templates/reset-password.html`](./supabase/email-templates/reset-password.html). Make sure `{{ .Token }}` is present.

### 3d. Optional: Google Sign-In
1. Go to [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → Credentials → Create Credentials → OAuth client ID** (Web application).
2. Add **Authorized redirect URI:** `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback` (exact URL shown in Supabase → Auth → Providers → Google).
3. Copy Client ID and Client Secret into Supabase → **Authentication → Providers → Google** and enable it.
4. Set `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` in `.env.local` and Vercel.

---

## 4. Make Yourself an Admin

1. Run the app locally (`npm run dev`) or on Vercel, sign up with your own email, and verify the 6-digit OTP.
2. Go to Supabase → **SQL Editor** and run:
   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'YOUR_EMAIL');
   ```
3. Refresh the app — you will now see the **Admin** link in the navigation and can access `/admin`.
   - Students can never change their own `role` (enforced by a database trigger).

---

## 5. Create a Free Gemini API Key (AI Tutor & AI Drafting)

1. Go to [Google AI Studio](https://aistudio.google.com/) and click **Get API key → Create API key**.
2. Check your project's free-tier rate limits and available Flash model IDs at [https://aistudio.google.com/rate-limit](https://aistudio.google.com/rate-limit).
3. Set in `.env.local`:
   - `GEMINI_API_KEY=your_key`
   - `GEMINI_MODEL=gemini-3.5-flash-lite` (or another free-tier Flash model shown in AI Studio)
   - `AI_DAILY_LIMIT_PER_USER=15`
   - `AI_DAILY_LIMIT_GLOBAL=200`
4. The key is strictly server-side and never sent to browsers.

---

## 6. Deploy Free on Vercel & Keep Supabase Awake

1. Push this repository to GitHub (make sure `.env.local` is NOT committed — it is in `.gitignore`).
2. Go to [https://vercel.com](https://vercel.com) (Hobby plan — free for non-commercial personal projects) → **Add New → Project** → import your GitHub repo.
3. Add all environment variables from `.env.example` under **Project Settings → Environment Variables**.
   - Set `NEXT_PUBLIC_SITE_URL` to your deployed URL (e.g., `https://your-app.vercel.app`).
4. Click **Deploy**.
5. Update **Supabase → Authentication → URL Configuration** with your Vercel URL.
6. Prevent Supabase Free tier from pausing after 7 days of inactivity:
   - In your GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**.
   - Name: `SITE_URL`
   - Value: `https://your-app.vercel.app` (no trailing slash)
   - The workflow [`.github/workflows/keep-alive.yml`](./.github/workflows/keep-alive.yml) pings `/api/health` every 3 days.

---

## Troubleshooting

- **"Setup incomplete" screen appears:** one or more required env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) are missing or still placeholder values.
- **OTP emails not arriving:** check Custom SMTP credentials, spam folder, and Supabase → Logs → Auth logs.
- **AI tutor says quota reached:** free-tier daily cap was hit or `GEMINI_API_KEY` is missing; students still see stored explanations.
