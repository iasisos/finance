# MyFinance 2.0

A responsive personal finance dashboard with Supabase authentication, individual cloud profiles, editable finance data, theme switching, page navigation, PWA installation and web-push notification scaffolding.

## 1. Supabase setup
1. Create a project at https://supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql`.
3. In **Authentication → Providers → Email**, enable Email.
4. In **Authentication → URL Configuration**, add your Vercel deployment URL to Site URL and Redirect URLs.
5. Copy the Project URL and publishable/anon key.

## 2. Environment variables
Copy `.env.example` to `.env.local` for local development. Set the same variables in Vercel → Project → Settings → Environment Variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only; never add the `VITE_` prefix)
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `VAPID_SUBJECT`
- `CRON_SECRET`

Generate VAPID keys with `npx web-push generate-vapid-keys`. Keep the private key and service-role key secret. Set the public key in the app's `VITE_VAPID_PUBLIC_KEY` environment variable too.

## 3. Build and deploy
Run `npm install`, then `npm run build`. Push the project to GitHub and import it into Vercel. Framework: Vite; build: `npm run build`; output: `dist`.

## 4. Push notifications
The app registers `public/sw.js`. Users must sign in, grant browser notification permission, and enable notifications in Settings. `/api/subscribe` saves their subscription. `vercel.json` schedules `/api/cron` daily at 09:00 UTC; adjust the schedule for your desired local time. Vercel Cron availability depends on your Vercel plan. The scheduled endpoint checks current-month spending against the flexible budget and sends daily reminders / 80% / 100% budget alerts. It currently sends one daily check-in notification per opted-in user; it does not send an instant alert at the exact moment an expense is entered.

## Notes
- Supabase Auth protects the finance dashboard; there is no shared hard-coded website password.
- Finance data is isolated by Supabase user ID and protected by row-level security.
- The app can run in local-only preview mode without Supabase variables, but sign-in/cloud sync/push subscriptions require Supabase configuration.
- This is a budgeting aid, not a bank integration or financial advice service.