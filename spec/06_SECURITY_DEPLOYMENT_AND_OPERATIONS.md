# Security, deployment and operations specification

## 1. Security baseline

-   HTTPS everywhere.
-   SSH key authentication; disable password SSH login where
    operationally possible.
-   Firewall: expose only SSH (restricted by source where possible),
    HTTP and HTTPS.
-   PostgreSQL must not be publicly reachable.
-   Run containers as non-root.
-   Keep OS, Node.js, dependencies and container images patched.
-   Use secret management/environment variables; never commit secrets.
-   Enforce server-side authorization for all protected actions.
-   Validate and sanitize user input.
-   Apply CSRF protection appropriate to authentication and request
    architecture.
-   Use secure cookies and appropriate security headers.
-   Apply rate limits to login, password reset, contact, prayer and
    newsletter forms.
-   Add bot/spam protection to public forms.
-   Back up and test restores.
-   Maintain an incident-response contact and process.

## 2. Sensitive data controls

Prayer requests and counselling information are sensitive: - Separate
permissions from general member administration. - Restrict access to
assigned care staff. - Record access and status changes in audit logs. -
Do not include sensitive content in logs, analytics, emails or SMS. -
Define retention and deletion policy with leadership and privacy/legal
guidance. - Use encryption at rest for sensitive notes where feasible,
with key management outside the database. - Provide a clear privacy
notice and consent mechanism.

Children's records: - Do not launch child check-in or child profile
collection until guardian consent, safeguarding, authorized pickup and
incident handling are approved. - Collect minimum necessary
information. - Restrict records to approved children's ministry staff
and guardians as policy allows.

Financial records: - Never store PAN/card number, CVV or card
authentication secrets. - Use provider-hosted checkout/tokenization. -
Separate finance permissions. - Use immutable audit trail for changes
and approvals. - Require dual approval for refunds or high-risk
adjustments if ministry policy requires it. - Reconcile internal records
with provider settlements.

## 3. Uganda privacy and compliance

Before launch, the ministry should obtain appropriate advice on Uganda's
Data Protection and Privacy Act and applicable regulations, including
obligations relating to data-controller/data-processor registration,
lawful processing, consent, security, retention, data-subject rights and
cross-border processing.

Document: - What personal data is collected and why. - Who can access
each category. - Where data and backups are hosted. - Third-party
processors and international transfers. - Retention and deletion
periods. - How people exercise privacy rights. - Incident/breach
escalation procedure.

Do not represent the website as legally compliant solely because
technical controls have been implemented. Obtain review by an
appropriately qualified local adviser.

## 4. Docker Compose services

Initial services: - `web`: Next.js production application. - `db`:
PostgreSQL. - `nginx`: reverse proxy and TLS termination.

Optional: - `backup`: scheduled database/object backup job, or host cron
invoking a controlled script.

Do not expose PostgreSQL port to the public host. Use internal Docker
network. Persist database data in a named volume or dedicated host path
with correct ownership and backup coverage.

## 5. Deployment sequence

1.  Provision supported Ubuntu LTS VPS and non-root deployment user.
2.  Configure SSH keys, firewall and automatic security updates.
3.  Install Docker Engine and Compose plugin from official repository.
4.  Configure DNS A/AAAA records.
5.  Create production secrets outside source control.
6.  Configure persistent PostgreSQL volume.
7.  Deploy database and run migrations.
8.  Deploy Next.js application.
9.  Configure Nginx reverse proxy and TLS.
10. Configure external email and object storage.
11. Test public pages, forms, authentication, admin permissions and
    backups.
12. Configure monitoring and alert destinations.
13. Conduct security and performance checks.
14. Obtain content and operational sign-off before public launch.

## 6. Backups and recovery

Minimum: - Daily encrypted PostgreSQL backup to off-server storage. -
Back up uploaded object storage or use provider versioning/lifecycle
controls. - Keep a sensible retention set, for example daily, weekly and
monthly copies, adjusted to cost and policy. - Alert on backup failure
and stale backup age. - Test restore at least quarterly and before major
upgrades. - Document RPO and RTO with ministry leadership. - Do not
store the only backup on the same VPS.

## 7. Monitoring

Monitor: - CPU and memory pressure. - Disk use and inode use. -
PostgreSQL availability and connection count. - Application HTTP errors
and response latency. - TLS certificate expiry. - Backup completion and
restore test date. - Object storage usage. - Payment webhook
failure/retry queue. - Email delivery failures.

Avoid installing a large monitoring stack on the 4GB VPS. Use host
metrics and a lightweight external uptime/alerting service initially.

## 8. Updates and rollback

-   Use CI to run lint, typecheck, unit tests and build.
-   Build production artifacts outside the live VPS where possible.
-   Deploy immutable tagged images.
-   Back up database before schema-changing release.
-   Use backward-compatible migrations where practical.
-   Keep previous image tag for rollback.
-   Do not automatically roll back a database migration unless a tested
    rollback plan exists.
-   Document deployment and rollback commands in repository operations
    docs.

## 9. Initial VPS sizing guidance

A 4GB RAM VPS is a reasonable starting point for a modest traffic public
website and early-stage administration platform, not a guarantee for all
traffic or video workloads.

Recommended: - 2 vCPU minimum (more if affordable). - 4GB RAM. -
60--100GB SSD/NVMe depending on media and logs. - Separate off-server
backup storage. - Swap as emergency headroom, not normal operating
memory. - External video hosting and object storage.

Do not serve livestream video or large sermon video files from this VPS.

## 10. Operational ownership

Assign named ministry owners for: - Content publishing. - Finance and
reconciliation. - Member data. - Pastoral care. - Children's
safeguarding. - System administration. - Privacy requests and incident
escalation.

Technology cannot replace clear organizational ownership and approval
processes.
