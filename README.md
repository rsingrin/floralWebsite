# Floral Studio website

Starter site for a florist: public pages, a booking-request form, and an admin dashboard for managing requests and gallery photos.

| Layer | Tool | Used for |
| --- | --- | --- |
| Frontend | React + Vite + TypeScript, React Router | Pages, components, forms, admin dashboard |
| Hosting / API | Vercel Hobby | Static site + serverless functions in `api/` |
| Backend | Supabase Free | Postgres, admin auth, image storage |
| Email | Resend Free | Booking notifications + consultation confirmations |

## Project layout

```
api/                         Vercel serverless functions (each file = one route)
  booking-request.ts         POST /api/booking-request  — public form → DB + 2 emails
  admin/confirm-consultation.ts  POST — admin-only; schedules + emails customer
  _lib/                      Shared server helpers (underscore = not a route)
shared/booking.ts            Types + validation used by BOTH frontend and API
src/
  router.tsx                 All routes
  auth/                      Supabase session context + admin route guard
  components/                Layouts, form fields, status badge
  pages/                     Public pages
  pages/admin/               Login, bookings dashboard, gallery manager
  lib/                       Supabase client + API fetch helpers
supabase/migrations/         SQL schema, RLS policies, storage bucket
legacy/                      Old iVolunteer project, kept for reference — delete when done
```

## How data flows

- **Booking form**: the browser POSTs to `/api/booking-request`. The function validates the data, inserts it using the Supabase *service role* key, and sends emails through Resend. Anonymous users have no direct write access to the table.
- **Admin dashboard**: the browser talks to Supabase directly with the *anon* key and the signed-in admin's session. Row Level Security only lets users listed in `admin_users` read and update bookings and manage the gallery.
- **Consultation confirmation**: the admin picks a time, and the browser calls `/api/admin/confirm-consultation` with the admin's JWT. The function verifies the token, updates the row, and emails the customer.

## Setup

### 1. Install

```bash
npm install
cp .env.example .env.local
```

### 2. Supabase

1. Create a project at supabase.com.
2. In the **SQL Editor**, run `supabase/migrations/20261110000000_init.sql`.
3. Under **Authentication → Sign In / Providers**, turn off **Allow new users to sign up**. Only you should have an account.
4. Under **Authentication → Users → Add user**, create your admin login, then copy its UUID and run:
   ```sql
   insert into public.admin_users (user_id) values ('<your-user-uuid>');
   ```
5. Copy the Project URL, the `anon` key, and the `service_role` key (Project Settings → API) into `.env.local`.

> Free projects pause after about a week of inactivity. Restore them from the dashboard. Steady site traffic or a scheduled ping keeps them awake.

### 3. Resend

1. Create an API key and put it in `RESEND_API_KEY`.
2. Verify your sending domain, then set `EMAIL_FROM`. To test before verifying, use `Floral Studio <onboarding@resend.dev>`, which can only send to your own Resend account email.
3. Set `OWNER_EMAIL` to the inbox that should receive new requests.

> Free tier: 100 emails/day and 3,000/month. Each booking request sends 2 emails.

### 4. Run locally

```bash
npm run dev        # frontend only, http://localhost:5173 (no /api routes)
npm run dev:full   # frontend + /api functions via the Vercel CLI (npm i -g vercel; vercel link)
```

Other scripts: `npm run build`, `npm run typecheck`, `npm run lint`.

### 5. Deploy to Vercel

1. Push the repo to GitHub, then go to **vercel.com → Add New Project → Import**. The Vite framework preset is detected.
2. Add every variable from `.env.example` under **Settings → Environment Variables** for Production and Preview.
3. Every push to `main` deploys to production, and every other branch or PR gets a preview URL.

`vercel.json` rewrites non-`/api` paths to `index.html` so client-side routes like `/admin` work on refresh.

## Next steps / ideas

- Replace the placeholder copy in `Home.tsx` and `Services.tsx`, and the "Floral Studio" name throughout.
- Add rate limiting to `/api/booking-request` (for example a per-IP count in a Supabase table) if spam gets past the honeypot.
- Generate typed Supabase clients with `supabase gen types typescript`.
- Resize images on upload to stay under the 1 GB storage limit.
