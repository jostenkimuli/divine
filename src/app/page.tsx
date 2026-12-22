import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  Video,
} from "lucide-react";
import Link from "next/link";
import { PrayerForm } from "@/components/forms/prayer-form";
import { HeroCarousel, type HeroCarouselSlide } from "@/components/home/hero-carousel";
import { MinistriesGrid } from "@/components/home/ministries-grid";
import { ServiceSchedule } from "@/components/home/service-schedule";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import {
  getCmsContent,
  getCmsItems,
  getCmsLabels,
  getPublishedMinistryPages,
  getSiteProfile,
  getUpcomingEvents,
} from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [hero, profile] = await Promise.all([getCmsContent("home.hero"), getSiteProfile()]);
  return {
    title: { absolute: `${profile.name} | ${profile.location.city}` },
    description: hero.body || profile.description,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [
    hero,
    gathering,
    servicesBlock,
    visionMission,
    visionNote,
    worship,
    worshipEmpty,
    ministriesBlock,
    events,
    eventsEmpty,
    study,
    studyDetails,
    give,
    prayer,
    prayerNote,
    location,
    locationNote,
    heroServices,
    giveCategories,
    profile,
    ministryPages,
    labels,
    contactLabels,
    prayerLabels,
    heroCarousel,
    heroSlides,
    upcomingEvents,
  ] = await Promise.all([
    getCmsContent("home.hero"),
    getCmsContent("home.hero-gathering"),
    getCmsContent("home.services"),
    getCmsContent("home.vision-mission"),
    getCmsContent("home.vision-note"),
    getCmsContent("home.worship"),
    getCmsContent("home.worship-empty"),
    getCmsContent("home.ministries"),
    getCmsContent("home.events"),
    getCmsContent("home.events-empty"),
    getCmsContent("home.study"),
    getCmsContent("home.study-details"),
    getCmsContent("home.give"),
    getCmsContent("home.prayer"),
    getCmsContent("home.prayer-note"),
    getCmsContent("home.location"),
    getCmsContent("home.location-note"),
    getCmsItems("home.hero-services"),
    getCmsItems("home.give-categories"),
    getSiteProfile(),
    getPublishedMinistryPages(),
    getCmsLabels("layout.labels", cmsLabelFallbacks["layout.labels"]),
    getCmsLabels("contact.form", cmsLabelFallbacks["contact.form"]),
    getCmsLabels("prayer.form", cmsLabelFallbacks["prayer.form"]),
    getCmsContent("home.hero-carousel"),
    getCmsItems("home.hero-slides"),
    getUpcomingEvents(3),
  ]);

  const carouselSlides: HeroCarouselSlide[] = heroSlides.map((slide) => ({
    id: slide.id,
    kind: (slide.icon || "generic").toLowerCase(),
    label: slide.label,
    title: slide.title,
    body: slide.body,
    value: slide.value,
    href: slide.href,
    imageUrl: slide.imageUrl,
  }));
  const carouselTransition = heroCarousel.summary.trim().toLowerCase() === "slide" ? "slide" : "fade";
  const carouselInterval = Number.parseInt(heroCarousel.body, 10);
  const carouselEvents = upcomingEvents.map((event) => ({
    id: event.id,
    title: event.title,
    date: event.startsAt.toLocaleDateString("en-UG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    location: event.venue || event.address || null,
    href: `/events/${event.slug}`,
  }));

  const ministries = ministryPages.map((ministry) => ({
    slug: ministry.slug,
    name: ministry.name,
    description: ministry.description ?? "",
    meetingDetails: ministry.meetingDetails,
    imageKey: ministry.imageKey,
  }));

  return (
    <>
      <HeroCarousel
        slides={carouselSlides}
        transition={carouselTransition}
        intervalSeconds={Number.isFinite(carouselInterval) && carouselInterval > 0 ? carouselInterval : 7}
        hero={{
          eyebrow: hero.eyebrow,
          title: hero.title,
          body: hero.body,
          summary: hero.summary,
          location: profile.location.city,
          primaryLabel: hero.primaryLabel,
          primaryHref: hero.primaryHref,
          secondaryLabel: hero.secondaryLabel,
          secondaryHref: hero.secondaryHref,
        }}
        gathering={{
          eyebrow: gathering.eyebrow,
          title: gathering.title,
          body: gathering.body,
          summary: gathering.summary,
          primaryLabel: gathering.primaryLabel,
          primaryHref: gathering.primaryHref,
        }}
        heroServices={heroServices.map((service) => ({
          id: service.id,
          title: service.title,
          label: service.label,
        }))}
        labels={labels}
        upcomingEvents={carouselEvents}
      />

      <section className="section-pad bg-ivory" aria-label={servicesBlock.title || undefined}>
        <div className="container-page">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow={servicesBlock.eyebrow}
              title={servicesBlock.title}
              description={servicesBlock.body}
            />
            {servicesBlock.primaryLabel && servicesBlock.primaryHref ? (
              <Link
                href={servicesBlock.primaryHref}
                className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-navy transition-colors hover:text-burgundy"
              >
                {servicesBlock.primaryLabel}
                <ArrowRight className="size-4 text-gold" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
          <ServiceSchedule />
        </div>
      </section>

      <section className="section-pad bg-white" aria-label={visionMission.title || undefined}>
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={visionMission.eyebrow}
              title={visionMission.title}
              description={visionMission.body}
            />
            <div className="mt-8 h-1 w-16 bg-gold" aria-hidden="true" />
          </div>
          <div className="grid gap-5 lg:col-span-7 md:grid-cols-2">
            {profile.vision ? (
              <article className="rounded-xl border border-line bg-ivory p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">{labels.ourVision}</p>
                <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-navy">{profile.vision}</h3>
                {visionNote.body ? <p className="mt-4 text-sm leading-6 text-muted">{visionNote.body}</p> : null}
              </article>
            ) : null}
            {profile.mission ? (
              <article className="rounded-xl border border-line bg-navy p-6 text-white sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{labels.ourMission}</p>
                <h3 className="mt-4 font-display text-xl font-semibold leading-relaxed">{profile.mission}</h3>
                {visionMission.primaryLabel && visionMission.primaryHref ? (
                  <Link
                    href={visionMission.primaryHref}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-gold-light hover:text-white"
                  >
                    {visionMission.primaryLabel}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                ) : null}
              </article>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory" aria-label={worship.title || undefined}>
        <div className="container-page">
          <div className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow={worship.eyebrow}
              title={worship.title}
              description={worship.body}
            />
            {worship.primaryLabel && worship.primaryHref ? (
              <ButtonLink href={worship.primaryHref} variant="outline" className="shrink-0">
                {worship.primaryLabel}
              </ButtonLink>
            ) : null}
          </div>
          <EmptyState
            icon={Video}
            title={worshipEmpty.title}
            description={worshipEmpty.body}
            action={
              worshipEmpty.primaryLabel && worshipEmpty.primaryHref ? (
                <ButtonLink href={worshipEmpty.primaryHref} variant="navy">
                  {worshipEmpty.primaryLabel}
                </ButtonLink>
              ) : undefined
            }
          />
        </div>
      </section>

      <section className="section-pad bg-white" aria-label={ministriesBlock.title || undefined}>
        <div className="container-page">
          <div className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow={ministriesBlock.eyebrow}
              title={ministriesBlock.title}
              description={ministriesBlock.body}
            />
            {ministriesBlock.primaryLabel && ministriesBlock.primaryHref ? (
              <Link
                href={ministriesBlock.primaryHref}
                className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-navy hover:text-burgundy"
              >
                {ministriesBlock.primaryLabel}
                <ArrowRight className="size-4 text-gold" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
          <MinistriesGrid items={ministries} labels={labels} />
        </div>
      </section>

      <section className="section-pad bg-ivory" aria-label={events.title || undefined}>
        <div className="container-page">
          <div className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow={events.eyebrow}
              title={events.title}
              description={events.body}
            />
            {events.primaryLabel && events.primaryHref ? (
              <ButtonLink href={events.primaryHref} variant="outline" className="shrink-0">
                {events.primaryLabel}
              </ButtonLink>
            ) : null}
          </div>
          <EmptyState
            icon={CalendarDays}
            title={eventsEmpty.title}
            description={eventsEmpty.body}
            action={
              eventsEmpty.primaryLabel && eventsEmpty.primaryHref ? (
                <ButtonLink href={eventsEmpty.primaryHref} variant="navy">
                  {eventsEmpty.primaryLabel}
                </ButtonLink>
              ) : undefined
            }
          />
        </div>
      </section>

      <section className="section-pad bg-white" aria-label={study.title || undefined}>
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="relative aspect-[5/4] overflow-hidden rounded-xl bg-navy p-7 text-white shadow-soft soft-grid">
              <div className="absolute -right-16 -top-16 size-52 rounded-full border border-gold/20" aria-hidden="true" />
              <div className="relative flex h-full flex-col justify-between">
                <BookOpen className="size-12 text-gold" strokeWidth={1.4} aria-hidden="true" />
                <div>
                  {labels.midweekBibleStudy ? (
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{labels.midweekBibleStudy}</p>
                  ) : null}
                  {studyDetails.title ? <p className="mt-3 font-display text-3xl font-semibold">{studyDetails.title}</p> : null}
                  {studyDetails.summary ? <p className="mt-1 text-sm text-white/65">{studyDetails.summary}</p> : null}
                </div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow={study.eyebrow}
              title={study.title}
              description={study.body}
            />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {study.primaryLabel && study.primaryHref ? (
                <ButtonLink href={study.primaryHref} variant="navy">{study.primaryLabel}</ButtonLink>
              ) : null}
              {study.secondaryLabel && study.secondaryHref ? (
                <ButtonLink href={study.secondaryHref} variant="outline">{study.secondaryLabel}</ButtonLink>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad relative overflow-hidden bg-navy text-white" aria-label={give.title || undefined}>
        <div className="hero-grid absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="container-page relative grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            {give.eyebrow ? <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{give.eyebrow}</p> : null}
            {give.title ? (
              <h2 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-[-0.025em] text-balance sm:text-5xl">
                {give.title}
              </h2>
            ) : null}
            {give.body ? <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">{give.body}</p> : null}
            {give.primaryLabel && give.primaryHref ? (
              <div className="mt-8">
                <ButtonLink href={give.primaryHref} variant="gold">{give.primaryLabel}</ButtonLink>
              </div>
            ) : null}
          </div>
          <div className="grid gap-3 lg:col-span-5 sm:grid-cols-2">
            {giveCategories.map((item) => (
              <div key={item.id} className="rounded-lg border border-white/15 bg-white/6 p-4">
                <HeartHandshake className="size-5 text-gold" aria-hidden="true" />
                {item.title ? <p className="mt-3 text-sm font-semibold">{item.title}</p> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory" aria-label={prayer.title || undefined}>
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <SectionHeading
              eyebrow={prayer.eyebrow}
              title={prayer.title}
              description={prayer.body}
            />
            {prayerNote.title || prayerNote.body ? (
              <div className="mt-7 rounded-lg border border-navy/12 bg-white p-5">
                {prayerNote.title ? (
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-burgundy">{prayerNote.title}</p>
                ) : null}
                {prayerNote.body ? <p className="mt-2 text-sm leading-6 text-muted">{prayerNote.body}</p> : null}
              </div>
            ) : null}
          </div>
          <div className="lg:col-span-7">
            <PrayerForm labels={prayerLabels} />
          </div>
        </div>
      </section>

      <section className="section-pad bg-white" aria-label={location.title || undefined}>
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={location.eyebrow}
              title={location.title}
              description={location.body}
            />
            <div className="mt-8 space-y-4">
              {profile.location.address || profile.location.city ? (
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-pale text-burgundy">
                    <MapPin className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-navy">{labels.ourLocation}</p>
                    <p className="mt-1 text-sm leading-6 text-muted">
                      {profile.location.address}<br />{profile.location.city}
                    </p>
                  </div>
                </div>
              ) : null}
              {profile.contact.email ? (
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-pale text-burgundy">
                    <Mail className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-navy">{contactLabels.email}</p>
                    <a href={`mailto:${profile.contact.email}`} className="mt-1 block break-all text-sm text-muted hover:text-burgundy">
                      {profile.contact.email}
                    </a>
                  </div>
                </div>
              ) : null}
              {profile.contact.phones.length ? (
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-pale text-burgundy">
                    <Phone className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-navy">{labels.callMinistry}</p>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                      {profile.contact.phones.map((phone) => (
                        <a key={phone.href} href={phone.href} className="text-sm text-muted hover:text-burgundy">
                          {phone.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
            {location.primaryLabel && location.primaryHref ? (
              <div className="mt-8">
                <ButtonLink href={location.primaryHref} variant="navy">{location.primaryLabel}</ButtonLink>
              </div>
            ) : null}
          </div>
          <div className="lg:col-span-7">
            <div className="relative flex min-h-96 flex-col justify-between overflow-hidden rounded-xl bg-ivory p-7 sm:p-10">
              <div className="soft-grid absolute inset-0 opacity-70" aria-hidden="true" />
              <div className="absolute -right-20 -bottom-24 size-72 rounded-full border border-gold/30" aria-hidden="true" />
              <div className="relative">
                {locationNote.title ? (
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">{labels.ministryAddress}</p>
                ) : null}
                {locationNote.title ? (
                  <h3 className="mt-4 max-w-md font-display text-3xl font-semibold leading-tight text-navy sm:text-4xl">
                    {locationNote.title}
                  </h3>
                ) : null}
                {locationNote.body ? (
                  <p className="mt-4 max-w-lg text-sm leading-6 text-muted">{locationNote.body}</p>
                ) : null}
              </div>
              {location.summary ? (
                <div className="relative mt-10 inline-flex w-fit items-center gap-2 rounded-md border border-navy/15 bg-white px-4 py-3 text-xs font-semibold text-navy shadow-sm">
                  <MapPin className="size-4 text-burgundy" aria-hidden="true" />
                  {location.summary}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
