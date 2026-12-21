# API and integration specification

## 1. API principles

-   Use Next.js Route Handlers for external HTTP endpoints and server
    actions for appropriate first-party form workflows.
-   Validate all inputs on the server using Zod.
-   Apply authorization checks inside every protected handler/service.
-   Use consistent JSON error structures.
-   Rate-limit public submission endpoints.
-   Never trust client-provided user IDs, roles, payment statuses or
    prices.
-   Keep provider secrets server-side.
-   Version external APIs if a public integration is later offered.

Suggested error response:

``` json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please review the submitted information.",
    "details": []
  }
}
```

## 2. Public endpoints (illustrative)

-   `GET /api/public/site-settings` --- only approved public settings.
-   `GET /api/public/events` --- published events.
-   `GET /api/public/events/:slug` --- event details.
-   `GET /api/public/sermons` --- published sermon list and filters.
-   `GET /api/public/sermons/:slug` --- published sermon details.
-   `GET /api/public/ministries` --- published ministries.
-   `POST /api/public/contact` --- validated contact submission.
-   `POST /api/public/prayer-requests` --- private request intake with
    consent.
-   `POST /api/public/newsletter/subscribe` --- opt-in subscription.

Do not expose internal IDs or private fields unnecessarily. Public
responses should be explicitly shaped, not raw database rows.

## 3. Admin endpoints (illustrative)

-   `GET/POST /api/admin/pages`
-   `PATCH/DELETE /api/admin/pages/:id`
-   `GET/POST /api/admin/events`
-   `PATCH/DELETE /api/admin/events/:id`
-   `GET/POST /api/admin/sermons`
-   `PATCH/DELETE /api/admin/sermons/:id`
-   `GET/POST /api/admin/ministries`
-   `GET/PATCH /api/admin/site-settings`
-   `GET/PATCH /api/admin/contact-submissions/:id`
-   `GET/PATCH /api/admin/prayer-requests/:id`

Every endpoint must enforce permission-specific access. Deletion should
normally archive content rather than permanently erase records.

## 4. Authentication and sessions

-   Use a maintained authentication library.
-   Support email/password or another approved login method.
-   Verify email before enabling sensitive account actions.
-   Require strong password hashing using the library's supported modern
    algorithm.
-   Use secure, HTTP-only, SameSite cookies and HTTPS.
-   Rotate session identifiers after login and privilege changes.
-   Provide logout and session revocation.
-   Add multi-factor authentication for administrators and finance roles
    where feasible.
-   Implement password reset with short-lived, single-use tokens.
-   Do not reveal whether an email address exists during password-reset
    requests.

## 5. Payment gateway boundary

Keep provider-specific code behind a `PaymentProvider` interface: -
`createPaymentIntent(...)` - `verifyPayment(...)` -
`verifyWebhook(...)` - `requestRefund(...)` (only if provider and
finance policy support it)

Initial candidates for Uganda evaluation: - Pesapal. - Flutterwave.

Selection must be based on merchant onboarding, supported Uganda payment
methods, fees, settlement timing, refunds, webhook documentation,
support and reconciliation requirements.

Payment flow: 1. Authenticated or guest donor submits amount, currency
and fund designation. 2. Server validates amount, currency, active fund
and donor consent. 3. Server creates pending donation and transaction
records. 4. Server creates provider checkout/payment request. 5. Browser
is redirected or shown provider checkout. 6. Provider sends webhook. 7.
Server verifies webhook signature/authenticity and verifies transaction
status with provider where supported. 8. Server performs idempotent
database transaction to update payment and donation. 9. Receipt is
generated and notification queued. 10. Finance team can reconcile
provider settlement with internal records.

Browser return URL is not proof of payment. Never accept a client-side
`success=true` flag as authoritative.

## 6. Email and SMS

Email: - Use a transactional email provider. - Keep templates
version-controlled. - Log delivery status and provider message ID, not
sensitive message contents. - Include unsubscribe for
newsletters/marketing.

SMS: - Choose an Uganda-capable provider after testing sender ID
registration, delivery reports, cost and opt-in rules. - SMS should be
optional for general announcements and carefully controlled for
sensitive pastoral information. - Never send prayer/counselling details
in SMS.

## 7. Video and livestream

-   Embed YouTube or another managed platform.
-   Store video IDs/URLs and metadata, not video binaries.
-   Validate allowed video hosts before rendering embeds.
-   Use privacy-enhanced embed options where supported.
-   Provide a fallback link if embedding is blocked.

## 8. Object storage

-   Use an S3-compatible provider for image, PDF and document uploads.
-   Store bucket/object key, original filename, MIME type, size,
    uploader and created timestamp in the database.
-   Use signed URLs for private files.
-   Publicly accessible media should be explicitly marked public.
-   Apply upload size limits and MIME/content validation.
-   Do not accept executable files.

## 9. Calendar

Initially provide downloadable `.ics` event files and calendar links.
Full Google Calendar synchronization can be added only if required and
approved.

## 10. Observability

-   Structured server logs with request ID.
-   Redact credentials, tokens, payment payload secrets and private
    prayer/counselling content.
-   Capture application errors with a lightweight external
    error-monitoring service if budget permits.
-   Health endpoint should reveal only minimal operational status and
    must not expose secrets or database diagnostics publicly.
-   Monitor CPU, RAM, disk, database size, backup age and TLS expiry.
