import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Eye,
  MapPin,
  PlayCircle,
  Target,
} from "lucide-react";
import { AutoScrollCards } from "@/components/ui/auto-scroll-cards";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHero } from "@/components/ui/page-hero";
import { PhotoGallery } from "@/components/ui/photo-gallery";
import { SectionHeading } from "@/components/ui/section-heading";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import { formatEventDate } from "@/lib/format";
import { resolveMediaImage } from "@/lib/media";
import {
  getCmsContent,
  getCmsItems,
  getCmsLabels,
  getMinistryEvents,
  getMinistryHighlights,
  getMinistryLeaders,
  getMinistryPageBySlug,
  getPublishedMinistryPages,
} from "@/lib/public-content";
import { youtubeEmbedUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

function calendarBadge(startsAt: Date) {
  const zone = "Africa/Kampala";
  return {
    day: new Intl.DateTimeFormat("en-UG", { timeZone: zone, day: "2-digit" }).format(startsAt),
    month: new Intl.DateTimeFormat("en-UG", { timeZone: zone, month: "short" })
      .format(startsAt)
      .toUpperCase(),
    year: new Intl.DateTimeFormat("en-UG", { timeZone: zone, year: "numeric" }).format(startsAt),
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const ministry = await getMinistryPageBySlug(slug);
  if (!ministry) return { title: "Ministry not found", robots: { index: false } };
  return {
    title: ministry.name,
    description: ministry.description ?? "",
    alternates: { canonical: `/ministries/${ministry.slug}` },
  };
}

export default async function MinistryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const ministry = await getMinistryPageBySlug(slug);
  if (!ministry) notFound();

  const [events, highlights, leaders, allMinistries, visionMission, values, stream, galleryBlock, calendar, other, labels, coreValues, galleryPlaceholders] =
    await Promise.all([
      getMinistryEvents(ministry.id, ministry.slug),
      getMinistryHighlights(ministry.id, ministry.slug),
      getMinistryLeaders(ministry.id, ministry.slug),
      getPublishedMinistryPages(),
      getCmsContent("ministry.vision-mission"),
      getCmsContent("ministry.values"),
      getCmsContent("ministry.stream"),
      getCmsContent("ministry.gallery"),
      getCmsContent("ministry.calendar"),
      getCmsContent("ministry.other"),
      getCmsLabels("ministry.details", cmsLabelFallbacks["ministry.details"]),
      getCmsItems("ministry.core-values"),
      getCmsItems("ministry.gallery-placeholder"),
    ]);

  const embed = youtubeEmbedUrl(ministry.streamUrl);
  const otherMinistries = allMinistries.filter((item) => item.slug !== ministry.slug).slice(0, 5);
  const gallerySource = highlights.length
    ? highlights.map((item) => ({
        id: item.id,
        caption: item.caption,
        src: resolveMediaImage(item.imageUrl, item.imageKey),
      }))
    : galleryPlaceholders.map((item, index) => ({
        id: item.id || `ministry-gallery-${index}`,
        caption: item.title,
        src: resolveMediaImage(item.imageUrl, item.imageKey),
      }));

  return (
    <>
      <PageHero
        eyebrow={labels.ministryLabel}
        title={ministry.name}
        description={ministry.description ?? ""}
      >
        <div className="flex flex-wrap gap-3">
          {labels.watchCta ? (
            <a
              href="#latest-stream"
              className="inline-flex min-h-10 items-center rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy hover:bg-gold-light"
            >
              {labels.watchCta}
            </a>
          ) : null}
          {labels.calendarCta ? (
            <a
              href="#ministry-calendar"
              className="inline-flex min-h-10 items-center rounded-md border border-white/25 px-5 py-2 text-sm font-semibold text-white hover:bg-white/10"
            >
              {labels.calendarCta}
            </a>
          ) : null}
        </div>
      </PageHero>

      <section className="section-pad bg-gold-pale">
        <div className="container-page max-w-5xl">
          {labels.allMinistries ? (
            <Link
              href="/ministries"
              className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {labels.allMinistries}
            </Link>
          ) : null}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <article className="rounded-xl border border-gold/25 bg-white p-6 shadow-card">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-white text-burgundy shadow-sm">
                  <Eye className="size-5" aria-hidden="true" />
                </span>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-burgundy">{labels.vision}</p>
              </div>
              <p className="mt-4 text-base leading-7 text-navy">
                {ministry.vision ?? visionMission.body}
              </p>
            </article>
            <article className="rounded-xl border border-gold/25 bg-white p-6 shadow-card">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-white text-burgundy shadow-sm">
                  <Target className="size-5" aria-hidden="true" />
                </span>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-burgundy">{labels.mission}</p>
              </div>
              <p className="mt-4 text-base leading-7 text-navy">
                {ministry.mission ?? visionMission.summary}
              </p>
            </article>
          </div>
          <div className="mt-6 rounded-xl border border-gold/25 bg-white/80 p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-burgundy">{values.title}</p>
              <p className="mt-1 text-sm leading-6 text-muted">{values.body}</p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {coreValues.map((value, index) => (
                <div key={value.id} className="rounded-lg border border-line bg-white p-4" data-testid="core-value">
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-gold-pale text-xs font-bold text-burgundy">
                      {index + 1}
                    </span>
                    <p className="text-sm font-bold text-navy">
                      {labels.coreValue ? `${labels.coreValue} ${index + 1}` : value.title}
                    </p>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-muted">{value.body || values.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="latest-stream" className="section-pad bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={stream.eyebrow}
              title={stream.title}
              description={ministry.streamTitle ?? stream.body}
            />
            <div className="mt-6 overflow-hidden rounded-xl border border-line bg-navy shadow-card">
              {embed ? (
                <div className="aspect-video">
                  <iframe
                    src={embed}
                    title={ministry.streamTitle ?? `${ministry.name} latest stream`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center p-8 text-center text-white/70">
                  <div>
                    <PlayCircle className="mx-auto size-10 text-gold" aria-hidden="true" />
                    <p className="mt-3 text-sm">{labels.streamFallback}</p>
                  </div>
                </div>
              )}
            </div>
            {ministry.streamUrl && labels.streamChannel ? (
              <a
                href={ministry.streamUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-burgundy underline decoration-gold/50 underline-offset-4 hover:text-navy"
              >
                {labels.streamChannel}
              </a>
            ) : null}
            <AutoScrollCards
              items={leaders.map((leader) => ({
                id: leader.id,
                name: leader.name,
                detail: leader.role,
                badge: labels.leaderBadge,
                body: leader.bio,
                src: resolveMediaImage(leader.imageUrl, leader.imageKey),
              }))}
              eyebrow={labels.team}
              title={labels.leadership}
              emptyName={labels.leadershipEmptyName}
              emptyDetail={labels.leadershipEmptyDetail}
              emptyBody={labels.leadershipEmptyBody}
            />
          </div>

          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow={galleryBlock.eyebrow}
              title={galleryBlock.title}
              description={galleryBlock.body}
            />
            <PhotoGallery items={gallerySource} label={`${ministry.name} ${galleryBlock.title}`} />
          </div>
        </div>
      </section>

      <section id="ministry-calendar" className="section-pad bg-ivory">
        <div className="container-page">
          <SectionHeading
            eyebrow={calendar.eyebrow}
            title={calendar.title}
            description={calendar.body}
          />
          {events.length ? (
            <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => {
                const badge = calendarBadge(event.startsAt);
                return (
                  <article key={event.id} className="flex gap-4 rounded-xl border border-line bg-white p-5 shadow-card">
                    <div className="grid h-fit w-16 shrink-0 place-items-center rounded-lg bg-navy px-2 py-3 text-center text-white">
                      <span className="text-[10px] font-bold tracking-[0.14em] text-gold-light">{badge.month}</span>
                      <span className="text-2xl font-bold leading-none">{badge.day}</span>
                      <span className="text-[10px] text-white/60">{badge.year}</span>
                    </div>
                    <div className="min-w-0">
                      <time dateTime={event.startsAt.toISOString()} className="text-xs font-bold text-burgundy">
                        {formatEventDate(event.startsAt, event.endsAt)}
                      </time>
                      <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-navy">{event.title}</h3>
                      {event.description ? (
                        <p className="mt-2 text-sm leading-6 text-muted">{event.description}</p>
                      ) : null}
                      {event.location ? (
                        <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-navy/75">
                          <MapPin className="size-4 shrink-0 text-gold" aria-hidden="true" />
                          {event.location}
                        </p>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-9">
              <EmptyState
                icon={CalendarDays}
                title={labels.eventEmptyTitle}
                description={labels.eventEmptyDescription || calendar.body}
                action={
                  calendar.primaryLabel && calendar.primaryHref ? (
                    <ButtonLink href={calendar.primaryHref} variant="navy">{calendar.primaryLabel}</ButtonLink>
                  ) : undefined
                }
              />
            </div>
          )}
        </div>
      </section>

      <section className="section-pad-sm bg-navy text-white">
        <div className="container-page">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{other.eyebrow}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {otherMinistries.map((item) => (
              <Link
                key={item.slug}
                href={`/ministries/${item.slug}`}
                className="rounded-md border border-white/15 px-4 py-2 text-sm font-semibold text-white/85 hover:border-gold hover:text-white"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
