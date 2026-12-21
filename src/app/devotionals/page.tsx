import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import { formatShortDate } from "@/lib/format";
import {
  getCmsContent,
  getCmsLabels,
  getPublishedDevotionals,
} from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getCmsContent("devotionals.hero");
  return {
    title: hero.title || "Devotionals & Bible Study",
    description: hero.body || "Approved devotionals and Bible study resources.",
    alternates: { canonical: "/devotionals" },
  };
}

export default async function DevotionalsPage() {
  const [devotionals, hero, resources, empty, study, labels] = await Promise.all([
    getPublishedDevotionals(),
    getCmsContent("devotionals.hero"),
    getCmsContent("devotionals.resources"),
    getCmsContent("devotionals.empty"),
    getCmsContent("devotionals.study"),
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
            eyebrow={resources.eyebrow}
            title={resources.title}
            description={resources.body}
          />

          {devotionals.length ? (
            <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {devotionals.map((devotional) => (
                <article
                  key={devotional.id}
                  className="flex flex-col rounded-xl border border-line bg-ivory p-6 shadow-card"
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-burgundy">
                    {formatShortDate(devotional.publishDate)}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-semibold leading-tight text-navy">
                    {devotional.title}
                  </h3>
                  {devotional.scriptureReference ? (
                    <p className="mt-2 text-sm font-semibold text-navy/75">
                      {devotional.scriptureReference}
                    </p>
                  ) : null}
                  {devotional.authorName ? (
                    <p className="mt-1 text-xs text-muted">{devotional.authorName}</p>
                  ) : null}
                  {labels.readMore ? (
                    <Link
                      href={`/devotionals/${devotional.slug}`}
                      className="mt-6 inline-flex items-center gap-1.5 self-start text-sm font-bold text-burgundy hover:underline"
                    >
                      {labels.readMore}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  ) : null}
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-9">
              <EmptyState
                icon={BookOpen}
                title={empty.title}
                description={empty.body || resources.summary}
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

      <section className="section-pad bg-ivory">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow={study.eyebrow}
              title={study.title}
              description={study.body}
            />
          </div>
          {study.primaryLabel && study.primaryHref ? (
            <div className="lg:col-span-5 lg:justify-self-end">
              <ButtonLink href={study.primaryHref} variant="navy">{study.primaryLabel}</ButtonLink>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
