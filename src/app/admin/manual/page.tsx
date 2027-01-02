import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Content editing manual",
  robots: { index: false, follow: false },
};

type Section = {
  id: string;
  title: string;
  audience?: string;
  body: ReactNode;
};

function ManualSection({ id, title, audience, body }: Section) {
  return (
    <section id={id} className="scroll-mt-24 rounded-xl border border-line bg-white p-6 shadow-card sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold text-navy">{title}</h2>
        {audience ? (
          <span className="rounded-full bg-ivory px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
            {audience}
          </span>
        ) : null}
      </div>
      <div className="mt-4 space-y-4 text-sm leading-7 text-navy/85">{body}</div>
    </section>
  );
}

function A({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http");
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-2 hover:decoration-burgundy">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className="font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-2 hover:decoration-burgundy">
      {children}
    </Link>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-ivory px-1.5 py-0.5 font-mono text-[12px] text-navy">{children}</code>;
}

function Field({ name, note }: { name: string; note: ReactNode }) {
  return (
    <li>
      <span className="font-semibold text-navy">{name}:</span> {note}
    </li>
  );
}

const toc = [
  { id: "access", label: "Access & roles" },
  { id: "basics", label: "How editing works" },
  { id: "branding", label: "Branding, contact & site settings" },
  { id: "typography", label: "Fonts & typography" },
  { id: "home", label: "Home page" },
  { id: "about", label: "About page" },
  { id: "services", label: "Services & service pages" },
  { id: "ministries", label: "Ministries & ministry pages" },
  { id: "events", label: "Events & registrations" },
  { id: "event-registrations", label: "Event registrations & export" },
  { id: "worship", label: "Worship / live / sermons" },
  { id: "devotionals", label: "Devotionals" },
  { id: "giving", label: "Giving page" },
  { id: "prayer-contact", label: "Prayer & contact submissions" },
  { id: "navigation", label: "Navigation menus" },
  { id: "media", label: "Media library & images" },
  { id: "people", label: "People, users & access" },
  { id: "operations", label: "Care, finance & operations records" },
  { id: "publishing", label: "Publishing, status & safety notes" },
];

export default function AdminManualPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-line bg-white p-6 shadow-card sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Administration guide</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-navy sm:text-4xl">Website content editing manual</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
          This page explains where every public website content is managed in the admin area, which fields to edit,
          and how changes appear on the site. It is for authorised ministry administrators only.
        </p>
        <div className="mt-5 rounded-lg border border-gold/30 bg-gold-pale px-4 py-3 text-xs leading-6 text-navy">
          General rule: edit only approved ministry information. Do not publish unverified history, doctrine, leader
          profiles, payment instructions, social links, map pins, or personal/sensitive data publicly.
        </div>

        <nav aria-label="Manual sections" className="mt-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">On this page</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {toc.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="text-sm font-semibold text-navy hover:text-burgundy">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <ManualSection
        id="access"
        title="Access & roles"
        audience="All admins"
        body={
          <>
            <p>
              Sign in at <A href="/login">/login</A> with an authorised ministry account. After sign-in you are taken to the{" "}
              <A href="/admin">Admin dashboard</A>. The sidebar groups available areas (Website, Care &amp; submissions, People,
              Finance &amp; operations). You only see areas your role has permission to read.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Use <span className="font-semibold">Sign out</span> (top-right header) when finished, especially on shared devices.</li>
              <li>If you see â€œnot foundâ€ or a permission error, your role does not have access to that record type.</li>
              <li>Password reset is available at <A href="/reset-password">/reset-password</A> (when configured for the environment).</li>
            </ul>
          </>
        }
      />

      <ManualSection
        id="basics"
        title="How editing works"
        audience="All admins"
        body={
          <>
            <p>Most content is edited through admin resource pages (list &rarr; create/edit record):</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Open a resource from the sidebar or dashboard (for example <A href="/admin/events">Events</A>).</li>
              <li>Click <span className="font-semibold">New record</span> to create, or click a record row / ID to edit.</li>
              <li>Fill the form and click <span className="font-semibold">Save</span>. Use <span className="font-semibold">Delete</span> only when a record should be removed.</li>
              <li>Status/dropdown fields show allowed values. Date/time fields use your device&apos;s date-time picker; values are stored by the system.</li>
              <li>
                <span className="font-semibold">Created by / Updated by</span> are set automatically from the signed-in admin account and are not manual form fields.
              </li>
              <li>
                Image/media fields usually store a media key/path (for example <Code>imageKey</Code>). Upload the file in{" "}
                <A href="/admin/media">Media library</A> first, then copy/reference its key where needed (see Media section).
              </li>
            </ul>
            <p>
              Some website text is stored as <span className="font-semibold">Content blocks</span> (a named page section) with optional{" "}
              <span className="font-semibold">Content items</span> (rows under that block). Editing the right block updates the matching website section.
            </p>
          </>
        }
      />

      <ManualSection
        id="branding"
        title="Branding, contact & site settings"
        audience="Website / Settings"
        body={
          <>
            <p>
              Go to <A href="/admin/site-settings">Site settings</A>. Each setting is a key/value record. Edit the{" "}
              <Code>settingValue</Code> (and keep the key unchanged unless you know it is needed).
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="organization" note="JSON object holding official ministry details: name, shortName, email, phones (array), address, city, timezone, currency. These feed site profile/contact/footer details." />
              <Field name="description" note="Short ministry description used in metadata/profile." />
              <Field name="languages" note="Array of languages (e.g. English, Luganda, Kiswahili)." />
              <Field name="vision / mission / timezoneLabel" note="Vision statement, mission statement, and time zone label shown on public pages." />
              <Field name="Header/footer logo & brand name" note={<>Logo is managed in <A href="/admin/media-links">Media links</A> (key <Code>brand.logo</Code> — set its URL to the uploaded image URL or media path). Header/footer brand name lines come from content block <Code>layout.footer-intro</Code> (title and summary).</>} />
              <Field name="Public website URL / QR domain (APP_URL)" note="QR codes and public share links use the APP_URL value from the server .env file (for example https://yourdomain.org), NOT a Site settings row. APP_URL must be set to the real https:// domain on the VPS and PM2 restarted (deploy.sh). There is no publicSiteUrl Site settings key." />
              <Field name="typography" note="Managed by the Fonts & Typography screen (see below) - avoid hand-editing unless necessary." />
            </ul>
            <p className="text-muted">
              Important: do not add unapproved social accounts, payment details, or map pins. Keep contact details aligned with approved ministry information.
            </p>
          </>
        }
      />

      <ManualSection
        id="typography"
        title="Fonts & typography"
        audience="Website / Settings"
        body={
          <>
            <p>
              Go to <A href="/admin/typography">Fonts &amp; typography</A>. This controls the public website font families for:
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li><span className="font-semibold">Body text</span> - paragraphs and general content.</li>
              <li><span className="font-semibold">Headings</span> - H1-H6 / display headings.</li>
              <li><span className="font-semibold">Navigation</span> - header/footer/menu links.</li>
              <li><span className="font-semibold">Buttons</span> - button and call-to-action labels.</li>
            </ul>
            <p>
              Choose a font per role and click <span className="font-semibold">Save typography</span>. Changes apply across public pages after save.
              Fonts are self-hosted by the website (no third-party font server). Code/JSON/QR/monospace values keep their monospace styling for readability.
            </p>
          </>
        }
      />

      <ManualSection
        id="home"
        title="Home page"
        audience="Website"
        body={
          <>
            <p>The home page is composed of editable content blocks and a few record lists.</p>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Hero carousel slides (one image per slide)" note={<>Edit <A href="/admin/content-items">Content items</A> with <Code>contentKey = home.hero-slides</Code>. Each item controls one slide: label/eyebrow, title, body, value/caption, link (<Code>href</Code>), and image. Order by <Code>sortOrder</Code>. The image displays on the right side of the slide (scaled to full carousel height) with a readability fade over it; content stays on the left. Recommended: first slide = pastor photo, second = recent highlight photo, then event/worship/other images.</>} />
              <Field name="Hero carousel behaviour" note={<>Edit <A href="/admin/content-blocks">Content block</A> key <Code>home.hero-carousel</Code>. Summary controls transition (<Code>fade</Code> or <Code>slide</Code>); Body controls auto-scroll seconds (number).</>} />
              <Field name="Hero main text/buttons (first slide defaults)" note={<>Block <Code>home.hero</Code> provides fallback/main hero text and the primary/secondary buttons shown on the first (hero) slide. The first slide’s own content item can override label/title/body/value.</>} />
              <Field name="Service times preview" note={<>Block <Code>home.services</Code> for section heading/text. The actual times shown come from published <A href="/admin/service-schedules">Service schedules</A> (Sunday services).</>} />
              <Field name="Vision & mission" note={<>Block <Code>home.vision-mission</Code> and the vision/mission values come from approved site profile/content settings used by the site.</>} />
              <Field name="Watch & listen / Worship promo" note={<>Block <Code>home.worship</Code>. Empty/offline state text uses <Code>home.worship-empty</Code>.</>} />
              <Field name="Ministries preview" note={<>Block <Code>home.ministries</Code> for heading/text. Cards come from published <A href="/admin/ministries">Ministries</A> records.</>} />
              <Field name="Events preview" note={<>Block <Code>home.events</Code> for heading/text. Empty state: <Code>home.events-empty</Code>. Event cards come from published upcoming <A href="/admin/events">Events</A>.</>} />
              <Field name="Study / devotionals promo" note={<>Blocks <Code>home.study</Code> and <Code>home.study-details</Code>.</>} />
              <Field name="Giving promo" note={<>Block <Code>home.give</Code>. Giving category labels shown on home: <A href="/admin/content-items">Content items</A> with <Code>contentKey = home.give-categories</Code>.</>} />
              <Field name="Prayer section" note={<>Blocks <Code>home.prayer</Code> and <Code>home.prayer-note</Code>. The form submits to Prayer requests (see Prayer &amp; contact section).</>} />
              <Field name="Location / visit" note={<>Blocks <Code>home.location</Code> and <Code>home.location-note</Code>. Keep location details verified.</>} />
            </ul>
            <p className="text-muted">To find a block quickly: open <A href="/admin/content-blocks">Content blocks</A> and search by key (for example <Code>home.hero</Code>).</p>
          </>
        }
      />

      <ManualSection
        id="about"
        title="About page"
        audience="Website"
        body={
          <>
            <p>Edit <A href="/admin/content-blocks">Content blocks</A> for the About page:</p>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="about.hero" note="Hero eyebrow/title/intro text." />
              <Field name="about.who" note="Who we are section." />
              <Field name="about.pillars (items)" note={<>Ministry pillar cards are <A href="/admin/content-items">Content items</A> under <Code>contentKey = about.pillars</Code> (icon/title/body/sort order).</>} />
              <Field name="about.vision / about.mission / about.values" note="Vision, mission and values blocks (where present in content blocks)." />
              <Field name="about.governance" note="Governance/approval note. Keep this factual; do not invent history, doctrine, leaders, or credentials." />
              <Field name="about.languages" note="Languages of welcome." />
              <Field name="about.cta" note="Bottom call-to-action (labels/links/text)." />
            </ul>
          </>
        }
      />

      <ManualSection
        id="services"
        title="Services & service pages"
        audience="Website"
        body={
          <>
            <p>The Services landing page (<A href="/services">/services</A>) uses both content blocks and service records:</p>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Service schedule times" note={<>Edit <A href="/admin/service-schedules">Service schedules</A>. Set category (Sunday Service / Midweek Programme), title, day, start/end time, display order, and active/published status. These feed the schedule cards.</>} />
              <Field name="Services page text" note={<>Content blocks: <Code>services.hero</Code>, <Code>services.sunday</Code>, <Code>services.overlap</Code> (schedule review note), <Code>services.midweek</Code>, <Code>services.directory</Code>, <Code>services.visit</Code>.</>} />
              <Field name="Individual service detail pages" note={<>Create/edit <A href="/admin/service-pages">Service pages</A> (slug, name/title, descriptions, schedule text, media, status). A service page appears at <Code>/services/&lt;slug&gt;</Code> when published.</>} />
              <Field name="Service highlights/gallery" note={<>Edit <A href="/admin/service-highlights">Service highlights</A> (linked to a service page) for highlight images/content.</>} />
              <Field name="Service comments/testimonies" note={<>Review/manage <A href="/admin/service-comments">Service comments</A> and <A href="/admin/service-testimonies">Service testimonies</A> as configured for the service page.</>} />
            </ul>
            <p className="text-muted">The Sunday schedule overlap note is intentionally editable (<Code>services.overlap</Code>) so the ministry can confirm/adjust it before publishing.</p>
          </>
        }
      />

      <ManualSection
        id="ministries"
        title="Ministries & ministry pages"
        audience="Website"
        body={
          <>
            <p>Ministry cards and detail pages are managed through ministry records and related content.</p>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Ministry directory listing" note={<>Edit <A href="/admin/ministries">Ministries</A> (name, slug, summary/description, image, status, sort order). Published ministries appear on <A href="/ministries">/ministries</A>.</>} />
              <Field name="Ministries page intro/get involved" note={<>Content blocks: <Code>ministries.hero</Code>, <Code>ministries.directory</Code>, <Code>ministries.get-involved</Code>.</>} />
              <Field name="Ministry detail page content" note={<>Edit <A href="/admin/ministry-pages">Ministry pages</A> for the page-level fields used by <Code>/ministries/&lt;slug&gt;</Code> (vision/mission/hero/details as available).</>} />
              <Field name="Ministry highlights, leadership, calendar" note={<>Use <A href="/admin/ministry-highlights">Ministry highlights</A>, <A href="/admin/ministry-leadership">Ministry leadership</A>, and <A href="/admin/ministry-calendar">Ministry calendar</A> (linked to the relevant ministry).</>} />
              <Field name="Ministry detail static text blocks" note={<>Content blocks: <Code>ministry.vision-mission</Code>, <Code>ministry.values</Code>, <Code>ministry.stream</Code>, <Code>ministry.gallery</Code>, <Code>ministry.calendar</Code>, <Code>ministry.other</Code> (shared defaults/labels for ministry detail pages).</>} />
            </ul>
          </>
        }
      />

      <ManualSection
        id="events"
        title="Events & registrations"
        audience="Website"
        body={
          <>
            <p>
              Manage events in <A href="/admin/events">Events</A>. A published event appears on <A href="/events">/events</A> and its detail page at{" "}
              <Code>/events/&lt;slug&gt;</Code>.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Title / Slug / Summary / Description" note="Main event content. Slug becomes the event URL; use lowercase words with hyphens." />
              <Field name="Starts at / Ends at" note="Event start/end date-time. These control event timing and the live-stream button window." />
              <Field name="Venue / location" note="Single location field shown on the event card/detail page. (Do not use a separate address field; legacy address values are still displayed if already stored.)" />
              <Field name="Live stream URL" note="Optional. When set, the event page shows a â€œWatch liveâ€ button only while the event is in session (from start to end; if no end time is set, for 4 hours after start)." />
              <Field name="Registration mode" note="Dropdown with three choices: Internal (form on this website) shows the built-in registration form on /events/<slug> and saves attendees to Event registrations. External (link to another website) does NOT show the built-in form — it shows a button/card linking visitors to the External registration URL. None (no online registration) hides online registration." />
              <Field name="External registration URL" note="Required when Registration mode is External: paste the full https:// link of the external form/page. If External is chosen with no URL, visitors see a notice to contact the ministry office instead of a form or link." />
              <Field name="Registration fields" note="Visual custom-field builder (no JSON editing needed) for extra questions on the built-in form. Only applies when Registration mode is Internal." />
              <Field name="Status" note="Draft/Pending review/Published/Archived (dropdown). Only approved published events should be public." />
              <Field name="Image key" note="Optional event poster image media key." />
            </ul>
            <p>
              Event registrations submitted from the built-in (Internal) form are stored in <A href="/admin/event-registrations">Event registrations</A>. External-mode registrations happen on the external site, so they do not appear there.
            </p>
            <p className="text-muted">
              QR codes: every event edit page and public detail page has a QR code (download PNG/SVG) pointing to <Code>https://&lt;domain&gt;/events/&lt;slug&gt;#register</Code>. The domain comes from <Code>APP_URL</Code> in the VPS <Code>.env</Code> (falling back to the proxy/request host header, never intentionally localhost in production). Always verify <Code>APP_URL=&quot;https://&lt;your-domain&gt;&quot;</Code> in <Code>.env</Code> and re-run <Code>bash deploy/cloudpanel/deploy.sh</Code> after changing it.
            </p>
          </>
        }
      />

      <ManualSection
        id="event-registrations"
        title="Event registrations & Excel export"
        audience="Admin only"
        body={
          <>
            <p>
              Open <A href="/admin/event-registrations">Event registrations</A> to manage everyone who registered through the built-in (Internal) event form. Registrations from External-mode events happen on the external website, so they never appear here.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="One card per event" note="Every event gets its own card (newest event dates first), even before anyone has registered. Each card lists only its own attendees in alphabetical order, with pagination (10 rows per page)." />
              <Field name="Event name + search box" note="On each card header, the event name sits immediately to the left of that card's search input. Typing filters that event's rows instantly (matches the visible columns: name, phone, and place of residence)." />
              <Field name="Table columns" note="Shows only Name, Phone, Place of Residence, and Actions. Internal identifiers (ID, Event ID, Member ID) are never displayed. WhatsApp, email, status, and registration date/time are found on Details (and in Excel exports)." />
              <Field name="Actions column" note="Contains only the Details button (no Edit or Delete buttons in the list). Details opens the registration detail page with the event summary, all attendee fields (including WhatsApp, email, status, and timestamps in Africa/Kampala time zone), and custom question answers with their question labels (still no internal IDs)." />
              <Field name="Updating a status or detail" note="On the Details page, authorised users (submissions:write plus sensitive:read, e.g. super_admin, admin, pastor) see an Edit / update status button leading to the edit form, where Status is a dropdown: registered, waitlisted, attended, or cancelled." />
              <Field name="Export Excel button" note="Each card has an Export Excel button that downloads a real .xlsx workbook named <slug>-registrations-YYYY-MM-DD.xlsx for that event only. It includes ALL registrations for that event (not just the filtered/visible page), a frozen navy header row, adjusted column widths, readable status labels and Kampala timestamps, plus a column per custom question using the question label. ID, Event ID, and Member ID are not exported. Cells starting with =, +, -, or @ are stored as plain text (never executed as formulas). Requires sensitive:read (super_admin, admin, pastor); the server enforces this and logs an audit entry for each export." />
              <Field name="Protected roles" note="Roles with submissions:read but without sensitive:read (such as editor) can open the page and read attendee names, but Phone and Place of Residence show as Protected on cards (and WhatsApp, email, and custom answers are Protected on Details), and the Export Excel button is hidden. Opening Export directly via URL returns a 403 error for them too." />
            </ul>
          </>
        }
      />

      <ManualSection
        id="worship"
        title="Worship / live / sermons"
        audience="Website"
        body={
          <>
            <p>The Worship page (<A href="/worship">/worship</A>) combines content blocks and sermon/media records.</p>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Worship page text" note={<>Content blocks: <Code>worship.hero</Code>, <Code>worship.live</Code>, <Code>worship.live-empty</Code>, <Code>worship.study-card</Code>, <Code>worship.sermons</Code>, <Code>worship.study</Code>, <Code>worship.visit</Code>.</>} />
              <Field name="Sermons / messages" note={<>Edit <A href="/admin/sermons">Sermons</A>. Add title, preacher, date, scripture reference, summary/description, media URLs/keys, and status. Published sermons appear in the archive.</>} />
              <Field name="Sermon tags" note={<>Manage <A href="/admin/sermon-tags">Sermon tags</A> and <A href="/admin/sermon-tag-links">Sermon tag links</A> for categorisation.</>} />
              <Field name="Live/watch links" note={<>Use the worship content blocks for live-section text and <A href="/admin/media-links">Media &amp; video links</A> / configured media fields where the page expects them. For event-specific live streams, use the Eventâ€™s Live stream URL.</>} />
            </ul>
          </>
        }
      />

      <ManualSection
        id="devotionals"
        title="Devotionals"
        audience="Website"
        body={
          <>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Devotional records" note={<>Edit <A href="/admin/devotionals">Devotionals</A> (title, slug, date, scripture, author, body/summary, image/media, status). Published devotionals appear on <A href="/devotionals">/devotionals</A>.</>} />
              <Field name="Devotionals page text" note={<>Content blocks: <Code>devotionals.hero</Code>, <Code>devotionals.resources</Code>, <Code>devotionals.study</Code>, <Code>devotionals.empty</Code>.</>} />
            </ul>
          </>
        }
      />

      <ManualSection
        id="giving"
        title="Giving page"
        audience="Website / Finance"
        body={
          <>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Giving page text" note={<>Content blocks: <Code>give.hero</Code>, <Code>give.categories</Code>, <Code>give.channels</Code>, <Code>give.online</Code>, <Code>give.thanks</Code>.</>} />
              <Field name="Giving categories (home/list labels)" note={<>Home category pills use <A href="/admin/content-items">Content items</A> under <Code>contentKey = home.give-categories</Code>. Finance fund records are managed separately under <A href="/admin/funds">Funds</A>.</>} />
              <Field name="Payment instructions / online giving" note="Do not publish unverified mobile money/bank/payment details. Keep online-giving inactive until the provider, callback verification, and finance sign-off are complete." />
            </ul>
          </>
        }
      />

      <ManualSection
        id="prayer-contact"
        title="Prayer & contact submissions"
        audience="Care team"
        body={
          <>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Prayer page text" note={<>Content blocks: <Code>prayer.hero</Code>, <Code>prayer.privacy</Code>.</>} />
              <Field name="Prayer requests" note={<>Submissions from the prayer form are stored in <A href="/admin/prayer-requests">Prayer requests</A>. These are confidential ministry records - do not expose them publicly.</>} />
              <Field name="Contact page text" note={<>Content blocks: <Code>contact.hero</Code>, <Code>contact.details</Code>.</>} />
              <Field name="Contact messages" note={<>Submissions from the contact form are stored in <A href="/admin/contact-submissions">Contact messages</A>.</>} />
              <Field name="Newsletter subscriptions" note={<>Manage in <A href="/admin/newsletter-subscriptions">Newsletter</A>.</>} />
              <Field name="Footer/header labels and actions" note={<>Layout content blocks (e.g. <Code>layout.header-banner</Code>, <Code>layout.header-actions</Code>, <Code>layout.footer-intro</Code>, <Code>layout.footer-updates</Code>) and layout label blocks/items control shared header/footer text.</>} />
            </ul>
          </>
        }
      />

      <ManualSection
        id="navigation"
        title="Navigation menus"
        audience="Website"
        body={
          <>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Navigation groups" note={<>Edit <A href="/admin/navigation-groups">Navigation groups</A> to define menu groups/sections (scope, label, sort order).</>} />
              <Field name="Navigation items" note={<>Edit <A href="/admin/navigation-items">Navigation items</A> for individual links (label, href, group, parent, sort order, external/new-tab flags, visibility).</>} />
              <Field name="Header quick actions" note={<>The header â€œWatch liveâ€ / â€œGiveâ€ action labels and links are managed by the <Code>layout.header-actions</Code> content block.</>} />
            </ul>
            <p className="text-muted">After changing navigation, verify the header/footer on desktop and mobile.</p>
          </>
        }
      />

      <ManualSection
        id="media"
        title="Media library & images"
        audience="Website"
        body={
          <>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Upload/manage files" note={<>Use <A href="/admin/media">Media library</A> to upload and manage images/files. Media records store the file key/path used by the site.</>} />
              <Field name="Using an uploaded image" note={<>Copy the media key (or the value expected by the field) into the relevant recordâ€™s image field (for example an event <Code>imageKey</Code> or a CMS content block/item image field). For the site logo, update the <Code>brand.logo</Code> entry in <A href="/admin/media-links">Media links</A>.</>} />
              <Field name="Media/video links" note={<>Use <A href="/admin/media-links">Media &amp; video links</A> for managed external media/link records (YouTube/video/link entries) where used by the site.</>} />
              <Field name="Accessibility" note="When a field supports alt/caption text, provide clear, descriptive text. Do not upload sensitive documents to public media." />
            </ul>
          </>
        }
      />

      <ManualSection
        id="people"
        title="People, users & access"
        audience="Administrators"
        body={
          <>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Users" note={<>Manage admin/staff accounts in <A href="/admin/users">Users</A>. Passwords are entered as plain text only when setting/resetting (the system stores a hash).</>} />
              <Field name="Roles & permissions" note={<>Manage <A href="/admin/roles">Roles</A>, <A href="/admin/permissions">Permissions</A>, and their links via <A href="/admin/role-permissions">Role permissions</A> and <A href="/admin/user-roles">User roles</A>.</>} />
              <Field name="Members / households" note={<>Manage <A href="/admin/members">Members</A>, <A href="/admin/households">Households</A>, and related records.</>} />
              <Field name="Volunteer records" note={<>Manage <A href="/admin/volunteer-teams">Volunteer teams</A>, <A href="/admin/volunteer-shifts">Volunteer shifts</A>, and assignments.</>} />
            </ul>
            <p className="text-muted">Only grant the minimum access needed for a personâ€™s role.</p>
          </>
        }
      />

      <ManualSection
        id="operations"
        title="Care, finance & operations records"
        audience="Authorised staff"
        body={
          <>
            <p>These areas manage internal ministry records (not public page copy):</p>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Care & follow-up" note={<>Use <A href="/admin/counselling-appointments">Counselling appointments</A>, <A href="/admin/counselling-notes">Counselling notes</A>, <A href="/admin/baptism-applications">Baptism applications</A>, and <A href="/admin/dedication-applications">Dedication applications</A>. Handle as confidential pastoral records.</>} />
              <Field name="Finance" note={<>Use <A href="/admin/funds">Funds</A>, <A href="/admin/pledges">Pledges</A>, <A href="/admin/donations">Donations</A>, <A href="/admin/payment-transactions">Payment transactions</A>, <A href="/admin/receipts">Receipts</A>, and <A href="/admin/refunds">Refunds</A>. Status fields use dropdowns where configured.</>} />
              <Field name="Operations" note={<>Use <A href="/admin/facility-resources">Facility resources</A>, <A href="/admin/facility-bookings">Facility bookings</A>, <A href="/admin/jobs">Jobs</A>, and <A href="/admin/audit-logs">Audit logs</A>.</>} />
            </ul>
          </>
        }
      />

      <ManualSection
        id="publishing"
        title="Publishing, status & safety notes"
        audience="All admins"
        body={
          <>
            <ul className="list-disc space-y-1 pl-5">
              <Field name="Status dropdowns" note="Where a record has a status, pick from the dropdown values (for example draft, pending review, published, archived). Publish only approved content." />
              <Field name="Preview before sharing" note="After saving, open the public page and confirm the text, dates, links, and images display correctly on mobile and desktop." />
              <Field name="Sensitive data" note="Do not place personal phone numbers, private addresses, counselling details, or internal notes in public content blocks/pages." />
              <Field name="Approved information only" note="Do not invent or publish unverified founding dates, leader biographies/credentials, doctrine statements, branch locations, social accounts, map pins, or payment instructions." />
              <Field name="When something looks wrong" note="Check the record status, slug/key, sort order, and whether the correct content block key was edited. If a deployment was just made, confirm the server has the latest code and migrations." />
            </ul>
          </>
        }
      />
    </div>
  );
}
