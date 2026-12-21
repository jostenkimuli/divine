import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { formatShortDate } from "@/lib/format";
import { getDevotionalBySlug } from "@/lib/public-content";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const devotional = await getDevotionalBySlug(slug);
  if (!devotional) return { title: "Devotional not found", robots: { index: false } };
  return {
    title: devotional.title,
    description: devotional.scriptureReference ?? "An approved devotional resource.",
    alternates: { canonical: `/devotionals/${devotional.slug}` },
  };
}

export default async function DevotionalDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const devotional = await getDevotionalBySlug(slug);
  if (!devotional) notFound();

  return (
    <>
      <PageHero
        eyebrow="Devotional"
        title={devotional.title}
        description={devotional.scriptureReference ?? "A resource for personal reflection and Bible study."}
      />

      <section className="section-pad bg-white">
        <div className="container-page max-w-3xl">
          <Link
            href="/devotionals"
            className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All devotionals
          </Link>

          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 rounded-xl border border-line bg-ivory p-6 text-sm">
            <p className="font-semibold text-navy">{formatShortDate(devotional.publishDate)}</p>
            {devotional.authorName ? <p className="text-navy/75">{devotional.authorName}</p> : null}
            {devotional.scriptureReference ? (
              <p className="font-semibold text-burgundy">{devotional.scriptureReference}</p>
            ) : null}
          </div>

          <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-navy/85">
            {devotional.body}
          </div>
        </div>
      </section>
    </>
  );
}
