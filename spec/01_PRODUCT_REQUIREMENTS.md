# Product requirements specification

## 1. Product vision

Build a modern, mobile-first digital headquarters for Annointed Divine
Word Ministries International. The platform must support evangelism,
public information, worship resources, member engagement, giving and
ministry administration.

The product has two connected surfaces: 1. Public website for visitors,
members and partners. 2. Secure administration/member application,
progressively activated by role and module.

## 2. Objectives

-   Clearly communicate the ministry's identity, vision, mission,
    location and programmes.
-   Make service information and ministry activities easy to find on
    mobile devices.
-   Publish sermons, livestreams, devotionals and announcements.
-   Provide clear pathways to give, request prayer, contact the ministry
    and register interest.
-   Establish a secure foundation for member accounts, financial records
    and ministry operations.
-   Be manageable on a 4GB RAM VPS without unnecessary infrastructure.

## 3. User groups

### Public visitors

Can browse public pages, view events and sermons, watch embedded
livestreams, submit visitor/contact/prayer forms and access the giving
information page.

### Registered members

Future member portal access to personal profile, household details,
giving statements, pledges, events, groups, classes and volunteer
commitments.

### Content editor

Can manage pages, announcements, events, sermons and devotional content,
subject to permissions.

### Ministry leader

Can manage approved content and rosters for assigned
ministry/departments only.

### Finance officer

Can access giving transactions, designations, pledges, receipts and
financial reports. Must not automatically receive access to counselling
or private prayer details.

### Pastor/care team

Can access prayer and counselling requests assigned to them. Access must
be restricted and audited.

### Membership administrator

Can manage member profiles, household relationships, membership status
and attendance.

### System administrator

Can manage configuration, accounts, roles, permissions, audit records
and system health. Sensitive data access should still be
permission-controlled and audited.

## 4. Public information architecture

Primary navigation: - Home - About - Our Story - Vision & Mission -
Leadership (publish only approved names/biographies) - What We Believe
(content supplied and approved by ministry) - Ministries - Youth -
Children - Worship - Prayer - Outreach / Missions (confirm active
departments) - Worship - Watch Live - Sermons - Bible Study -
Devotionals - Events - Give - Prayer & Care - Contact - Member Login

Header should include a prominent `Give` action and a clear `Watch Live`
action when a broadcast is active.

## 5. Required public pages

### Home

-   Hero section with ministry name, concise welcome statement and
    primary actions.
-   Service times summary.
-   Vision and mission introduction.
-   Featured livestream or latest sermon.
-   Ministry cards.
-   Upcoming events.
-   Giving call-to-action.
-   Prayer request call-to-action.
-   Location/contact summary.
-   Footer with navigation, contact information, social links and
    newsletter opt-in.

### About

-   Ministry introduction.
-   Vision and mission exactly as approved.
-   Beliefs, history and leadership content only after supplied/approved
    by ministry.
-   Do not invent founding dates, leaders, credentials, doctrinal
    statements or branch locations.

### Ministries

-   Configurable ministry listing.
-   Each ministry page may include description, leader contact (if
    approved), meeting schedule, images and join-interest form.
-   Initial known activities: Youth Games and Children Hub. Confirm
    whether these are formal ministry departments.

### Worship

-   Live video embed configured by an administrator.
-   Sermon archive with title, preacher, date, scripture reference,
    topic/tags, video/audio URL and notes/download attachment.
-   Search and filter by topic, scripture, preacher and date.
-   Embed third-party video rather than transcoding/streaming from the
    VPS.

### Events

-   Event listing and detail pages.
-   Date/time, venue, description, organizer contact, registration
    status and external registration URL or native registration form.
-   Ticket payments and seat limits are later-phase capabilities.

### Give

-   Explain giving categories and approved giving channels.
-   Categories should be configurable (tithe, offering, missions,
    building, benevolence, other).
-   Initial release may show verified offline payment instructions only.
-   Online payment must be activated only after provider integration and
    financial controls are accepted.
-   Never publish personal payment numbers or bank details without
    explicit authorization.

### Prayer & Care

-   Private request form with clear consent and privacy notice.
-   Request category, preferred contact method, optional contact details
    and message.
-   Explain that submissions are routed to authorized care personnel,
    not publicly displayed.
-   Do not promise emergency response or 24/7 monitoring unless the
    ministry provides it.

### Contact

-   Display approved phone numbers, email and address.
-   Contact form with spam protection and consent.
-   Map link/embed only after exact location is verified.
-   Include service schedule.

### Legal pages

-   Privacy notice.
-   Cookie notice where applicable.
-   Terms of use.
-   Giving/refund policy.
-   Safeguarding/contact policy if the ministry provides approved
    content.

## 6. Administration foundation

Provide a protected `/admin` area with: - Dashboard overview. -
Page/content management. - Events management. - Sermon/media
management. - Ministry management. - Service schedule management. -
Contact/prayer submission queue with restricted access. - User, role and
permission management. - Site settings and brand assets. - Audit log
viewer.

Use granular permissions, not only broad role names. A user can hold
more than one role. Enforce permissions server-side for every protected
operation.

## 7. Future modules (designed for extension)

### Membership

Member registration, profile, household, membership status, attendance,
membership applications and transfer records.

### Giving and finance

One-time/recurring donations, payment provider integration, payment
verification, fund designations, receipts, annual statements, pledge
commitments, refunds/reversals, reconciliation and exports.

### Classes and groups

Class catalogue, enrolment, meeting links, reading plans, attendance and
class leader access.

### Volunteer scheduling

Teams, roles, shifts, rosters, availability, swap requests and calendar
export.

### Children's ministry

Child profiles, guardian relationships, consent, secure check-in/out,
authorized pickup list and incident workflow. Do not collect child data
until safeguarding rules and consent processes are approved.

### Pastoral care

Private prayer requests, counselling intake, appointment requests,
assignment, status and restricted notes. Separate sensitive counselling
notes from ordinary member notes.

### Facilities

Room/equipment inventory, booking requests, approval workflow and
calendar view.

### Communications

Opt-in newsletter, SMS notifications, ministry-specific subscriptions,
delivery logs, unsubscribe and consent records.

## 8. Non-functional requirements

-   Responsive from 360px mobile width through desktop.
-   Good performance on typical mobile networks.
-   Server-render public pages where appropriate for SEO and initial
    load.
-   WCAG 2.2 AA target for key journeys.
-   Search-engine metadata, sitemap, robots rules and social preview
    metadata.
-   Secure password handling and session management.
-   Automated database backups and tested restore procedure.
-   Clear audit trail for financial and sensitive administrative
    actions.
-   All dates stored in UTC; display in `Africa/Kampala`.
-   Default currency UGX; store currency per transaction for future
    international gifts.
-   No secrets in source control or client-side bundles.

## 9. Content and launch dependencies

The ministry must supply/approve: - Official spelling and logo
artwork. - Final service times (resolve overlapping Sunday times). -
Confirmed programme names and descriptions. - Leadership names, titles,
photographs and biographies. - Statement of faith / beliefs. - Social
media URLs. - Verified giving channels and refund policy. - Privacy
contact and data-retention policy. - Safeguarding and children's
check-in procedures.
