# SUNSHINE INFRA – Saad Nadaf Architects

Corporate website and authenticated studio management portal built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, and **Supabase** (`PostgreSQL`, `Auth` + TOTP MFA, private `Storage`, and Row Level Security).

## Features by Phase

### Public Website & Enquiry Capture
- **Pages**: Home (`/`, with hero walkthrough video & `#inquiry` section), About (`/about`), Services (`/services`, `/services/residential`, `/services/commercial`, `/services/interior-design`, `/services/civil-construction`), Portfolio (`/projects`, `/projects/[slug]` with category/status filters & ongoing progress bars), Our Team (`/team`), Contact (`/contact`), and Legal/Trust (`/privacy-policy`, `/terms`, `/cookies`, `/accessibility`).
- **Enquiry Backend (`POST /api/enquiries`)**: Shared client & server `zod` validation (`+91` phone format), hidden honeypot, per-IP rate limiting, save-first to `public.enquiries`, and `Pending` rows in `public.enquiry_notifications`.

### Phase A – Portal Auth, Dashboard & Project Management
- **Protected Routes (`/portal`, `/portal/login`, `/portal/reset-password`, `/portal/projects`)**:
  - Excluded from `/sitemap.xml`, blocked in `/robots.txt`, and marked `noindex, nofollow`.
  - Controlled in public header/footer via `ENABLE_PORTAL` (hidden by default unless `NEXT_PUBLIC_ENABLE_PORTAL=true`).
- **Authentication & Security**:
  - Supabase Auth email/password with 12+ character strong password policy and secure password reset.
  - TOTP MFA challenge/enrollment (required for `owner` role).
  - Login rate limiting and 15-minute lockout after 5 failed attempts.
  - 30-minute inactivity session timeout.
  - Audit logging (`login`, `logout`, `failed_login`, `mfa_enrolled`, `mfa_verified`, `session_timeout`, `project_*`) to `public.audit_log` with user ID, timestamp, and IP address.
- **Role-Based Access (`public.roles` & `public.profiles`)**:
  - Roles: `owner`, `office_manager`, `architect`, `civil_engineer`, `site_supervisor`, `accountant`, `client`.
  - Strict Row Level Security (RLS) on every table (`enquiries`, `enquiry_notifications`, `roles`, `profiles`, `audit_log`, `login_attempts`, `projects`, `project_images`, and `storage.objects`).
- **Project CRUD & Private Photo Storage (`/portal/projects`)**:
  - Create, edit, publish/unpublish, and delete projects (delete removes project photos from storage).
  - Progress slider `0–100` (status `completed` automatically sets progress to `100%`).
  - JPG/PNG/WebP uploads up to 10 MB compressed server-side to WebP via `sharp` into private bucket `project-photos`, served via signed URLs.

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your real values (never commit `.env.local`):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` *(server-only)*
- `NEXT_PUBLIC_SITE_URL`
- `RESEND_API_KEY`, `EMAIL_FROM`, `ENQUIRY_NOTIFICATION_EMAIL` *(server-only, Phase B)*
- `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ADMIN_RECIPIENT`, `WHATSAPP_TEMPLATE_NAME` *(server-only, Phase B)*
- `CRON_SECRET` *(server-only, Phase C)*
- `ENABLE_PORTAL` *(optional public link toggle)*

### 3. Apply Supabase Migrations
Run both SQL migrations in order in your Supabase SQL Editor:
1. `supabase/migrations/20261217000001_phase1_enquiries_and_profiles.sql`
2. `supabase/migrations/20261218000001_phase_a_auth_projects_storage.sql`

To create the first `owner` user:
1. Create the user in **Supabase Auth → Users**.
2. Insert a matching row in `public.profiles` (`user_id`, `display_name`, `email`, `role = 'owner'`, `active = true`).
3. Sign in at `/portal/login` and complete TOTP MFA enrollment.

### 4. Run Local Verification
```bash
npm run typecheck
npm run lint
npm run build
npm run dev
```

---

## Content Editing
All studio copy, contact details, services, and fallback sample projects live in `content/site-content.ts`.
