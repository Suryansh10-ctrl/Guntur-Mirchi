# Deployment Guide (Vercel + MongoDB Atlas)

## 1. MongoDB Atlas Setup
1. Create an Atlas cluster and a dedicated database user with read/write privileges on `guntur_mirchi`.
2. Add Vercel egress access (Network Access → allow deployment IPs or `0.0.0.0/0` with strong credentials).
3. Copy the SRV connection string into `MONGODB_URI`.

## 2. Vercel Environment Variables
Set the following in **Project Settings → Environment Variables** (see `.env.example`):
- `NEXT_PUBLIC_SITE_URL` = `https://gunturmirchi.in`
- `MONGODB_URI` = MongoDB Atlas connection string
- `MONGODB_DB_NAME` = `guntur_mirchi`
- `SESSION_SECRET` = strong random string (`>= 32` chars)
- `SESSION_TTL_HOURS` = `168`
- `ENQUIRY_NOTIFICATION_TO` = verified business inbox
- **Email provider (choose one):**
  - `RESEND_API_KEY` + `RESEND_FROM_EMAIL` (recommended on Vercel)
  - OR `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`

## 3. Initial Admin Bootstrap
Run once against the production MongoDB URI:
```bash
ADMIN_SEED_EMAIL=owner@yourdomain.com ADMIN_SEED_PASSWORD="StrongPassword123!" npm run seed:admin
```

## 4. Legacy URL Redirects & Domain Verification
Before cutting DNS over from the previous `gunturmirchi.in`:
1. Export all indexed URLs / `sitemap.xml` from the existing site.
2. Add any changed paths as `permanent: true` entries in `next.config.ts`.
3. Update verified contacts, legal entity, founding year, and certifications inside `/admin/settings`.
4. Confirm `https://gunturmirchi.in/sitemap.xml` and `/robots.txt` after deployment.
