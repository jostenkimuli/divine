# Content management user stories

Status: QA acceptance draft  
Project: Annointed Divine Word Ministries International  
Scope: every registered admin resource, the generic CMS engine, media, public content surfaces, form submissions, access control and audit behaviour.

These stories are written to be executed manually or converted into automated tests. Each story uses `Given / When / Then`. “Expected evidence” states where a tester should look for proof.

---

## 1. Test environment

- Use development login `admin@adwmi.local` / `ChangeMe123!` only in the local PGlite environment.
- Use `http://localhost:3000` for browser checks in this environment.
- Use a fresh dev database where possible so seeded placeholder records do not hide create/delete defects.
- Keep `ENCRYPTION_KEY` stable during a test run; changing it makes encrypted values unreadable.
- Production-specific checks require `DATABASE_URL`, `AUTH_SECRET`, `ENCRYPTION_KEY` and `PASSWORD_RESET_WEBHOOK_URL`.

### Roles under test

| Role | Relevant permissions |
| --- | --- |
| `super_admin` | `*` |
| `admin` | Most operational permissions including `sensitive:read` and `audit:read`; no `roles:write` |
| `editor` | `content:read`, `content:write`, `media:read`, `media:write`, `submissions:read` |
| `pastor` | `content:read`, `submissions:read`, `submissions:write`, `members:read`, `audit:read`, `sensitive:read` |
| `viewer` | `content:read`, `media:read` |

---

## 2. Resource coverage traceability

All 58 resource keys registered in `src/lib/admin/resources.ts` appear below.

| Domain | Resource keys | Primary stories |
| --- | --- | --- |
| Website content | `pages`, `announcements` | CM-020 |
| Ministry website | `ministries`, `ministry-pages`, `ministry-highlights`, `ministry-leaders`, `ministry-events` | CM-021–CM-025 |
| Service website | `service-schedules`, `service-pages`, `service-highlights`, `service-testimonies` | CM-026–CM-027 |
| Teaching content | `events`, `sermons`, `sermon-tags`, `sermon-tag-links`, `devotionals`, `classes`, `groups` | CM-028–CM-031 |
| Settings and media | `site-settings`, `media` | CM-032–CM-033 |
| CMS structure | `content-blocks`, `content-items`, `media-links`, `navigation-groups`, `navigation-items` | CM-036–CM-040 |
| Submissions | `contact-submissions`, `prayer-requests`, `newsletter-subscriptions`, `event-registrations`, `baptism-applications`, `dedication-applications`, `counselling-appointments`, `counselling-notes` | CM-041–CM-044 |
| Access control | `users`, `roles`, `permissions`, `user-roles`, `role-permissions` | CM-050–CM-051 |
| Members | `members`, `households`, `household-members`, `class-enrolments`, `group-memberships`, `volunteer-teams`, `volunteer-shifts`, `volunteer-assignments` | CM-052–CM-053 |
| Finance | `funds`, `pledges`, `donations`, `payment-transactions`, `receipts`, `refunds` | CM-060 |
| Operations | `facility-resources`, `facility-bookings`, `notification-preferences`, `notification-logs`, `jobs` | CM-061–CM-062 |
| Audit | `audit-logs` | CM-007, CM-010, CM-063 |
| All resources | Generic CRUD, validation, RBAC, redaction, audit | CM-001–CM-011 |

---

## 3. Platform-wide CMS stories

### CM-001 — Administrator signs in before managing content

**As a** content manager, **I want** to sign in before accessing the CMS, **so that** public content cannot be changed anonymously.

- **Given** no valid session, **when** I open `/admin` or call `GET /api/admin/pages`, **then** I am redirected to `/login?next=...` or receive HTTP 401 `UNAUTHENTICATED`.
- **Given** valid credentials, **when** I `POST /api/auth/login`, **then** an HTTP-only `adwmi_session` cookie is set and `GET /api/auth/me` returns the user, roles and permissions.
- **Given** invalid credentials or a suspended user, **when** I submit login, **then** the response is a generic HTTP 401 and no session is created.
- **Given** a cross-origin login request, **when** it is submitted, **then** it is rejected by same-origin enforcement.

**Expected evidence:** `/api/auth/me`, browser cookie attributes, `auth.login` audit entry.

### CM-002 — Navigation and resources obey role permissions

**As an** administrator, **I want** the CMS to show and enforce only the areas a role may use, **so that** users cannot reach privileged content by typing a URL.

- **Given** an `editor` session, **when** I open `/admin`, **then** only resources requiring `content:*`, `media:*` or `submissions:read` are visible.
- **Given** an `editor` session, **when** I open `/admin/users` or call `GET /api/admin/users`, **then** I receive 404 in the page or 403 `FORBIDDEN` in the API.
- **Given** a `viewer` session, **when** I open `/admin/pages`, **then** I can read records but Add new, Edit and Delete actions are hidden.
- **Given** an `admin` session, **when** I attempt `roles:write` operations, **then** they are denied because that permission is not granted.
- **Given** a `super_admin` session, **when** I open any registered resource, **then** access is granted through `*`.

**Expected evidence:** admin dashboard cards, admin navigation, page responses, API error envelope.

### CM-003 — Content manager lists, searches, filters, sorts and paginates records

**As a** content manager, **I want** consistent list tools for every resource, **so that** I can find the record I need.

- **Given** a readable resource, **when** I call `GET /api/admin/[resource]`, **then** the response contains `{ data, meta: { total, limit, offset, resource } }`.
- **Given** more than 25 records, **when** I open the admin list, **then** pagination shows the correct page count and Previous/Next links.
- **Given** `q`, `sort`, `dir`, `limit`, `offset` and known field filters, **when** I call the list endpoint, **then** results reflect those options.
- **Given** a sensitive column, **when** I search, **then** that column is not searched.
- **Given** an invalid filter value, **when** I call the list endpoint, **then** I receive HTTP 400 `INVALID_FILTER`.
- **Given** any successful list request, **when** it completes, **then** an `admin.list` audit entry records the resource and total.

**Expected evidence:** admin table, API JSON, audit log.

### CM-004 — Content manager creates a valid record

**As a** content manager, **I want** create forms to validate input, **so that** bad content cannot be stored.

- **Given** a writable resource, **when** I open `/admin/[resource]/new`, **then** every editable column is rendered with a labelled control and required fields are marked.
- **Given** valid values, **when** I submit the form or `POST /api/admin/[resource]`, **then** HTTP 201 is returned and the record appears in the list.
- **Given** an empty payload, **when** I submit, **then** HTTP 400 `EMPTY_PAYLOAD` is returned.
- **Given** an invalid UUID, number, date, timestamp, boolean, enum or JSON value, **when** I submit, **then** HTTP 422 `VALIDATION_ERROR` includes the field and message.
- **Given** a duplicate unique value, **when** I submit, **then** HTTP 409 `CONFLICT` is returned.
- **Given** a create request from another origin, **when** it is submitted, **then** it is rejected.

**Expected evidence:** create form error message, API error envelope, `admin.create` audit entry.

### CM-005 — Content manager edits a record

**As a** content manager, **I want** to change existing content safely, **so that** corrections are immediate and auditable.

- **Given** an existing record, **when** I open its edit page, **then** current non-sensitive values are prefilled.
- **Given** a partial `PATCH` or full `PUT` body, **when** I submit valid changes, **then** HTTP 200 is returned and only submitted fields change.
- **Given** unchanged redacted sensitive fields, **when** I save, **then** the original encrypted value is preserved.
- **Given** invalid input or a missing record, **when** I submit, **then** I receive 422 or 404 respectively.
- **Given** a successful update, **when** it completes, **then** an `admin.update` audit entry is written.

**Expected evidence:** edit form, record detail, public page after refresh, audit log.

### CM-006 — Content manager deletes a record

**As a** content manager, **I want** to remove obsolete content, **so that** the public site does not show stale material.

- **Given** an existing record, **when** I confirm Delete in the admin list, **then** the record is removed and HTTP 200 with `{ data: { id } }` is returned.
- **Given** the deleted record, **when** I call `GET /api/admin/[resource]/[id]`, **then** HTTP 404 is returned.
- **Given** an unknown ID, **when** I delete, **then** HTTP 404 is returned.
- **Given** a successful delete, **when** it completes, **then** an `admin.delete` audit entry is written.

**Expected evidence:** admin list count, API detail response, audit log.

### CM-007 — Audit log is read-only

**As an** auditor, **I want** the audit log to be immutable, **so that** activity records cannot be rewritten.

- **Given** the `audit-logs` resource, **when** I open its admin page, **then** Add new, Edit and Delete actions are absent.
- **Given** an `audit:read` session, **when** I call `GET /api/admin/audit-logs`, **then** records are returned.
- **Given** any session, **when** I call POST, PATCH or DELETE on `audit-logs`, **then** the API rejects the operation as read-only.
- **Given** an audit row, **when** I view it without `sensitive:read`, **then** `ip_address` is shown as `Protected` or `[redacted]`.

**Expected evidence:** audit admin UI, API status codes, redaction state.

### CM-008 — Sensitive fields are encrypted and redacted

**As a** pastor or administrator, **I want** sensitive submitted data protected, **so that** care information is not exposed to ordinary editors.

- **Given** a resource with sensitive columns, **when** a user without `sensitive:read` lists or reads it, **then** those columns contain `[redacted]`.
- **Given** a user with `sensitive:read`, **when** they list or read it, **then** values are decrypted and visible.
- **Given** a write to a sensitive field, **when** it is stored, **then** the database contains an encrypted value rather than plaintext.
- **Given** an editor with resource write permission but no `sensitive:read`, **when** they create or update a resource containing sensitive fields, **then** the write is denied.
- **Given** an edit form showing `[redacted]`, **when** the field is left blank and the form is saved, **then** the existing protected value is not overwritten.

**Expected evidence:** admin UI, API JSON, database values, error envelope.

### CM-009 — Composite primary keys work across the CMS

**As a** content manager, **I want** link tables to be editable, **so that** relationships such as sermon tags and role assignments can be maintained.

- **Given** a composite-key resource such as `sermon-tag-links`, `user-roles` or `role-permissions`, **when** I open its list, **then** each row has an encoded ID that contains every primary key.
- **Given** that encoded ID, **when** I GET, PATCH and DELETE the record, **then** the correct row is returned, updated or removed.
- **Given** an ID missing one of the primary keys, **when** I call the detail endpoint, **then** HTTP 400 `INVALID_ID` is returned.

**Expected evidence:** Edit links in admin table, detail API, update/delete API.

### CM-010 — Administrative actions are auditable

**As an** administrator, **I want** content changes attributed to a user, **so that** publishing decisions can be reviewed.

- **Given** a signed-in content manager, **when** they list, read, create, update or delete records, **then** audit actions `admin.list`, `admin.read`, `admin.create`, `admin.update` and `admin.delete` are recorded.
- **Given** a media upload, **when** it succeeds, **then** a `media.upload` audit entry includes the object key and visibility.
- **Given** login, logout or password reset, **when** it succeeds, **then** the matching `auth.*` audit entry is recorded.
- **Given** an unauthenticated request, **when** it is rejected, **then** no content mutation occurs.

**Expected evidence:** `audit-logs` resource, `admin/audit-logs` page.

### CM-011 — Admin UI is responsive and accessible

**As a** content manager using a phone or keyboard, **I want** the CMS usable at every breakpoint, **so that** I can maintain content without a desktop.

- **Given** viewports 360px, 390px, 768px, 1024px and 1440px, **when** I open admin lists and forms, **then** content is readable and tables use controlled horizontal overflow.
- **Given** keyboard navigation, **when** I tab through a form, **then** focus is visible and every control has an accessible name.
- **Given** a validation error, **when** it appears, **then** it is associated with the relevant field or announced in a `role="alert"` region.
- **Given** reduced-motion preference, **when** I use the admin UI, **then** non-essential animation is suppressed.

**Expected evidence:** browser checks at each viewport, keyboard walkthrough.

---

## 4. Website content stories

### CM-020 — Editor manages CMS pages and announcements

**As an** editor, **I want** to manage pages and announcements, **so that** the public site shows current information.

- **Given** a published `pages` record, **when** I visit `/pages/[slug]`, **then** its title and body are shown.
- **Given** a draft or archived page, **when** I visit its URL, **then** 404 is returned.
- **Given** a published page, **when** I open `sitemap.xml`, **then** its URL is present with a last-modified date.
- **Given** an active `announcements` record inside its start/end window, **when** the active announcement is resolved, **then** the highest-priority active record is selected.
- **Given** an expired announcement, **when** the active announcement is resolved, **then** it is not selected.

**Expected evidence:** `/pages/[slug]`, `/sitemap.xml`, `pages`, `announcements`.

### CM-021 — Editor manages ministries and the ministry menu

**As an** editor, **I want** ministry content and menu entries driven by the CMS, **so that** the navigation and detail pages stay in sync.

- **Given** published `ministry-pages` records, **when** I open `/ministries`, **then** every published ministry is listed.
- **Given** a published ministry page, **when** I open the site header on desktop or mobile, **then** its link appears in the Ministries dropdown with the same styling as other submenu links.
- **Given** a ministry page changed from published to draft, **when** I refresh the site, **then** it disappears from the dropdown and listing.
- **Given** `ministries` records, **when** I maintain them, **then** the exact ministry identity and approved details are preserved.

**Expected evidence:** `/ministries`, header dropdown, `/api/public/ministries`, `ministries`, `ministry-pages`.

### CM-022 — Ministry detail sections have the intended layout and placeholders

**As a** content editor, **I want** ministry detail sections in the agreed order and with safe placeholders, **so that** the page is visually consistent and does not publish unverified details.

- **Given** a ministry detail page, **when** I view it, **then** `#latest-stream` appears before `#ministry-calendar`.
- **Given** the vision/mission section, **when** I compare its background with the stream/gallery section, **then** the backgrounds differ.
- **Given** the former meeting-details line, **when** I view the page, **then** it is replaced by a Ministry core values panel with clearly marked placeholders.
- **Given** no approved core values, **when** I view the panel, **then** no invented value is presented as official ministry teaching.
- **Given** a ministry detail page, **when** I scroll to the footer, **then** footer top padding remains fixed.

**Expected evidence:** browser inspection, `/ministries/[slug]`.

### CM-023 — Editor manages ministry highlights and the photo gallery

**As a** media editor, **I want** ministry highlights to power the gallery, **so that** approved photos appear without a rebuild.

- **Given** `ministry-highlights` records, **when** I set `image_url` or upload an image and set `image_key`, **then** the gallery resolves the correct source.
- **Given** a ministry highlight gallery, **when** I inspect it, **then** it contains exactly nine tiles in a three-column matrix.
- **Given** each tile, **when** time advances, **then** it auto-scrolls independently through its slides.
- **Given** the Pause control, **when** I activate it, **then** auto-advance stops; Play resumes it.
- **Given** hover, keyboard focus or reduced-motion preference, **when** the gallery is active, **then** animation pauses or auto-play is disabled as appropriate.
- **Given** no highlights, **when** the page renders, **then** clearly labelled photo placeholders appear.

**Expected evidence:** `/ministries/[slug]`, browser gallery tiles, `ministry-highlights`.

### CM-024 — Editor manages ministry leadership auto-scroll cards

**As a** content manager, **I want** approved ministry leaders to appear in the space below the stream, **so that** visitors see picture, name and role without a separate section.

- **Given** published `ministry-leaders` records, **when** I open a ministry detail page, **then** the Team / Ministry leadership carousel appears below the YouTube player.
- **Given** a leader with `image_url` or `image_key`, **when** the card renders, **then** that picture is shown with appropriate alt text.
- **Given** a leader without an approved picture, **when** the card renders, **then** a neutral avatar placeholder is shown.
- **Given** more than one leader, **when** time advances, **then** cards auto-scroll and the Pause control works.
- **Given** no approved leader names or photos, **when** the carousel renders, **then** only pending-approval placeholders appear.

**Expected evidence:** `/ministries/[slug]`, browser card carousel, `ministry-leaders`.

### CM-025 — Editor manages the ministry calendar

**As a** content manager, **I want** to publish approved ministry events, **so that** the calendar shows accurate dates and venues.

- **Given** upcoming published `ministry-events`, **when** I open `/ministries/[slug]`, **then** events appear after the stream/gallery section in date order.
- **Given** an event with a location, **when** the card renders, **then** the location is displayed.
- **Given** an event outside its published/upcoming window, **when** the page renders, **then** it is hidden.
- **Given** no events, **when** the page renders, **then** the empty state invites the visitor to contact the ministry using the CMS-configured `ministry.calendar` call to action.
- **Given** the `ministry.calendar` content block, **when** I edit or clear its title/body/CTA, **then** the calendar heading, copy and empty-state action update or disappear according to strict CMS rules.

**Expected evidence:** `/ministries/[slug]`, `ministry-events`, `content-blocks`.

### CM-026 — Editor manages service schedules and service pages

**As an** editor, **I want** service schedules and service detail pages CMS-backed, **so that** programme information can be changed without code changes.

- **Given** `service-schedules` records, **when** I open the service schedule area, **then** Morning, Second, Deliverance, Tuesday Divine Connection and Friday International Altar Service are shown with correct labels and times.
- **Given** a published `service-pages` record, **when** I open `/services/[slug]`, **then** next worship, theme, preacher, scriptures and stream fields render from the CMS.
- **Given** the service detail page, **when** I edit `content-blocks`/`content-items` for `service.next`, `service.previous`, `service.gallery`, `service.other`, `service.testimonies` or `service.details`, **then** headings, labels, CTAs, empty states and gallery placeholders change without a rebuild.
- **Given** a database is present, **when** a published service CMS field is cleared or a service label/item is archived, **then** that value is removed or empty and no seed fallback is reintroduced.
- **Given** the Sunday 10:00 AM handover overlap, **when** I review service content, **then** it remains flagged for ministry confirmation.
- **Given** an unpublished service page, **when** I request its URL, **then** 404 is returned.

**Expected evidence:** `/services`, `/services/[slug]`, `service-schedules`, `service-pages`, `content-blocks`, `content-items`.

### CM-027 — Editor manages service highlights and community voices

**As a** content manager, **I want** service highlights and approved testimonies to fill the previous-service section, **so that** the page is useful and visually balanced.

- **Given** `service-highlights` records, **when** I open a service detail page, **then** the gallery resolves `image_url` and `image_key` values and renders a 3×3 auto-scrolling matrix.
- **Given** approved `service-testimonies`, **when** I open the service page, **then** Community voices appears below the YouTube player as an auto-scrolling carousel.
- **Given** a testimony with `image_url` or `image_key`, **when** the card renders, **then** the member picture is shown.
- **Given** a testimony with `residence`, **when** the card renders, **then** member name and residence are shown alongside the message.
- **Given** `service.gallery-placeholder` or `service.testimonies` content items/labels, **when** I edit or archive them, **then** gallery fallbacks and testimony labels/placeholders change or disappear without a rebuild.
- **Given** a testimony whose status is not approved, **when** the public page renders, **then** it is hidden.
- **Given** the Pause control, **when** activated, **then** the Community voices carousel stops.

**Expected evidence:** `/services/[slug]`, browser card carousel, `service-highlights`, `service-testimonies`, `content-items`.

### CM-028 — Editor manages events

**As an** editor, **I want** event content to flow to public pages and APIs, **so that** members see current gatherings.

- **Given** a published upcoming `events` record, **when** I open `/events`, **then** its card shows date, title and location.
- **Given** a published event detail page, **when** I open its URL, **then** full details and registration state are shown.
- **Given** `events.address`, **when** viewed without `sensitive:read`, **then** it is redacted in admin.
- **Given** a draft, archived or past event, **when** I call `/api/public/events`, **then** it is excluded.
- **Given** a published event, **when** I open `sitemap.xml`, **then** its URL is present.

**Expected evidence:** `/events`, `/events/[slug]`, `/api/public/events`, `events`.

### CM-029 — Editor manages sermons and sermon tags

**As a** worship editor, **I want** to publish sermons and tag relationships, **so that** the Worship page and sermon details are current.

- **Given** published `sermons`, **when** I open `/worship`, **then** sermon cards appear without requiring a rebuild.
- **Given** a sermon with a valid slug, **when** I open `/sermons/[slug]`, **then** the detail page renders.
- **Given** unpublished sermons, **when** I call `/api/public/sermons` or open their URLs, **then** they are hidden.
- **Given** `sermon-tags` and `sermon-tag-links`, **when** I create, edit and delete links, **then** relationships persist and composite IDs work.
- **Given** a published sermon, **when** I open `sitemap.xml`, **then** its URL is present.

**Expected evidence:** `/worship`, `/sermons/[slug]`, `/api/public/sermons`, `sermons`, `sermon-tags`, `sermon-tag-links`.

### CM-030 — Editor manages devotionals

**As a** content editor, **I want** to publish devotionals, **so that** readers can browse recent daily or weekly content.

- **Given** published `devotionals`, **when** I open `/devotionals`, **then** cards are ordered by `publishDate`.
- **Given** a devotional detail URL, **when** I open it, **then** the published body renders.
- **Given** a draft devotional, **when** I call `/api/public/devotionals`, **then** it is excluded.
- **Given** a published devotional, **when** I open `sitemap.xml`, **then** its URL is present.

**Expected evidence:** `/devotionals`, `/devotionals/[slug]`, `/api/public/devotionals`, `devotionals`.

### CM-031 — Editor manages classes and groups

**As a** discipleship coordinator, **I want** classes and groups maintained in the CMS, **so that** relationships to members can be recorded.

- **Given** writable `classes` and `groups`, **when** I create, edit and delete records, **then** changes persist and validation is enforced.
- **Given** a class or group used by enrolments or memberships, **when** I rename it, **then** existing links continue to resolve by ID.
- **Given** a class or group resource, **when** I list it, **then** search and pagination work like other content resources.

**Expected evidence:** `classes`, `groups`, `class-enrolments`, `group-memberships`.

### CM-032 — Administrator manages site settings and identity content

**As an** administrator, **I want** to manage public site settings, **so that** approved identity and contact details are consistent everywhere.

- **Given** `settings:read/write`, **when** I edit `site-settings`, **then** changes persist and are reflected in `/api/public/site-settings`.
- **Given** the public site settings API, **when** I inspect `name`, **then** it returns exactly `Annointed Divine Word Ministries International`.
- **Given** non-public settings, **when** I call the public API, **then** they are absent.
- **Given** public identity settings such as `description` and `timezoneLabel`, **when** I edit them, **then** metadata, footer and contact/service context reflect the new values.
- **Given** a database is present, **when** an approved public setting is cleared, **then** the corresponding public value becomes empty rather than reverting to the seed value.
- **Given** the header, footer, Open Graph image and manifest, **when** I inspect brand assets, **then** they use the approved favicon resources and exact ministry name.
- **Given** the environment variables screen or source, **when** I search, **then** no secret values are visible in content records.

**Expected evidence:** `/admin/site-settings`, `/api/public/site-settings`, brand assets, `manifest.webmanifest`.

### CM-033 — Media editor uploads and serves files

**As a** media editor, **I want** to upload approved images and documents, **so that** content can reference them safely.

- **Given** a JPG, PNG, WebP, GIF, PDF, DOC, DOCX or TXT file under 10 MB, **when** I upload through `/admin/media` or `POST /api/admin/media/upload`, **then** a `media_objects` record and stored object are created with a checksum.
- **Given** an empty, oversized or disallowed file, **when** I upload, **then** validation fails with a clear message.
- **Given** `visibility=public`, **when** an anonymous visitor requests `/api/media/[...key]`, **then** the file is served with a public cache header.
- **Given** `visibility=private`, **when** an anonymous visitor requests the file, **then** HTTP 401 is returned; a `media:read` user receives it with `private, no-store`.
- **Given** a media record with a safe object key, **when** I verify storage, **then** no path traversal is possible and the original filename is sanitized.
- **Given** an image key used by a gallery or card, **when** the page renders, **then** `resolveMediaImage` produces the correct `/api/media/...` URL.
- **Given** a media record deleted through generic CRUD, **when** the media URL is requested, **then** it returns 404 because the catalog record is gone. Physical object cleanup remains a separately tracked gap.

**Expected evidence:** `/admin/media`, upload API, media serving API, `media`.

### CM-034 — Content governance blocks unverified material

**As a** ministry approver, **I want** the CMS to preserve only approved content, **so that** the site does not publish unverifiable claims.

- **Given** the exact ministry name, **when** content is created or edited, **then** `Annointed Divine Word Ministries International` is preserved.
- **Given** approved contacts, location, vision, mission, languages, service times and programme names, **when** content is reviewed, **then** none are accidentally replaced by sample identity content.
- **Given** leadership names or photos that are not approved, **when** content is published, **then** only pending placeholders appear publicly.
- **Given** unapproved history, beliefs, giving instructions, social links, map pins, payment controls or child-data collection, **when** I review public pages, **then** they are absent.
- **Given** privacy and terms pages, **when** I inspect them, **then** they remain clearly marked as drafts requiring ministry and legal review.

**Expected evidence:** public pages, admin content, site configuration.

### CM-035 — Published content is discoverable through APIs, metadata and sitemap

**As a** visitor or search engine, **I want** published content discoverable and unpublished content hidden, **so that** indexing is accurate.

- **Given** published service pages, ministry pages, events, sermons, devotionals and CMS pages, **when** I open `sitemap.xml`, **then** their canonical URLs are present.
- **Given** unpublished content, **when** I open `sitemap.xml`, **then** its URL is absent.
- **Given** a public content URL, **when** I inspect metadata, **then** it has a unique title, description, canonical URL and Open Graph data.
- **Given** the Open Graph image route, **when** I inspect `/opengraph-image`, **then** it uses the CMS-managed site name/description and `og.logo` when available, and falls back safely to the local approved favicon asset when no database or logo is available.
- **Given** `robots.txt`, **when** I inspect it, **then** `/admin/`, `/member/`, `/api/`, `/prayer` and `/login` are disallowed and the sitemap is referenced.
- **Given** public APIs for site settings, ministries, events, sermons and devotionals, **when** I call them, **then** they return only public or published records.

**Expected evidence:** `/sitemap.xml`, `robots.txt`, page metadata, `/opengraph-image`, public APIs.

### CM-036 — Editor manages reusable content blocks

**As a** content editor, **I want** to manage reusable content blocks, **so that** page copy, headings and calls to action can change without a rebuild.

- **Given** a published `content-blocks` row such as `home.hero`, `ministry.calendar`, `service.next` or `auth.login`, **when** I edit its eyebrow, title, body, summary or primary/secondary CTA, **then** the affected public page shows the new values on refresh.
- **Given** CMS-driven public pages including Home, About, Services, Ministries, Worship, Events, Devotionals, Give, Prayer, Contact, Privacy, Terms, Login, Reset Password and service/ministry detail pages, **when** I edit their relevant content blocks, **then** the page headings, copy and CTAs update without a rebuild.
- **Given** the same row, **when** I change its status to draft or archive it, **then** the section and its CTA disappear from the public page.
- **Given** a database is present, **when** I clear a field on a published block, **then** that field renders empty rather than reverting to the approved seed copy.
- **Given** no database is available, **when** the app resolves a seed key, **then** the approved fallback from `src/lib/cms-bootstrap.ts` is used.
- **Given** a new unique key, **when** I create and publish a block, **then** the generic CMS validates it and records an `admin.create` audit entry.

**Expected evidence:** public pages, `/admin/content-blocks`, `content-blocks`, audit log.

### CM-037 — Editor manages repeatable content items and labels

**As a** content editor, **I want** repeatable items and labels managed in the CMS, **so that** giving funds, core values, gallery placeholders and form wording stay editable.

- **Given** published `content-items` for `give.funds`, `ministry.core-values`, `ministry.gallery-placeholder` or `service.gallery-placeholder`, **when** I add, edit, reorder or archive an item, **then** the public list reflects that change without a rebuild.
- **Given** label-driven content keys such as `layout.labels`, `service.details`, `ministry.details`, `contact.form`, `prayer.form`, `newsletter.form`, `login.form` and `reset.form`, **when** I edit a label body, **then** the matching public label, placeholder or status message changes.
- **Given** ministry/service detail labels such as calendar CTA text, leader badge, testimony labels and gallery labels, **when** I update the relevant `content-items` rows, **then** the detail pages show the new wording.
- **Given** a database is present, **when** I archive an item or clear its label, **then** the item is removed or the label is empty and no seed value is reintroduced.
- **Given** no database is available, **when** a label or repeatable list is requested, **then** the approved seed values are returned.
- **Given** an item whose status is draft or archived, **when** a public page or form renders, **then** it is excluded.

**Expected evidence:** `/give`, `/ministries/[slug]`, `/services/[slug]`, public forms, `content-items`.

### CM-038 — Editor manages media links, YouTube links and brand images

**As a** media editor, **I want** media links managed in the CMS, **so that** YouTube embeds, direct viewing links and brand images can be updated safely.

- **Given** `media-links` keys such as `worship.live-video`, `service.morning-video`, `service.second-video`, `service.deliverance-video` and `youtube.channel`, **when** I change a URL, **then** the relevant player, link or channel reference changes after refresh.
- **Given** a cleared or unsupported video URL, **when** the page renders, **then** no embed is produced and only the approved CMS label or placeholder is shown.
- **Given** `brand.logo` or `og.logo`, **when** I change the URL or image key, **then** header, footer and Open Graph imagery resolve the new approved asset.
- **Given** a local asset path, **when** the Open Graph image is generated, **then** the file is read safely from `public/`; a remote asset is fetched and embedded as image data.
- **Given** no database, a missing media row or an unreachable asset, **when** the Open Graph image is generated, **then** the safe local `favicon-96x96.png` fallback is used without exposing an unapproved identity.
- **Given** an archived media link, **when** the public page renders, **then** that URL, embed or image reference is absent.

**Expected evidence:** `/worship`, `/services/[slug]`, header/footer screenshots, `/opengraph-image`, `media-links`.

### CM-039 — Editor manages navigation, dropdowns and footer links

**As a** content editor, **I want** navigation groups and items managed in the CMS, **so that** primary menus, service and ministry dropdowns, footer columns and legal links stay current.

- **Given** `navigation-items` with scope `primary`, **when** I add, edit, reorder or archive an item, **then** the header menu changes on refresh without a rebuild.
- **Given** parent/child items under Services, **when** I manage Morning, Second, Deliverance, Tuesday Divine Connection and Friday International Altar Service links, **then** the dropdown reflects the CMS labels, order and destinations.
- **Given** the Ministries parent item with dynamic children, **when** a `ministry-pages` row is published or archived, **then** its link appears or disappears in the dropdown with the same styling as other submenu links.
- **Given** `navigation-groups` and footer-scoped `navigation-items`, **when** I add or remove a group, column item or legal link, **then** the footer and legal row change accordingly.
- **Given** an external or new-tab flag, **when** the link renders, **then** it uses a direct anchor with the appropriate `target` and `rel` values.
- **Given** route navigation, **when** I follow a CMS menu link, **then** no smooth-scroll route transition is applied; in-page anchors may still scroll smoothly.
- **Given** a database is present, **when** a primary/footer/legal navigation row is removed or archived, **then** it disappears from the public site rather than reverting to the seed menu.
- **Given** no database, **when** navigation is resolved, **then** the approved seed menu and footer are used.

**Expected evidence:** header and footer on desktop/mobile, `/ministries`, `/services`, `navigation-groups`, `navigation-items`.

### CM-040 — Editor manages the Home hero carousel

**As a** content editor, **I want** the Home hero carousel managed in the CMS, **so that** featured messages, highlights, events and worship imagery can be updated without a rebuild.

- **Given** the published `home.hero-carousel` content block, **when** I set `summary` to `fade` or `slide`, **then** the Home hero uses that transition style (fade in/out or slide left/right) on refresh.
- **Given** the `home.hero-carousel` block, **when** I set `body` to a number of seconds, **then** the carousel auto-scroll interval changes accordingly.
- **Given** published `content-items` with `contentKey` `home.hero-slides`, **when** I open `/`, **then** slides render in `sortOrder` and auto-scroll with a Pause/Play control and manual previous/next controls.
- **Given** the default hero slide (`icon` = `hero`), **when** it renders, **then** it shows the existing hero content and a pastor image placeholder on the right above the "Your next gathering" section; updating the slide image shows the pastor image.
- **Given** a highlights slide (`icon` = `highlights`), **when** it renders, **then** it shows the configured picture and main takeaways (line-separated body text).
- **Given** an events slide (`icon` = `events`), **when** it renders, **then** it shows the configured poster/welcoming image, invitation copy, and upcoming event adverts/details.
- **Given** a worship slide (`icon` = `worship`), **when** it renders, **then** it shows a large image with overlaying worship text.
- **Given** the CMS editor, **when** I add, remove, reorder, archive or edit `home.hero-slides` items (kind/icon, text, links, images), **then** the carousel structure and content update without a rebuild.
- **Given** a database is present, **when** all hero slides are archived/removed or a slide field is cleared, **then** the removed slide/field is absent and no seed fallback is reintroduced.
- **Given** no database, **when** `/` renders, **then** the approved seeded hero carousel (fade transition, 4 default slides) is shown.
- **Given** the live topbar and sticky navbar heights, **when** `/` first renders on desktop or mobile, **then** topbar + navbar + hero carousel equals `100vh`/`100svh`, the navbar stays sticky sitewide, controls remain visible in the first screen, and no slide has internal scrolling.
- **Given** any slide's content is taller than the available carousel stage, **when** the slide renders, **then** its dimensions are compacted and uniformly scaled to fit within the stage without clipping or horizontal overflow, while the CMS slide text, images and order remain unchanged.

**Expected evidence:** `/`, `/admin/content-blocks` (`home.hero-carousel`), `/admin/content-items` (`home.hero-slides`), browser carousel controls, viewport height, no internal slide scrolling and sticky-header checks.

---

## 5. Submission content stories

### CM-041 — Contact submissions are stored safely

**As a** pastor, **I want** contact messages stored as reviewable submissions, **so that** follow-up is possible without exposing private data.

- **Given** a valid contact form with consent, **when** I `POST /api/public/contact`, **then** HTTP 202 is returned and a `contact-submissions` record is stored.
- **Given** a missing name, subject, message or consent, **when** I submit, **then** HTTP 422 is returned.
- **Given** a filled `website` honeypot, **when** I submit, **then** HTTP 202 is returned but no record is stored.
- **Given** more than five submissions in ten minutes from one identifier, **when** I submit again, **then** rate limiting blocks the request.
- **Given** a `contact-submissions` record, **when** viewed without `sensitive:read`, **then** email and phone are redacted; with it, decrypted values are visible.

**Expected evidence:** contact form, API response, `contact-submissions`, rate-limit state.

### CM-042 — Prayer requests are stored confidentially

**As a** pastor, **I want** prayer requests stored with consent and confidentiality, **so that** sensitive care needs are handled carefully.

- **Given** request text, consent and `contactMethod=none`, **when** I submit, **then** HTTP 202 is returned and a `prayer-requests` record is stored.
- **Given** `contactMethod=phone` or `email`, **when** no contact value is supplied, **then** HTTP 422 is returned.
- **Given** `contactMethod=email`, **when** the contact value is not a valid email, **then** HTTP 422 is returned.
- **Given** a stored prayer request, **when** viewed in admin without `sensitive:read`, **then** requester name and contact value are redacted.
- **Given** the public site, **when** I look for prayer request text, **then** it is never rendered publicly.
- **Given** more than three submissions in fifteen minutes, **when** I submit again, **then** rate limiting blocks the request.

**Expected evidence:** prayer form, API response, `prayer-requests`.

### CM-043 — Newsletter subscriptions and unsubscriptions are manageable

**As a** communications editor, **I want** newsletter subscriptions stored and unsubscribe links honoured, **so that** consent records stay accurate.

- **Given** a valid email, **when** I subscribe, **then** a `newsletter-subscriptions` record is stored with consent time, active status and a hashed unsubscribe token.
- **Given** an invalid email, **when** I subscribe, **then** HTTP 422 is returned.
- **Given** an existing email, **when** I subscribe again, **then** the record is reactivated and its token refreshed rather than duplicated.
- **Given** a valid unsubscribe token, **when** I call the unsubscribe endpoint, **then** the record status becomes `unsubscribed`.
- **Given** a missing, invalid or reused token, **when** I unsubscribe, **then** HTTP 400 or 404 is returned.
- **Given** production mode, **when** I subscribe, **then** the raw unsubscribe token is not returned in the API response.

**Expected evidence:** newsletter form, subscribe/unsubscribe APIs, `newsletter-subscriptions`.

### CM-044 — Other submissions are stored and redacted

**As a** ministry administrator, **I want** registrations, applications and counselling records stored in dedicated resources, **so that** each workflow can be reviewed with the right permissions.

- **Given** `event-registrations`, **when** I create, read, update and delete records, **then** CRUD, validation, pagination and audit work; `phone` is redacted without `sensitive:read`.
- **Given** `baptism-applications`, **when** I manage records, **then** `applicant_name` and `contact_value` are redacted without `sensitive:read`.
- **Given** `dedication-applications`, **when** I manage records, **then** `child_name`, `guardian_name` and `guardian_contact` are redacted without `sensitive:read`.
- **Given** `counselling-appointments`, **when** I manage records, **then** `requester_name` and `contact_value` are redacted without `sensitive:read`.
- **Given** `counselling-notes`, **when** a user without `submissions:read` opens it, **then** access is denied; with permission, `body` remains redacted unless `sensitive:read` is present.
- **Given** any submission resource, **when** I inspect the public site, **then** no submitted details are exposed.

**Expected evidence:** admin resources, redaction states, audit entries.

---

## 6. People and access content stories

### CM-050 — Administrator manages users and passwords

**As an** administrator, **I want** to create and update users safely, **so that** staff access is controlled.

- **Given** `users:read/write`, **when** I create a user with a password of at least 12 characters, **then** the password is hashed and never returned by list or detail endpoints.
- **Given** an edit form for a user, **when** I leave the virtual password field blank, **then** the existing password hash remains unchanged.
- **Given** a user `phone`, **when** viewed without `sensitive:read`, **then** it is redacted.
- **Given** a suspended user, **when** they attempt to log in, **then** authentication fails.
- **Given** a user update, **when** it succeeds, **then** an `admin.update` audit entry is written.

**Expected evidence:** `users`, auth endpoints, audit log.

### CM-051 — Administrator manages roles, permissions and assignments

**As an** administrator, **I want** to manage roles and permission assignments, **so that** editors receive only the access they need.

- **Given** `roles:read/write` and `permissions:read/write`, **when** I create or edit roles and permissions, **then** changes persist and validate against declared permission names.
- **Given** `users:read/write`, **when** I assign or remove `user-roles`, **then** the user's `/api/auth/me` permissions update on the next session check.
- **Given** `roles:read/write`, **when** I assign or remove `role-permissions`, **then** role permission expansion changes accordingly.
- **Given** composite IDs for assignment resources, **when** I GET, PATCH and DELETE them, **then** the correct link is targeted.
- **Given** `admin` rather than `super_admin`, **when** I try to write roles, **then** access is denied.

**Expected evidence:** `roles`, `permissions`, `user-roles`, `role-permissions`, `/api/auth/me`.

### CM-052 — Pastor manages member and household records

**As a** pastor, **I want** member and household records protected, **so that** pastoral care data remains confidential.

- **Given** `members:read/write`, **when** I create, edit and delete `members`, **then** CRUD works and `date_of_birth`, `phone`, `email` and `address` are redacted without `sensitive:read`.
- **Given** `households`, **when** I create, edit and delete records, **then** CRUD and audit work.
- **Given** `household-members`, **when** I link a member to a household, **then** the relationship persists and can be removed.
- **Given** an editor without `members:read`, **when** I open member resources, **then** access is denied.

**Expected evidence:** `members`, `households`, `household-members`.

### CM-053 — Coordinator manages enrolments, groups and volunteering

**As a** ministry coordinator, **I want** to manage participation records, **so that** class, group and volunteer data is accurate.

- **Given** `class-enrolments`, **when** I create, edit and delete records, **then** links between members and classes persist.
- **Given** `group-memberships`, **when** I create, edit and delete records, **then** links between members and groups persist.
- **Given** `volunteer-teams`, `volunteer-shifts` and `volunteer-assignments`, **when** I create and edit records, **then** teams, shifts and member assignments persist.
- **Given** a deleted team or shift that still has assignments, **when** I inspect the behaviour, **then** the result matches the database foreign-key rules and no orphaned assignment renders.

**Expected evidence:** the five participation resources, admin lists, audit log.

---

## 7. Finance, operations and audit stories

### CM-060 — Finance administrator manages finance records

**As a** finance administrator, **I want** funds, donations and receipts managed in restricted resources, **so that** financial data is not exposed publicly.

- **Given** `finance:read/write`, **when** I create, edit and delete `funds`, `pledges`, `donations`, `payment-transactions`, `receipts` and `refunds`, **then** CRUD, validation, pagination and audit work.
- **Given** `donations.donor_name`, **when** viewed without `sensitive:read`, **then** it is redacted.
- **Given** a user without `finance:read`, **when** I open any finance resource, **then** access is denied.
- **Given** the public site, **when** I inspect Giving, **then** no unapproved account numbers, mobile-money details or payment controls are present.

**Expected evidence:** finance resources, redaction states, `/give`.

### CM-061 — Operations administrator manages facilities

**As an** operations administrator, **I want** facility resources and bookings maintained, **so that** shared spaces are scheduled accurately.

- **Given** `operations:read/write`, **when** I create, edit and delete `facility-resources`, **then** records persist.
- **Given** `facility-bookings`, **when** I create, edit and delete bookings, **then** resource, time and status values validate correctly.
- **Given** overlapping or invalid booking data, **when** I save, **then** validation behaviour is consistent with the schema.
- **Given** a user without `operations:read`, **when** I open these resources, **then** access is denied.

**Expected evidence:** facility resources, facility bookings, audit log.

### CM-062 — Operations administrator manages notifications and jobs

**As an** operations administrator, **I want** notification preferences, logs and jobs managed, **so that** background work and communication settings remain reviewable.

- **Given** `operations:read/write`, **when** I create, edit and delete `notification-preferences`, `notification-logs` and `jobs`, **then** CRUD, search, pagination and audit work.
- **Given** a notification log, **when** I inspect it, **then** its delivery status and timestamps are readable.
- **Given** a job record, **when** I update its status, **then** the change persists.
- **Given** a user without `operations:read`, **when** I open these resources, **then** access is denied.

**Expected evidence:** the three operations resources.

### CM-063 — Auditor reviews activity without modifying it

**As an** auditor, **I want** to review administrative activity, **so that** I can confirm who changed published content.

- **Given** `audit:read`, **when** I open `/admin/audit-logs`, **then** actions, resource types, resource IDs, timestamps and metadata are visible.
- **Given** `sensitive:read`, **when** I view an audit row, **then** the decrypted client IP is visible; without it, the value is redacted.
- **Given** any attempt to create, edit or delete an audit row, **when** it is made, **then** it fails as read-only.
- **Given** a content change made during another story, **when** I refresh the audit log, **then** the matching action appears.

**Expected evidence:** `audit-logs`, admin audit page.

---

## 8. Cross-cutting release regression

Run these after any content-management change:

1. `npm run typecheck`
2. `npm run lint`
3. `npm test`
4. `npm run db:verify`
5. `npm run build`
6. General smoke suite: `adwmi-smoke.mjs` — expected 72/72 checks
7. Ministry/service smoke suite: `adwmi-ministry-smoke.mjs` — expected 92/92 checks
8. Browser checks at `http://localhost:3000` for:
   - Ministry section order and background difference
   - Ministry core values placeholders
   - Ministry leadership and service community-voices auto-scroll cards
   - 3×3 auto-scrolling galleries with working Pause controls
   - No console errors

A story passes only when the UI, API, database state, public surface and audit entry agree with the stated expected evidence.
