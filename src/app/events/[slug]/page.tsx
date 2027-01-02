import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Download, MapPin, PlayCircle, QrCode } from "lucide-react";
import { EventRegistrationForm } from "@/components/forms/event-registration-form";
import { PageHero } from "@/components/ui/page-hero";
import { formatEventDate } from "@/lib/format";
import { resolveMediaImage } from "@/lib/media";
import { getEventBySlug } from "@/lib/public-content";
import { eventRegistrationUrl } from "@/lib/site-url";
import { normalizeRegistrationFields } from "@/lib/validation";

export const dynamic = "force-dynamic";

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

  const posterUrl = resolveMediaImage(null, event.imageKey);
  const customFields = normalizeRegistrationFields((event as Record<string, unknown>).registrationFields);
  const qrPath = `/api/public/events/${encodeURIComponent(event.slug)}/qr`;
  const publicRegistrationUrl = eventRegistrationUrl(event.slug, { headers: await headers() });
  const hasRegistration = event.registrationMode === "internal";
  const isExternalMode = event.registrationMode === "external";
  const hasExternalRegistration = isExternalMode && Boolean(event.registrationUrl?.trim());
  const qrHeading = hasRegistration ? "Scan to register" : isExternalMode ? "Scan for registration" : "Share this event";
  const qrDescription = hasRegistration
    ? "Scan this QR code to open this event’s registration form on a phone."
    : isExternalMode
      ? "Scan this QR code to open this event page on a phone and continue to registration."
      : "Scan this QR code to open this event page on a phone and share the details.";
  // eslint-disable-next-line react-hooks/purity -- server render checks current time to show the live stream button during an active event.
  const now = Date.now();
  const startsAtMs = event.startsAt.getTime();
  const endsAtMs = event.endsAt ? event.endsAt.getTime() : startsAtMs + 4 * 60 * 60 * 1000;
  const isLiveNow = Boolean(event.streamUrl) && now >= startsAtMs && now <= endsAtMs;

  return (
    <>
      <PageHero
        eyebrow="Ministry event"
        title={event.title}
        description={event.summary ?? "Approved event details from the ministry office."}
      />

      <section className="section-pad bg-white">
        <div className="container-page">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All events
          </Link>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-line bg-ivory shadow-card">
                {posterUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={posterUrl}
                    alt={event.title}
                    className="aspect-[4/5] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/5] items-center justify-center bg-gradient-to-br from-navy via-navy-light to-burgundy-dark p-8 text-center">
                    <div>
                      <CalendarDays className="mx-auto size-10 text-gold-light" aria-hidden="true" />
                      <p className="mt-4 font-display text-2xl font-semibold text-white">{event.title}</p>
                      <p className="mt-2 text-sm text-white/70">Event poster can be added from the CMS.</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 rounded-xl border border-line bg-ivory p-5">
                <p className="flex items-start gap-2 text-sm font-semibold text-navy">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{formatEventDate(event.startsAt, event.endsAt)}</span>
                </p>
                {event.venue || event.address ? (
                  <p className="mt-3 flex items-start gap-2 text-sm font-semibold text-navy">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
                    <span>{event.venue || event.address}</span>
                  </p>
                ) : null}
              </div>

              <div className="mt-5 rounded-xl border border-line bg-white p-5 shadow-card">
                <div className="flex items-start gap-4">
                  <div className="rounded-lg border border-line bg-white p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qrPath} alt={`QR code for ${event.title} registration`} width={132} height={132} className="size-[132px]" loading="lazy" />
                  </div>
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-burgundy">
                      <QrCode className="size-3.5" aria-hidden="true" />
                      {qrHeading}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-muted">{qrDescription}</p>
                    <p className="mt-2 break-all text-xs text-muted">{publicRegistrationUrl}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a href={`${qrPath}?download=1&format=png`} className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-xs font-bold text-navy hover:bg-gold-pale">
                        <Download className="size-3.5" aria-hidden="true" /> PNG
                      </a>
                      <a href={`${qrPath}?download=1&format=svg`} className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-xs font-bold text-navy hover:bg-gold-pale">
                        <Download className="size-3.5" aria-hidden="true" /> SVG
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7" id="register">
              <div className="rounded-xl border border-line bg-ivory p-6 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">About this event</p>
                <div className="mt-4 whitespace-pre-wrap text-base leading-8 text-navy/85">{event.description}</div>
                <div className="mt-6 flex flex-wrap gap-3">
                  {isLiveNow ? (
                    <a
                      href={event.streamUrl!}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="inline-flex items-center gap-2 rounded-lg bg-burgundy px-5 py-3 text-sm font-bold text-white transition hover:bg-burgundy-dark"
                    >
                      <PlayCircle className="size-4" aria-hidden="true" />
                      Watch live
                    </a>
                  ) : null}
                  {hasRegistration ? (
                    <a
                      href="#register-form"
                      className="inline-flex rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white hover:bg-navy-light"
                    >
                      Register for this event
                    </a>
                  ) : null}
                  {hasExternalRegistration ? (
                    <a
                      href={event.registrationUrl!}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="inline-flex rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white hover:bg-navy-light"
                    >
                      Register for this event
                    </a>
                  ) : null}
                </div>
              </div>

              {hasRegistration ? (
                <div id="register-form" className="mt-6 scroll-mt-6">
                  <EventRegistrationForm slug={event.slug} eventTitle={event.title} customFields={customFields} />
                </div>
              ) : isExternalMode ? (
                <div className="mt-6 rounded-xl border border-line bg-white p-6 shadow-card sm:p-7">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">Event registration</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-navy">Register for {event.title}</h2>
                  {hasExternalRegistration ? (
                    <>
                      <p className="mt-2 text-sm leading-6 text-muted">
                        Registration for this event is handled on our external registration page. Click below to continue and complete your registration.
                      </p>
                      <div className="mt-5">
                        <a
                          href={event.registrationUrl!}
                          rel="noopener noreferrer"
                          target="_blank"
                          className="inline-flex items-center justify-center rounded-lg bg-burgundy px-6 py-3 text-sm font-bold text-white transition hover:bg-burgundy-dark"
                        >
                          Continue to registration
                        </a>
                      </div>
                    </>
                  ) : (
                    <p className="mt-2 text-sm leading-6 text-muted">
                      The external registration link for this event has not been published yet. Please contact the ministry office for help with registration.
                    </p>
                  )}
                </div>
              ) : event.registrationMode === "none" ? (
                <div className="mt-6 rounded-xl border border-line bg-white p-6 shadow-card">
                  <p className="text-sm font-semibold text-navy">Registration</p>
                  <p className="mt-2 text-sm leading-6 text-muted">Online registration is not required for this event. Please contact the ministry office for any questions.</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
