# Guntur Mirchi — Brand Transformation & Full-Stack Platform

A full-stack Next.js (App Router, TypeScript strict) website, brand identity system, market price intelligence dashboard, business enquiry intake, and role-protected admin panel for **Guntur Mirchi** (`https://gunturmirchi.in/`).

## Design Direction
- **Global Spice Exchange** (obsidian charcoal, deep burgundy, burnished copper, hairline geometry) paired with **warm ivory (`#F5F0E7`) data & reading planes** for outdoor mobile legibility.
- Typography: **Instrument Serif** (editorial display & headings) + **DM Sans** (UI, body, tabular market figures).
- Brand mark: **Geometric Diamond-Pod SVG** — subtly referencing Guntur chilli heritage and commodity exchange precision.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in `MONGODB_URI`, `SESSION_SECRET`, and either `RESEND_API_KEY` or `SMTP_*`.
3. **Create the first admin user:**
   ```bash
   ADMIN_SEED_EMAIL=owner@example.com ADMIN_SEED_PASSWORD="StrongPassword123!" npm run seed:admin
   ```
4. **Optional — seed explicitly labelled demonstration data (never mixed into verified charts):**
   ```bash
   npm run seed:demo
   ```
5. **Run locally:**
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` — start Next.js development server
- `npm run build` — production build
- `npm run start` — run production build
- `npm run typecheck` — strict TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check
- `npm test` — Vitest unit & protected-API tests
- `npm run seed:admin` — create/update an admin account from env vars
- `npm run seed:demo` — upsert catalog + isolated `demonstration`-status test prices

## Documentation
- [CONTENT_NEEDED.md](./CONTENT_NEEDED.md) — every open `[TO CONFIRM: ...]` owner verification item
- [docs/BRAND_GUIDELINES.md](./docs/BRAND_GUIDELINES.md) — logo suite, palette & WCAG contrast table, typography, photography rules, sample applications
- [docs/DESIGN_RATIONALE.md](./docs/DESIGN_RATIONALE.md) — creative rationale & UX decisions
- [docs/API.md](./docs/API.md) — REST API endpoint reference
- [docs/SCHEMA.md](./docs/SCHEMA.md) — MongoDB / Mongoose collections & indexes
- [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) — Vercel & MongoDB Atlas deployment guide

## Brand Assets
- SVG logo suite: `public/brand/` (`logo-primary-light-on-dark.svg`, `logo-primary-dark-on-light.svg`, `logo-secondary-stacked.svg`, `symbol-color.svg`, `logo-mono-dark.svg`, `logo-mono-light.svg`, `favicon.svg`)
- Sample applications: `public/applications/` (`business-card.svg`, `letterhead.svg`, `packaging-label.svg`, `social-post.svg`)

## Data Integrity Guarantee
No unverified company claims, founding years, contact discrepancies, statistics, certifications, SHU/ASTA lab values, export destinations, or cached market prices are published as live facts.
