# SUNSHINE INFRA – Saad Nadaf Architects

Phase 1 public corporate website and server-side enquiry capture built with **Next.js (App Router, TypeScript)**, **Tailwind CSS**, and **Supabase** (`PostgreSQL` + RLS migrations).

## What Is Included in Phase 1
- **Public Editorial Website** matching the warm ivory (`#F4F0E8`), sand beige (`#DED2C0` / `#E7DECE`), matte black (`#242321`), and champagne gold (`#B99A64` / `#A88650`) design system:
  - Home (`/`) with the 9-section editorial order from the blueprint and Google Stitch design
  - About Us (`/about`)
  - Services overview (`/services`) and discipline pages (`/services/residential`, `/services/commercial`, `/services/interior-design`, `/services/civil-construction`, plus redirects from `/residential`, `/commercial`, `/interior-design`, `/civil-construction`)
  - Filterable Portfolio (`/projects`) with `All`, `Residential`, `Commercial`, `Interior`, and `Civil` filters and `Completed`, `Ongoing`, and `Concept` status tags
  - Project Detail template (`/projects/[slug]`)
  - Our Team (`/team`)
  - Contact Us (`/contact`) with office details, WhatsApp placeholder button, and enquiry form
  - Portal Login placeholder notice (`/portal` — authentication & portal modules are scheduled for Phase 2+)
- **Enquiry Capture API (`POST /api/enquiries`)**:
  - Shared client & server `zod` validation and text sanitization (`src/lib/enquiry-schema.ts`)
  - Honeypot (`website`) + per-IP sliding-window rate limiting (`src/lib/rate-limit.ts`)
  - Server-only Supabase admin client (`src/lib/supabase-server.ts`)
  - Saves enquiry FIRST to `public.enquiries`, then inserts 3 `Pending` rows (`dashboard`, `email`, `whatsapp`) into `public.enquiry_notifications`
- **Supabase SQL Migration**:
  - `supabase/migrations/20261217000001_phase1_enquiries_and_profiles.sql`

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your real values (never commit `.env.local`):

```bash
cp .env.example .env.local
```

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public / Server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (Phase 2+) | Supabase anon key (reserved for Phase 2 portal login) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Used in `/api/enquiries` to insert enquiries & pending notification rows |
| `RESEND_API_KEY` | **Server-only** (Phase 4) | Transactional email provider key |
| `EMAIL_FROM` | **Server-only** (Phase 4) | Verified sender email address |
| `ADMIN_NOTIFICATION_EMAIL` | **Server-only** (Phase 4) | Recipient inbox for enquiry alerts |
| `WHATSAPP_ACCESS_TOKEN` | **Server-only** (Phase 4) | Meta WhatsApp Business Cloud API token |
| `WHATSAPP_PHONE_NUMBER_ID` | **Server-only** (Phase 4) | WhatsApp Business phone number ID |
| `WHATSAPP_ADMIN_RECIPIENT` | **Server-only** (Phase 4) | Recipient WhatsApp number |
| `WHATSAPP_TEMPLATE_NAME` | **Server-only** (Phase 4) | Approved Meta template name |
| `NEXT_PUBLIC_SITE_URL` | Public | Base site URL (e.g. `http://localhost:3000`) |

> Note: If Supabase variables are left unset or as placeholders, the enquiry form still validates input and returns a clear `503` message indicating database storage is not yet configured.

### 3. Apply Supabase Migration
Run `supabase/migrations/20261217000001_phase1_enquiries_and_profiles.sql` in the Supabase SQL Editor (or via `supabase db push`).
Review the **retention and deletion policy comment** in the migration file with the studio owner before collecting live customer data.

### 4. Run Development Server & Checks
```bash
npm run dev        # Start local dev server on http://localhost:3000
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm run build      # Production build
```

---

## Where to Edit Placeholder Content
All studio copy, navigation links, office contact details, team profiles, service descriptions, and portfolio project records live in one file:

- `content/site-content.ts`

Generated placeholder architectural images are stored in `public/images/`:
- `public/images/hero-villa.jpg`
- `public/images/project-courtyard-villa.jpg`
- `public/images/project-atelier-interiors.jpg`
- `public/images/project-atrium-pavilion.jpg`
- `public/images/project-limestone-terrace.jpg`
