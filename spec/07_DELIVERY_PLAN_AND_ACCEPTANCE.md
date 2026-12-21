# Delivery plan, QA and acceptance criteria

## 1. Delivery phases

### Phase 0 --- Discovery and confirmation

-   Confirm official ministry name spelling.
-   Confirm logo source file and brand assets.
-   Confirm Sunday service schedule and Monday programme wording.
-   Confirm leadership and ministry content.
-   Confirm domain, hosting owner and email sender.
-   Approve privacy, safeguarding and giving policies.

**Exit:** Approved content inventory, scope and technical environment.

### Phase 1 --- Project foundation

-   Repository and branching strategy.
-   Next.js, TypeScript and Tailwind setup.
-   PostgreSQL and Drizzle setup.
-   Migrations and seed process.
-   Authentication and permission foundation.
-   Shared layout, header, footer and design tokens.
-   CI lint/typecheck/test/build.

**Exit:** Staging app deploys reliably and database migrations run.

### Phase 2 --- Public website

-   Homepage.
-   About, vision and mission.
-   Ministries.
-   Service schedule.
-   Events.
-   Worship/sermon listing.
-   Give information page.
-   Prayer and contact forms.
-   SEO, sitemap and social metadata.

**Exit:** Public pages approved on mobile and desktop.

### Phase 3 --- Administration foundation

-   Admin login and role-based access.
-   Dashboard shell.
-   Page/content editor.
-   Ministry, service schedule and event management.
-   Sermon/media management.
-   Contact and prayer request queues with restricted access.
-   Audit log.

**Exit:** Authorized staff can manage public content without developer
intervention.

### Phase 4 --- Member platform

-   Member registration and verification.
-   Member profile and household records.
-   Membership status.
-   Attendance and event registrations.
-   Classes, groups and volunteer modules.

**Exit:** Member journeys and permissions pass acceptance tests.

### Phase 5 --- Giving and communications

-   Payment provider selection and merchant onboarding.
-   Giving funds and donation flow.
-   Webhook verification and reconciliation.
-   Receipts and giving statements.
-   Email/SMS opt-in and delivery.
-   Pledge management.

**Exit:** Finance team signs off test transactions, settlement
reconciliation and refund workflow before live payments.

### Phase 6 --- Care, safeguarding and launch

-   Counselling workflow and restricted notes.
-   Baptism/dedication forms.
-   Facility booking.
-   Children's check-in only after safeguarding approval.
-   Security review, restore test, load test and user training.
-   Production launch and handover.

## 2. Testing requirements

### Functional

-   All public navigation links work.
-   Forms validate and provide clear confirmation/error states.
-   Admin content can be drafted, previewed, published and archived.
-   Role permissions are enforced server-side.
-   Private requests cannot be accessed by public users or unauthorized
    staff.
-   Dates display in Africa/Kampala.
-   Event and sermon search/filter behave correctly.

### Responsive

Test 360px, 390px, 768px, 1024px and 1440px viewports.

### Accessibility

-   Keyboard-only navigation.
-   Visible focus.
-   Labels and validation messages.
-   Contrast checks.
-   Screen-reader landmarks.
-   Reduced-motion behaviour.

### Security

-   Unauthorized API access tests.
-   Session expiration/revocation.
-   CSRF and rate-limit checks.
-   Upload validation.
-   Secret leakage scan.
-   Dependency and container image scan.
-   Backup encryption and restore test.

### Performance

-   Lighthouse review on key public pages.
-   Test on throttled mobile network.
-   Optimize images and fonts.
-   Confirm public pages do not trigger unnecessary database queries.
-   Conduct a modest concurrency/load test representative of expected
    use.
-   Confirm memory remains within the VPS budget during peak test.

## 3. Definition of done

A feature is complete only when: - Requirements and acceptance criteria
are met. - UI works on mobile and desktop. - Server-side validation and
authorization are implemented. - Loading, empty, success and error
states exist. - Automated tests cover important logic. - No secrets or
sensitive information are exposed. - Relevant documentation is
updated. - The feature has been tested in staging. - Ministry owner has
approved the user journey/content where required.

## 4. Handover deliverables

Development team must provide: - Source repository and access
ownership. - Architecture and database diagrams. - Database schema and
migration history. - `.env.example` with placeholders. - Docker Compose
and deployment instructions. - Backup and restore instructions. - Admin
user guide. - Content publishing guide. - Payment reconciliation guide
when payments are enabled. - Security and incident response notes. -
List of third-party services, owners, costs and renewal dates. -
Production and staging URLs. - Credentials transferred securely (never
embedded in this document).

## 5. Launch checklist

-   [ ] Official name and logo approved.
-   [ ] Service times and programme wording confirmed.
-   [ ] Contact numbers and email verified.
-   [ ] Address and map pin verified.
-   [ ] Leadership and ministry content approved.
-   [ ] Privacy notice and terms reviewed.
-   [ ] Admin roles assigned.
-   [ ] Backup and restore tested.
-   [ ] TLS and domain verified.
-   [ ] Mobile and accessibility checks passed.
-   [ ] Forms tested end-to-end.
-   [ ] Payment flow disabled until finance sign-off.
-   [ ] Staff trained.
-   [ ] Incident contact and ownership documented.
