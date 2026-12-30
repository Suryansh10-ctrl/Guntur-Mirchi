# REST API Reference

## Public Endpoints
- `GET /api/health` — service status + `dbConfigured` boolean
- `GET /api/prices` — query params: `variety`, `tableType`, `grade`, `from`, `to`, `dataStatus` (`verified_and_historical` default | `verified` | `historical` | `demonstration`), `search`, `sort`, `order`, `page`, `limit`
- `GET /api/prices/summary` — latest session summary, arrival totals, deltas vs prior trading day, staleness flag
- `GET /api/prices/history` — time series strictly isolated by `series=verified_and_historical|demonstration`
- `GET /api/varieties` / `GET /api/varieties/[slug]` — published variety dossiers
- `GET /api/products` — published bulk products
- `GET /api/market-updates` — published daily market dispatches
- `GET /api/articles` / `GET /api/articles/[slug]` — published insights articles
- `POST /api/enquiries` — shared Zod validation, honeypot (`website`), MongoDB TTL rate limit (`5 / 15 min / IP hash`), saves enquiry + triggers Resend/SMTP email notification

## Authentication Endpoints
- `POST /api/auth/login` — verifies bcrypt hash, issues SHA-256-hashed MongoDB session token in `HttpOnly; SameSite=Lax; Secure` cookie
- `POST /api/auth/logout` — deletes session from DB & clears cookie
- `GET /api/auth/me` — returns active session metadata (`401` if unauthenticated)

## Protected Admin Endpoints (`401` unauthenticated / `403` wrong role)
- `GET / POST /api/admin/prices` (`admin`, `editor`) — duplicate check returns `409`; writes `PriceAuditLog`
- `PATCH / DELETE /api/admin/prices/[id]` (`PATCH`: `admin`, `editor`; `DELETE`: `admin` only)
- `POST /api/admin/prices/import` (`admin`, `editor`) — `mode: 'preview' | 'commit'`; validates headers & rows, detects in-file and DB duplicates, writes audit log
- `GET /api/admin/price-audit` (`admin`, `editor`)
- `GET /api/admin/enquiries` & `PATCH /api/admin/enquiries/[id]` (`admin`, `editor`)
- `GET / POST /api/admin/articles`, `PATCH` (`admin`, `editor`), `DELETE` (`admin`)
- `GET / POST /api/admin/market-updates`, `PATCH` (`admin`, `editor`), `DELETE` (`admin`)
- `GET /api/admin/varieties`, `PATCH /api/admin/varieties/[id]` (`admin`, `editor`)
- `GET /api/admin/products`, `PATCH /api/admin/products/[id]` (`admin`, `editor`)
- `GET / PATCH /api/admin/settings` (`admin` only)
