import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, CalendarDays, Headphones, Radio, Video } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatShortDate } from "@/lib/format";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import {
  getCmsContent,
  getCmsLabels,
  getCmsMediaLink,
  getPublishedSermons,
} from "@/lib/public-content";
import { youtubeEmbedUrl } from "@/lib/youtube";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getCmsContent("worship.hero");
  return {
    title: "Worship & Sermons",
    description: hero.body || "Watch approved ministry broadcasts and find sermons and Bible study resources.",
    alternates: { canonical: "/worship" },
  };
}

export default async function WorshipPage() {
  const [hero, live, liveEmpty, sermonsBlock, study, studyCard, visit, sermons, liveVideo, channel, labels] =
    await Promise.all([
      getCmsContent("worship.hero"),
      getCmsContent("worship.live"),
      getCmsContent("worship.live-empty"),
      getCmsContent("worship.sermons"),
      getCmsContent("worship.study"),
      getCmsContent("worship.study-card"),
      getCmsContent("worship.visit"),
      getPublishedSermons(),
      getCmsMediaLink("worship.live-video"),
      getCmsMediaLink("youtube.channel"),
      getCmsLabels("layout.labels", cmsLabelFallbacks["layout.labels"]),
    ]);

  const embed = youtubeEmbedUrl(liveVideo.url);

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.body}
      />

      <section id="watch-live" className="section-pad scroll-mt-28 bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow={live.eyebrow}
            title={live.title}
            description={live.body}
          />
          <div className="mt-9">
            {embed ? (
              <div className="overflow-hidden rounded-xl border border-line bg-navy shadow-card">
                <div className="aspect-video">
                  <iframe
                    src={embed}
                    title={liveVideo.title || live.title || "Live broadcast"}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>
              </div>
            ) : (
              <EmptyState
                icon={Radio}
                title={liveEmpty.title}
                description={live.summary || liveEmpty.body}
                action={
                  liveEmpty.primaryLabel && liveEmpty.primaryHref ? (
                    <ButtonLink href={liveEmpty.primaryHref} variant="navy">{liveEmpty.primaryLabel}</ButtonLink>
                  ) : undefined
                }
              />
            )}
            {!embed && channel.url ? (
              <p className="mt-5 text-center text-sm">
                <a
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-burgundy hover:underline"
                >
                  <Video className="size-4" aria-hidden="true" />
                  {channel.title || labels.watch}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory">
        <div className="container-page">
          <SectionHeading
            eyebrow={sermonsBlock.eyebrow}
            title={sermonsBlock.title}
            description={sermonsBlock.body}
          />

          {sermons.length ? (
            <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {sermons.map((sermon) => (
                <article key={sermon.id} className="rounded-xl border border-line bg-white p-6 shadow-card">
                  <p className="text-xs font-bold uppercase tracking-wide text-burgundy">
                    {formatShortDate(sermon.publishedAt ?? sermon.recordedAt)}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-semibold leading-tight text-navy">
                    {sermon.title}
                  </h3>
                  {sermon.scriptureReference ? (
                    <p className="mt-2 text-sm font-semibold text-navy/75">{sermon.scriptureReference}</p>
                  ) : null}
                  {sermon.preacherName ? <p className="mt-1 text-xs text-muted">{sermon.preacherName}</p> : null}
                  {sermon.description ? (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted">{sermon.description}</p>
                  ) : null}
                  <div className="mt-5 flex flex-wrap gap-4">
                    <Link href={`/sermons/${sermon.slug}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-burgundy hover:underline">
                      {labels.readMore}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                    {sermon.videoUrl ? (
                      <a href={sermon.videoUrl} rel="noopener noreferrer" target="_blank" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy hover:underline">
                        <Video className="size-4" aria-hidden="true" />
                        {labels.watch}
                      </a>
                    ) : null}
                    {sermon.audioUrl ? (
                      <a href={sermon.audioUrl} rel="noopener noreferrer" target="_blank" className="inline-flex items-center gap-1.5 text-sm font-bold text-navy hover:underline">
                        <Headphones className="size-4" aria-hidden="true" />
                        {labels.listen}
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-9">
              <EmptyState
                icon={Video}
                title="The sermon archive is being prepared"
                description={sermonsBlock.summary}
              />
            </div>
          )}
        </div>
      </section>

      <section id="bible-study" className="section-pad scroll-mt-28 bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-xl bg-navy p-8 text-white shadow-soft soft-grid">
              <BookOpen className="size-10 text-gold" strokeWidth={1.5} aria-hidden="true" />
              {labels.bibleStudy ? <p className="mt-12 text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{labels.bibleStudy}</p> : null}
              {studyCard.title ? <h2 className="mt-3 font-display text-3xl font-semibold">{studyCard.title}</h2> : null}
              {studyCard.summary ? <p className="mt-3 text-sm text-white/65">{studyCard.summary}</p> : null}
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

      <section className="section-pad bg-ivory">
        <div className="container-page rounded-xl border border-line bg-white p-7 sm:p-9">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <CalendarDays className="mt-1 size-6 shrink-0 text-burgundy" aria-hidden="true" />
              <div>
                {visit.title ? <h2 className="font-display text-2xl font-semibold text-navy">{visit.title}</h2> : null}
                {visit.body ? <p className="mt-2 text-sm leading-6 text-muted">{visit.body}</p> : null}
              </div>
            </div>
            {visit.primaryLabel && visit.primaryHref ? (
              <ButtonLink href={visit.primaryHref} variant="navy" className="shrink-0">{visit.primaryLabel}</ButtonLink>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
