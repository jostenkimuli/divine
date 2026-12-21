import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarClock, MessageSquareQuote, Music2, UserRound, BookOpenText, PlayCircle } from "lucide-react";
import { AutoScrollCards } from "@/components/ui/auto-scroll-cards";
import { PageHero } from "@/components/ui/page-hero";
import { PhotoGallery } from "@/components/ui/photo-gallery";
import { SectionHeading } from "@/components/ui/section-heading";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import { resolveMediaImage } from "@/lib/media";
import {
  getCmsContent,
  getCmsItems,
  getCmsLabels,
  getPublishedServicePages,
  getServiceHighlights,
  getServicePageBySlug,
  getServiceTestimonies,
  getSiteProfile,
} from "@/lib/public-content";
import { youtubeEmbedUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [page, profile] = await Promise.all([
    getServicePageBySlug(slug),
    getSiteProfile(),
  ]);
  if (!page) return { title: "Service" };
  return {
    title: page.name,
    description: page.description ?? `${page.name} at ${profile.name}.`,
    alternates: { canonical: `/services/${page.slug}` },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const page = await getServicePageBySlug(slug);
  if (!page) notFound();

  const [highlights, testimonies, allPages, next, previous, voices, galleryBlock, other, labels, placeholders, profile] =
    await Promise.all([
      getServiceHighlights(page.id, page.slug),
      getServiceTestimonies(page.id, page.slug),
      getPublishedServicePages(),
      getCmsContent("service.next"),
      getCmsContent("service.previous"),
      getCmsContent("service.voices"),
      getCmsContent("service.gallery"),
      getCmsContent("service.other"),
      getCmsLabels("service.details", cmsLabelFallbacks["service.details"]),
      getCmsItems("service.gallery-placeholder"),
      getSiteProfile(),
    ]);

  const embed = youtubeEmbedUrl(page.previousStreamUrl);
  const otherServices = allPages.filter((p) => p.slug !== page.slug).slice(0, 4);
  const gallerySource = highlights.length
    ? highlights.map((item) => ({
        id: item.id,
        caption: item.caption,
        src: resolveMediaImage(item.imageUrl, item.imageKey),
      }))
    : placeholders.map((item, index) => ({
        id: item.id || `service-gallery-${index}`,
        caption: item.title,
        src: null,
      }));

  return (
    <>
      <PageHero
        eyebrow={`${page.dayLabel} · ${page.timeLabel}`}
        title={page.name}
        description={page.description ?? `Join us for ${page.name} at ${profile.name}.`}
      >
        <div className="mt-6 flex flex-wrap gap-3">
          {labels.nextCta ? (
            <a href="#next-program" className="inline-flex min-h-10 items-center rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy hover:bg-gold-light">
              {labels.nextCta}
            </a>
          ) : null}
          {labels.previousCta ? (
            <a href="#previous-service" className="inline-flex min-h-10 items-center rounded-md border border-white/25 px-5 py-2 text-sm font-semibold text-white hover:bg-white/10">
              {labels.previousCta}
            </a>
          ) : null}
        </div>
      </PageHero>

      <section id="next-program" className="section-pad bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow={next.eyebrow}
            title={next.title}
            description={next.body}
          />
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[
              { icon: Music2, label: labels.worship, value: page.nextWorship },
              { icon: MessageSquareQuote, label: labels.message, value: page.nextTheme },
              { icon: UserRound, label: labels.preacher, value: page.nextPreacher },
              { icon: BookOpenText, label: labels.scriptures, value: page.nextScriptures },
            ].map((item) => (
              <article key={item.label} className="rounded-xl border border-line bg-ivory p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-lg bg-white text-burgundy shadow-sm">
                    <item.icon className="size-5" aria-hidden="true" />
                  </span>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-burgundy">{item.label}</p>
                </div>
                <p className="mt-4 text-base leading-7 text-navy">{item.value || labels.toBeAnnounced}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 flex items-start gap-3 rounded-lg border border-gold/35 bg-gold-pale p-4">
            <CalendarClock className="mt-0.5 size-4 shrink-0 text-burgundy" aria-hidden="true" />
            <p className="text-sm leading-6 text-navy/80">
              {labels.serviceTime ? <span className="font-semibold">{labels.serviceTime} </span> : null}
              {page.dayLabel} · {page.timeLabel} ({profile.timezoneLabel}).
              {page.nextServiceAt && labels.nextScheduled ? (
                <span> {labels.nextScheduled} {new Date(page.nextServiceAt).toLocaleString("en-UG", { dateStyle: "full", timeStyle: "short" })}.</span>
              ) : null}
            </p>
          </div>
        </div>
      </section>

      <section id="previous-service" className="section-pad bg-ivory">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={previous.eyebrow}
              title={previous.title}
              description={page.previousStreamTitle ?? previous.body}
            />
            <div className="mt-6 overflow-hidden rounded-xl border border-line bg-navy shadow-card">
              {embed ? (
                <div className="aspect-video">
                  <iframe
                    src={embed}
                    title={page.previousStreamTitle ?? `${page.name} previous stream`}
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
            {page.previousStreamUrl && labels.openYoutube ? (
              <a href={page.previousStreamUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-burgundy underline decoration-gold/50 underline-offset-4 hover:text-navy">
                {labels.openYoutube}
              </a>
            ) : null}
            <AutoScrollCards
              items={testimonies.map((item) => ({
                id: item.id,
                name: item.authorName,
                detail: item.residence ?? labels.residenceNotPublished,
                badge: item.kind,
                body: item.message,
                src: resolveMediaImage(item.imageUrl, item.imageKey),
              }))}
              eyebrow={voices.eyebrow}
              title={voices.title}
              emptyName={labels.testimonyEmptyName}
              emptyDetail={labels.testimonyEmptyDetail}
              emptyBody={labels.testimonyEmptyBody || voices.body}
            />
          </div>

          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow={galleryBlock.eyebrow}
              title={galleryBlock.title}
              description={galleryBlock.body}
            />
            <PhotoGallery items={gallerySource} label={`${page.name} ${galleryBlock.title || "highlights"}`} />
          </div>
        </div>
      </section>

      <section className="section-pad-sm bg-navy text-white">
        <div className="container-page">
          {other.eyebrow || labels.otherServices ? (
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{other.eyebrow || labels.otherServices}</p>
          ) : null}
          <div className="mt-5 flex flex-wrap gap-3">
            {otherServices.map((s) => (
              <a key={s.slug} href={`/services/${s.slug}`} className="rounded-md border border-white/15 px-4 py-2 text-sm font-semibold text-white/85 hover:border-gold hover:text-white">
                {s.name}
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
