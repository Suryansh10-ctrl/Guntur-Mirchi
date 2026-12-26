# MongoDB / Mongoose Schema (`src/lib/db/models.ts`)

| Collection | Purpose | Key Indexes / Constraints |
|---|---|---|
| `users` | Staff accounts (`admin`, `editor`) with bcryptjs (cost 12) password hashes | Unique `email` (lowercase) |
| `sessions` | Opaque session tokens (stored as SHA-256 hash) | Unique `tokenHash`, TTL on `expiresAt` |
| `varieties` | Variety dossiers & source-gated `specs` (`shuSource`/`astaSource`) | Unique `slug`, `sortOrder` |
| `products` | Whole, stemless, crushed, powder, and custom product catalogue | Unique `slug`, `category`, `sortOrder` |
| `market_prices` | Trading-date rates (`general` & `fatki` tables, `medium` → `deluxe`) | Unique compound `{ tradingDate, marketName, varietySlug, tableType, grade, dataStatus }`; query index `{ dataStatus, tradingDate: -1, varietySlug }` |
| `market_updates` | Daily market-yard narrative dispatches | Unique `slug`, `{ status, tradingDate: -1 }` |
| `price_audit_logs` | Immutable change log for create/update/delete/csv_import | `{ createdAt: -1 }` |
| `enquiries` | Business enquiry submissions + internal workflow notes | Unique `referenceCode`, `{ status, createdAt: -1 }` |
| `articles` | Insights articles with category, draft/published state, SEO overrides | Unique `slug`, `{ status, category, publishedAt: -1 }` |
| `site_settings` | Singleton verified corporate contacts, founding label, certs, stale threshold | Unique `key` (`"default"`) |
| `rate_limit_buckets` | Serverless-safe rate limiting counters | Unique `key`, TTL on `resetAt` |
