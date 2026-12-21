# Technical architecture specification

## 1. Architecture decision

Use a **modular monolith** implemented as one Next.js application with a
PostgreSQL database. This is the recommended balance of maintainability,
cost and resource efficiency for a 4GB RAM VPS.

Avoid microservices, Kubernetes, self-hosted Supabase, self-hosted
object storage, Redis and Elasticsearch in the initial deployment.

## 2. Recommended stack

-   Next.js (stable supported release at project kickoff), App Router.
-   React and TypeScript with strict type checking.
-   Tailwind CSS and accessible component primitives.
-   PostgreSQL (supported stable major release).
-   Drizzle ORM and SQL migrations.
-   Zod for input validation and environment validation.
-   Auth.js or an equivalent maintained authentication library with
    database-backed sessions.
-   Nginx reverse proxy.
-   Node.js LTS.
-   Docker Compose for reproducible deployment.
-   External transactional email service.
-   External S3-compatible object storage for media and documents.
-   External payment gateway for online giving.
-   YouTube or another managed video platform for livestream and sermon
    playback.

Pin exact package versions in lockfiles. Do not use unpinned `latest`
production images.

## 3. Logical architecture

Browser -\> HTTPS / Nginx -\> Next.js application -\> public page
rendering -\> authenticated member/admin routes -\> server actions /
route handlers -\> domain services -\> Drizzle ORM -\> PostgreSQL

External integrations: - Payment provider (server-to-server API and
signed/verified webhook). - Email provider. - Object storage provider. -
YouTube/video platform. - Optional calendar export.

Keep domain logic outside React components. Suggested code organization:

src/ app/ (public)/ (auth)/ (member)/ admin/ api/ components/ ui/
layout/ public/ admin/ modules/ content/ events/ media/ giving/ members/
prayer-care/ communications/ identity/ db/ schema/ migrations/ seed/
lib/ auth/ permissions/ validation/ storage/ email/ observability/
config/

Each module should own its schemas, validation, service functions and
permission checks. Avoid circular imports.

## 4. 4GB VPS resource budget

Suggested initial operating budget (measure and tune under load):

  Service/process                    Approximate memory budget
  -------------------------------- ---------------------------
  Linux OS, SSH, system services                   450--700 MB
  PostgreSQL                                       500--900 MB
  Next.js/Node.js                                600--1,000 MB
  Nginx                                              30--80 MB
  Monitoring/logging agents                        100--200 MB
  Headroom/cache/bursts                       Remaining memory

These are planning envelopes, not guaranteed consumption. Load-test the
actual build and database. Configure a small swap file as an emergency
safety net, not as a substitute for RAM.

Initial PostgreSQL tuning should be conservative: - `shared_buffers`:
approximately 512MB. - `work_mem`: 4MB initially; remember it can be
allocated per operation/connection. - `maintenance_work_mem`:
64--128MB. - `max_connections`: 30--50 initially. -
`effective_cache_size`: estimate based on actual available memory (for
example 2GB). - Use connection pooling only if measured connection
pressure warrants it; do not add a separate pooler by default.

Set Node.js memory limits only after measuring build/runtime needs. Run
production builds in CI or on a separate build runner where possible,
rather than competing with the live database on the 4GB VPS.

## 5. Deployment topology

Recommended initial deployment: - One VPS, Ubuntu LTS. - Docker Compose
with `web`, `db`, and `nginx` services. - PostgreSQL data stored on a
persistent volume. - Nginx is the only public-facing container. -
Database port is not exposed publicly. - App-to-database traffic stays
on a private Docker network. - External object storage for uploaded
media and documents. - TLS certificates through Let's Encrypt. -
Separate staging environment strongly recommended; staging should not
share production secrets or production database.

Use a non-root user in application containers. Use read-only filesystem
where practical and mount only required writable directories.

## 6. Media strategy

Do not store large video files on the VPS. Embed or link managed video
hosting for livestreams and sermons.

Store uploaded images, PDFs and attachments in external S3-compatible
storage. Keep metadata and object keys in PostgreSQL. Validate MIME
type, extension and file size; generate safe filenames; scan uploads
where feasible. Never trust a browser-provided content type.

For a very small initial launch, local disk storage can be used
temporarily only if backups, disk capacity monitoring and migration to
object storage are planned. External object storage is preferred.

## 7. Background jobs

Do not introduce Redis/BullMQ initially. Use: - Provider webhooks for
immediate payment status updates. - A database-backed `jobs` table for
retryable asynchronous work if needed. - A scheduled command/cron for
cleanup, reminders and reports. - Idempotent job handlers with retry
count, next-run time and failure state.

Move to a dedicated queue only when real throughput or latency
requirements justify it.

## 8. Environments and configuration

Maintain separate: - Local development. - Staging. - Production.

Required environment configuration should be validated at startup.
Example names: - `DATABASE_URL` - `AUTH_SECRET` - `APP_URL` -
`EMAIL_PROVIDER_API_KEY` - `EMAIL_FROM_ADDRESS` -
`OBJECT_STORAGE_ENDPOINT` - `OBJECT_STORAGE_BUCKET` -
`OBJECT_STORAGE_ACCESS_KEY` - `OBJECT_STORAGE_SECRET_KEY` -
`PAYMENT_PROVIDER` - `PAYMENT_PROVIDER_SECRET` -
`PAYMENT_WEBHOOK_SECRET`

Never commit real values. Provide `.env.example` with placeholders only.
Do not expose server secrets through `NEXT_PUBLIC_` variables.

## 9. Scalability path

When usage grows: 1. Move PostgreSQL to a separate managed or dedicated
database host. 2. Move Next.js app to a second application instance
behind a load balancer. 3. Add a managed queue if job volume requires
it. 4. Add CDN/image optimization and object storage lifecycle policies.
5. Introduce analytics/warehouse only when reporting volume requires it.

The modular monolith should remain the default until a specific module
has a measurable reason to split.
