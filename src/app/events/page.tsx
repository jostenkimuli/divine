import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import { formatEventDate } from "@/lib/format";
import {
  getCmsContent,
  getCmsLabels,
  getUpcomingEvents,
} from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getCmsContent("events.hero");
  return {
    title: hero.title || "Events",
    description: hero.body || "Approved ministry events and gatherings.",
    alternates: { canonical: "/events" },
  };
}

export default async function EventsPage() {
  const [events, hero, calendar, empty, labels] = await Promise.all([
    getUpcomingEvents(),
    getCmsContent("events.hero"),
    getCmsContent("events.calendar"),
    getCmsContent("events.empty"),
    getCmsLabels("layout.labels", cmsLabelFallbacks["layout.labels"]),
  ]);

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.body}
      />

      <section className="section-pad bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow={calendar.eyebrow}
            title={calendar.title}
            description={calendar.body}
          />

          {events.length ? (
            <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => (
                <article
                  key={event.id}
                  className="flex flex-col rounded-xl border border-line bg-ivory p-6 shadow-card"
                >
                  <p className="flex items-start gap-2 text-xs font-bold text-burgundy">
                    <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {formatEventDate(event.startsAt, event.endsAt)}
                  </p>
                  <h3 className="mt-4 font-display text-2xl font-semibold leading-tight text-navy">
                    {event.title}
                  </h3>
                  {event.summary ? (
                    <p className="mt-3 text-sm leading-6 text-muted">{event.summary}</p>
                  ) : null}
                  {event.venue || event.address ? (
                    <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-navy/75">
                      <MapPin className="size-4 text-gold" aria-hidden="true" />
                      {event.venue || event.address}
                    </p>
                  ) : null}
                  <div className="mt-6 flex flex-wrap gap-3">
                    {labels.viewDetails ? (
                      <Link
                        href={`/events/${event.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-burgundy hover:underline"
                      >
                        {labels.viewDetails}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Link>
                    ) : null}
                    {event.registrationMode === "internal" ? (
                      <Link
                        href={`/events/${event.slug}#register`}
                        className="text-sm font-bold text-navy hover:underline"
                      >
                        {labels.register || "Register"}
                      </Link>
                    ) : null}
                    {event.registrationMode === "external" && event.registrationUrl && labels.register ? (
                      <a
                        href={event.registrationUrl}
                        rel="noopener noreferrer"
                        target="_blank"
                        className="text-sm font-bold text-navy hover:underline"
                      >
                        {labels.register}
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-9">
              <EmptyState
                icon={CalendarDays}
                title={empty.title}
                description={empty.body || calendar.summary}
                action={
                  empty.primaryLabel && empty.primaryHref ? (
                    <ButtonLink href={empty.primaryHref} variant="navy">{empty.primaryLabel}</ButtonLink>
                  ) : undefined
                }
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
