# Annointed Divine Word Ministries International — church platform

A complete, self-hostable church website and administration platform for **Annointed Divine Word Ministries International (ADWMI)**. It combines the public website with a PostgreSQL-backed content management system, authentication, role-based permissions, form submission storage, a media library, audit logging, encrypted sensitive fields, and VPS deployment tooling.

The public design uses `homepagesample.html` as a visual reference only. No Grace Chapel identity or unverified content was carried over.

## What is included

### Frontend

- Mobile-first public pages: Home, About, Services, Ministries, Worship, Events, Devotionals, Give, Prayer & Care, Contact, Privacy, Terms, Login and password reset
- CMS-backed detail pages for published pages, events, ministries, sermons and devotionals
- Responsive accessible navigation, skip link, visible focus states, semantic landmarks, reduced-motion support and labelled forms
- Admin dashboard with content lists, create/edit forms, delete actions, sign-out and media upload UI
- Accessible login and password-reset pages
- Dynamic metadata, canonical URLs, JSON-LD, Open Graph image, `robots.txt` and a database-aware `sitemap.xml`

### Backend

- Next.js 16 App Router route handlers with a shared JSON error envelope and audit logging
- Public read APIs for approved settings, ministries, events, sermons and devotionals
- Durable contact, prayer, newsletter and other form submission storage
- Generic, permission-aware admin CRUD API across 58 registered resources backed by 61 schema tables
- Media upload/serving API with local or S3-compatible storage
- Session-based authentication and password reset APIs
- Server-side validation with Zod, honeypot protection and database-backed rate limiting
- Same-origin checks on state-changing requests

### Data and security

- Drizzle ORM schema with 61 tables, a foundation migration and seven tracked migrations
- PostgreSQL in production; PGlite fallback for local development
- Scrypt password hashes, SHA-256-hashed session tokens and HTTP-only `lax` cookies
- RBAC roles and permissions loaded from `src/lib/permissions.json`
- AES-256-GCM envelope encryption for sensitive submitted fields and session IP addresses
- Sensitive admin fields are redacted unless the user has `sensitive:read`
- Security headers, `standalone` build output and no secrets in source control

## Requirements

- Node.js 20.9 or newer
- PostgreSQL 16 or newer for production
- Docker and Docker Compose for the supplied container deployment path
- Optional: an S3-compatible bucket for production media storage

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

If `DATABASE_URL` is not set in development, the app creates an in-memory PGlite database, applies the tracked migrations and seeds approved content plus a default administrator:

- Email: `admin@adwmi.local`
- Password: `ChangeMe123!`

This fallback is for local development only. Production fails closed without `DATABASE_URL`.

To run against PostgreSQL locally instead:

```bash
# Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD in .env.local first.
npm run db:setup
npm run dev
```

## Environment variables

Copy `.env.example` to `.env.local` and replace every placeholder before exposing the app.

| Variable | Purpose |
| --- | --- |
| `APP_URL` | Public origin for canonical URLs, sitemap, social previews and reset links |
| `TRUST_PROXY` | Set to `1` only behind a trusted reverse proxy so forwarded client IPs are used for rate limits |
| `DATABASE_URL` | PostgreSQL connection string; required in production |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_DISPLAY_NAME` | First administrator created by `npm run db:seed` |
| `ENCRYPTION_KEY` | 32-byte key as 64 hex characters; generate with `openssl rand -hex 32` |
| `AUTH_SECRET` | Development encryption fallback/local tooling secret |
| `PASSWORD_RESET_WEBHOOK_URL` | Required in production; receives `{ email, token, url }` as JSON |
| `MEDIA_DRIVER` | `local` for development or `s3` for object storage |
| `MEDIA_ROOT` | Optional directory for local media storage (defaults to `.data/uploads`) |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_FORCE_PATH_STYLE`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | S3-compatible media configuration |

Keep `ENCRYPTION_KEY` stable: changing it makes existing encrypted records unreadable. Store backups and keys separately.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm audit --audit-level=high
npm run db:verify
```

`npm run db:verify` applies the migration chain to an isolated PGlite database and confirms all 61 tables. The expected checksum for `drizzle/0002_platform.sql` is:

```text
78f67033b6348cbfb66803fbc04c44fa03b38c128de1d0b1c78fb9576fa27560
```

The same checks run in `.github/workflows/ci.yml`.

## Database

Migrations live in `drizzle/` and are applied by `scripts/migrate.mjs`, which uses an advisory lock and a checksum ledger so already-applied migrations cannot be silently changed.

```bash
npm run db:migrate  # apply migrations
npm run db:seed     # seed roles, permissions, settings, schedules, ministries and funds
npm run db:setup    # both of the above
npm run db:verify   # verify the migration chain locally
```

Seeding is idempotent. It creates the declared permissions and roles, assigns role permissions, creates the first administrator, and inserts only approved public content. Existing rows are not overwritten.

The 61 tables cover public content, reusable content blocks and items, media links, navigation groups and items, schedules, ministry and service pages, users, sessions, roles, permissions, submissions, members, households, groups, classes, volunteering, counselling, facility bookings, finance, notifications, jobs and audit logs.

## Authentication and permissions

- `/login` posts to `/api/auth/login`; `/api/auth/me` returns the current user, roles and permissions
- `/api/auth/logout` deletes the session and clears the cookie
- Password reset request/confirm endpoints are backed by single-use expiring tokens
- `src/proxy.ts` only gates cookie presence for `/admin/*` and `/api/admin/*`; real validation, session lookup and permission checks happen server-side in each handler

Roles are declared in `src/lib/permissions.json`:

| Role | Access |
| --- | --- |
| `super_admin` | Everything (`*`) |
| `admin` | All operational permissions, including sensitive records |
| `editor` | Content, media and reading submissions |
| `pastor` | Content reading, submissions, member reading, audit and sensitive records |
| `viewer` | Content and media reading |

## Admin CMS

Sign in and visit `/admin`. The generic admin UI is available at:

- `/admin/[resource]` — list records
- `/admin/[resource]/new` — create a record
- `/admin/[resource]/[id]/edit` — edit a record

The matching API is:

- `GET/POST /api/admin/[resource]`
- `GET/PATCH/DELETE /api/admin/[resource]/[id]`

The 58 resources include pages, announcements, ministries, ministry/service detail records, content blocks, content items, media links, navigation groups, navigation items, service schedules, events, sermons, devotionals, classes, groups, site settings, media, users, roles, permissions, form submissions, members, households, volunteer teams, facility bookings, funds, donations, receipts, notification logs, jobs and the read-only audit log. Each resource is mapped to its required read/write permission in `src/lib/admin/resources.ts`.

Published CMS content feeds the public list pages and sitemap immediately; those routes are dynamic so admin edits do not require a rebuild. Sensitive fields such as phone numbers, addresses and counselling notes are stored encrypted and redacted on read unless `sensitive:read` is present.

## Public forms and APIs

Forms POST to:

- `/api/public/contact`
- `/api/public/prayer-requests`
- `/api/public/newsletter/subscribe`
- `/api/public/newsletter/unsubscribe`
- `/api/public/events/[slug]/register` (event attendance registration with built-in and per-event custom fields)

Submissions are validated server-side, protected by a `website` honeypot checked before Zod parsing, rate limited, and stored in PostgreSQL with sensitive values encrypted.

Read APIs:

- `/api/public/site-settings`
- `/api/public/ministries`
- `/api/public/events`
- `/api/public/events/[slug]/qr` (SVG/PNG registration QR code for an event)
- `/api/public/sermons`
- `/api/public/devotionals`
- `/api/health`

## Media

Administrators upload through `/admin/media` or `POST /api/admin/media/upload` using `multipart/form-data` with `file` and `visibility` (`public` or `private`). Allowed types, a 10 MB size limit, MIME checks, checksums and safe filenames are enforced server-side.

Files are served by `/api/media/[...key]`. Private objects require `media:read`. In development, files are written to `.data/uploads`; set `MEDIA_ROOT` in production to keep local uploads on a durable volume outside the release directory, or configure S3-compatible storage.

## Deployment

For a VPS running **CloudPanel**, follow [`deploy/cloudpanel.md`](deploy/cloudpanel.md). It uses a CloudPanel Node.js site (Nginx reverse proxy + Let's Encrypt) with PostgreSQL installed on the VPS and PM2 supervising the Next.js server. CloudPanel v2 does not manage PostgreSQL databases, so the guide covers manual PostgreSQL setup and backups. Helper scripts live in `deploy/cloudpanel/`.

A containerized VPS path sized for a small 4 GB RAM server is also included:

- `Dockerfile` — multi-stage build using Next.js `standalone` output
- `docker-compose.yml` — PostgreSQL, one-time migrate/seed service, app service, health checks and persistent volumes
- `deploy/nginx.conf` — TLS reverse proxy template with security headers and a 12 MB upload limit
- `scripts/backup.sh` and `scripts/restore.sh` — PostgreSQL dump plus local media archive helpers
- `.github/workflows/ci.yml` — typecheck, lint, test, build and dependency audit

Basic VPS flow:

```bash
cp .env.example .env
# Replace every placeholder in .env, especially secrets, database credentials and APP_URL.
docker compose up -d --build
sudo cp deploy/nginx.conf /etc/nginx/sites-available/adwmi
# Update the domain and certificate paths, enable the site, then:
sudo certbot --nginx -d church.example.org
```

The app listens on port 3000 behind nginx. Set `TRUST_PROXY=1` so rate limiting sees the real client IP. Backups require `pg_dump`/`pg_restore` on the host and a secure off-server destination. Restore testing is part of launch acceptance.

## Content safeguards

Approved ministry content is centralized in `src/lib/site-config.ts`, mirrored into `src/lib/bootstrap-data.json`, and exposed through the CMS seeds in `src/lib/cms-bootstrap.ts`. It preserves the ministry's exact spelling, contact details, location, vision, mission, languages, service times and programme names. Public reads in `src/lib/public-content.ts` use approved fallbacks only when no database is available; with a database present, archived rows and cleared fields remove or empty the corresponding public content.

The second Sunday service is still recorded as starting at 10:00 AM while the first ends at 10:00 AM. The interface flags this handover overlap for ministry confirmation.

The site intentionally does not publish unapproved leadership, history, beliefs, social links, map pins, mobile-money details, bank accounts, giving instructions, online payment controls or child-data collection. Privacy and terms pages remain drafts requiring ministry and legal review.

Content-management acceptance tests are documented in [`spec/08_CONTENT_MANAGEMENT_USER_STORIES.md`](spec/08_CONTENT_MANAGEMENT_USER_STORIES.md). The suite covers all 58 registered admin resources plus CRUD, validation, permissions, sensitive-data redaction, media, navigation, labels, YouTube links, public content surfaces, submissions and audit behaviour.

## Project map

- `src/app/` — public pages, admin pages and route handlers
- `src/components/` — shared UI and forms
- `src/db/` — schema, migrations-aware client and seed logic
- `src/lib/` — configuration, CMS seeds and public read helpers, validation, auth, permissions, admin engine, media and audit helpers
- `drizzle/` — tracked SQL migrations (`0000` foundation plus `0001`–`0007`)
- `scripts/` — migration, seed, verification, backup and restore tooling
- `tests/` — unit and schema tests
- `spec/` — product, architecture, security, operations and content-management acceptance documentation
- `deploy/` — reverse proxy template and CloudPanel deployment guide/scripts
