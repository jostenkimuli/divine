import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { formatEventDate } from "@/lib/format";
import { getEventBySlug } from "@/lib/public-content";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event not found", robots: { index: false } };

  return {
    title: event.title,
    description: event.summary ?? event.description.slice(0, 160),
    alternates: { canonical: `/events/${event.slug}` },
  };
}

export default async function EventDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  return (
    <>
      <PageHero
        eyebrow="Ministry event"
        title={event.title}
        description={event.summary ?? "Approved event details from the ministry office."}
      />

      <section className="section-pad bg-white">
        <div className="container-page max-w-4xl">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All events
          </Link>

          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 rounded-xl border border-line bg-ivory p-6 text-sm">
            <p className="flex items-center gap-2 font-semibold text-navy">
              <CalendarDays className="size-5 text-gold" aria-hidden="true" />
              {formatEventDate(event.startsAt, event.endsAt)}
            </p>
            {event.venue ? (
              <p className="flex items-center gap-2 font-semibold text-navy">
                <MapPin className="size-5 text-gold" aria-hidden="true" />
                {event.venue}
              </p>
            ) : null}
          </div>

          <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-navy/85">
            {event.description}
          </div>

          {event.registrationMode === "external" && event.registrationUrl ? (
            <a
              href={event.registrationUrl}
              rel="noopener noreferrer"
              target="_blank"
              className="mt-8 inline-flex rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white hover:bg-navy-light"
            >
              Register for this event
            </a>
          ) : null}
        </div>
      </section>
    </>
  );
}
