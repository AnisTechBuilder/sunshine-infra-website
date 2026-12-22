# SUNSHINE INFRA – Saad Nadaf Architects

Corporate portfolio website for **SUNSHINE INFRA – Saad Nadaf Architects**, an architecture, interior design, and civil construction studio built with **Next.js (App Router, TypeScript)** and **Tailwind CSS**.

## Public Pages
- **Home** (`/`) with hero walkthrough showcase, studio introduction, expertise overview, selected work, process stages, leadership preview, and inquiry section (`#inquiry`)
- **About Us** (`/about`)
- **Services** (`/services`) and discipline pages (`/services/residential`, `/services/commercial`, `/services/interior-design`, `/services/civil-construction`, plus redirects from `/residential`, `/commercial`, `/interior-design`, `/civil-construction`)
- **Portfolio** (`/projects`) filterable by `All`, `Residential`, `Commercial`, `Interior`, and `Civil`, plus project detail pages (`/projects/[slug]`)
- **Our Team** (`/team`) displaying the studio leadership and design engineering team
- **Contact Us** (`/contact`) with studio contact details, directions link, and enquiry form
- **Legal & Trust Pages** (`/privacy-policy`, `/terms`, `/cookies`, `/accessibility`, `/robots.txt`, `/sitemap.xml`)

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server & Checks
```bash
npm run dev        # Start local dev server on http://localhost:3000
npm run typecheck  # TypeScript check
npm run lint       # ESLint check
npm run build      # Production build
```

---

## Where to Edit Content
- Studio copy, navigation links, office contact details, service descriptions, and portfolio project records: `content/site-content.ts`
- Team member cards: `src/data/team.js` (portraits live in `public/team/`)
- Architectural photography and brand logo assets: `public/images/` and `public/brand/`
