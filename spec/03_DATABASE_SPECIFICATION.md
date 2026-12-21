# PostgreSQL database specification

## 1. Database choice and management

Use PostgreSQL on the VPS, managed with standard PostgreSQL tools and
migrations. Use Drizzle ORM for typed application access and
version-controlled SQL migrations.

Do not use a database-in-a-container volume that is disposable. Persist
PostgreSQL data on a dedicated VPS volume and back it up off-server.

Suggested database name: `adwmi_prod`.

## 2. General conventions

-   Use UUID primary keys (`gen_random_uuid()`).
-   Use `timestamptz` for timestamps; store in UTC.
-   Display dates/times in `Africa/Kampala`.
-   Use `numeric(14,2)` for monetary values, never floating-point.
-   Store ISO 4217 currency codes (`UGX`, `USD`, etc.) per financial
    transaction.
-   Use `text` or appropriately sized `varchar`; avoid arbitrary short
    limits.
-   Use `created_at`, `updated_at` consistently.
-   Add `created_by` / `updated_by` where auditability is useful.
-   Use soft deletion only where business/legal retention permits;
    financial ledger rows should not be silently deleted.
-   Apply foreign keys and check constraints.
-   Use migrations for every schema change. Never edit production schema
    manually without a documented migration.

## 3. Core tables for website foundation

### `site_settings`

-   `id` UUID primary key.
-   `setting_key` unique text.
-   `setting_value` JSONB.
-   `is_public` boolean.
-   `updated_at`, `updated_by`.

Store configurable site name, logo object key, palette, contact details,
social URLs, default locale and timezone. Do not store secrets here.

### `pages`

-   `id` UUID primary key.
-   `slug` unique.
-   `title`.
-   `summary`.
-   `body` (sanitized rich text/MDX source; choose one controlled
    content format).
-   `status` enum: draft, published, archived.
-   `seo_title`, `seo_description`, `og_image_key`.
-   `published_at`, `created_at`, `updated_at`, `created_by`,
    `updated_by`.

### `announcements`

-   `id`, `title`, `body`, `status`, `starts_at`, `ends_at`, `priority`,
    `created_by`, timestamps.

### `service_schedules`

-   `id`, `title`, `day_of_week` (1--7), `start_time`, `end_time`,
    `venue`, `description`, `is_active`, `sort_order`, timestamps.
-   Store recurring local wall-clock time plus configured timezone; do
    not convert a weekly schedule into a fixed UTC timestamp.

### `ministries`

-   `id`, `slug`, `name`, `description`, `image_key`, `meeting_details`,
    `contact_visibility`, `status`, timestamps.

### `events`

-   `id`, `slug`, `title`, `summary`, `description`, `starts_at`,
    `ends_at`, `timezone`, `venue`, `address`, `registration_mode`,
    `registration_url`, `capacity`, `status`, `image_key`, `created_by`,
    timestamps.
-   Use timestamptz for actual event instances. For recurring events,
    model recurrence separately rather than overloading a single date
    row.

### `sermons`

-   `id`, `slug`, `title`, `description`, `preacher_name`,
    `scripture_reference`, `recorded_at`, `published_at`, `video_url`,
    `audio_url`, `thumbnail_key`, `status`, `created_by`, timestamps.

### `sermon_tags`

-   `id`, `name`, `slug` unique.

### `sermon_tag_links`

-   `sermon_id` FK, `tag_id` FK, composite unique key.

### `devotionals`

-   `id`, `slug`, `title`, `scripture_reference`, `body`, `author_name`,
    `publish_date`, `status`, timestamps.

### `contact_submissions`

-   `id`, `name`, `email`, `phone`, `subject`, `message`, `consent_at`,
    `status`, `assigned_to`, `created_at`.
-   Apply retention and deletion rules. Add spam/rate-limit controls.

### `prayer_requests`

-   `id`, `requester_name` nullable, `contact_method`, `contact_value`
    nullable, `request_text`, `consent_at`, `confidentiality_level`,
    `status`, `assigned_to`, `created_at`, `updated_at`.
-   Restrict access to specifically authorized care roles. Do not expose
    through public APIs or search indexing.
-   Do not put sensitive prayer text in ordinary application logs or
    analytics.

## 4. Identity and authorization tables

### `users`

-   `id`, `email` unique where provided, `phone` nullable,
    `password_hash` only if using password authentication,
    `display_name`, `status`, `email_verified_at`, `phone_verified_at`,
    timestamps.

### `sessions`

-   `id`, `user_id`, `expires_at`, `created_at`, `last_seen_at`,
    device/session metadata as appropriate.
-   Store only hashed session tokens if implementing custom sessions.
    Prefer a maintained authentication library.

### `roles`

-   `id`, `name` unique, `description`.

### `permissions`

-   `id`, `key` unique, `description`.

### `user_roles`

-   `user_id`, `role_id`, composite unique key.

### `role_permissions`

-   `role_id`, `permission_id`, composite unique key.

Authorization must be checked on the server for each route/action.
Hiding a button is not authorization.

## 5. Future membership tables

### `members`

-   `id`, `user_id` nullable FK, `membership_number` unique,
    `first_name`, `last_name`, `preferred_name`, `date_of_birth`
    nullable, `phone`, `email`, `address`, `membership_status`,
    `joined_at`, `created_at`, `updated_at`.

### `households`

-   `id`, `name`, `primary_member_id` nullable FK, timestamps.

### `household_members`

-   `household_id`, `member_id`, `relationship`, composite unique key.

### `attendance_records`

-   `id`, `member_id` nullable, `event_id` nullable,
    `service_schedule_id` nullable, `checked_in_at`, `recorded_by`,
    `attendance_method`.
-   Do not collect attendance through covert tracking.

## 6. Future giving and finance tables

### `funds`

-   `id`, `code` unique, `name`, `description`, `is_restricted`,
    `is_active`.

### `pledges`

-   `id`, `member_id` nullable, `fund_id`, `amount` numeric(14,2),
    `currency`, `frequency`, `start_date`, `end_date`, `status`,
    `created_at`.

### `donations`

-   `id`, `donor_member_id` nullable, `donor_name` nullable, `fund_id`,
    `amount` numeric(14,2), `currency`, `donation_type`, `status`,
    `received_at`, `reference` unique where applicable, `created_at`.
-   Avoid storing full card details or security codes.

### `payment_transactions`

-   `id`, `donation_id`, `provider`, `provider_reference`,
    `merchant_reference` unique, `amount`, `currency`, `status`,
    `provider_response_reference`, `verified_at`, `created_at`,
    `updated_at`.
-   Store only necessary provider response metadata; redact sensitive
    data.

### `receipts`

-   `id`, `donation_id` unique, `receipt_number` unique, `issued_at`,
    `delivery_status`, `document_key`.

### `refunds`

-   `id`, `payment_transaction_id`, `amount`, `currency`, `reason`,
    `provider_reference`, `status`, `requested_by`, `approved_by`,
    timestamps.

**Financial integrity:** Treat provider callbacks as untrusted until
signature/authenticity and transaction status are verified
server-to-server. Use idempotency keys and database transactions. Never
mark a donation paid based only on a browser redirect.

## 7. Future operational tables

-   `event_registrations`
-   `volunteer_teams`
-   `volunteer_shifts`
-   `volunteer_assignments`
-   `classes`
-   `class_enrolments`
-   `groups`
-   `group_memberships`
-   `counselling_appointments`
-   `counselling_notes` (separately permissioned and encrypted where
    appropriate)
-   `baptism_applications`
-   `dedication_applications`
-   `facility_resources`
-   `facility_bookings`
-   `notification_preferences`
-   `notification_logs`
-   `audit_logs`
-   `jobs` (only if database-backed asynchronous work is introduced)

## 8. Indexes

At minimum: - Unique indexes on slugs, email (when present), membership
number, role/permission keys and merchant reference. - B-tree indexes on
foreign keys and frequently filtered status/date columns. - Composite
index for published events by `starts_at`. - Composite index for
published sermons by `published_at`. - Index
`prayer_requests(status, assigned_to, created_at)` with restricted
access. - Index financial transactions by `status`, `created_at`,
provider reference and donation ID. - Use full-text search only if
built-in PostgreSQL search becomes necessary; do not deploy
Elasticsearch for initial search.

## 9. Retention and privacy

Define retention periods with ministry leadership and legal/privacy
advice. Collect only data necessary for a stated ministry purpose. Keep
consent records for newsletters and sensitive forms. Support correction
and deletion requests where legally permissible. Financial records may
have different statutory retention requirements; do not delete them
under a generic user deletion routine.

## 10. Database migration and backup requirements

-   Commit migrations to source control.
-   Run migrations as a controlled deployment step.
-   Back up daily at minimum, encrypt backups and store off-server.
-   Perform periodic restore tests.
-   Use `pg_dump` custom format or a tested physical backup strategy.
-   Back up uploaded objects separately from database metadata.
-   Document recovery point objective (RPO) and recovery time objective
    (RTO) with the ministry.
