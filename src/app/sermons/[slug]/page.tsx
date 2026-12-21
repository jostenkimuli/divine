import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Headphones, Video } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import { formatShortDate } from "@/lib/format";
import { getSermonBySlug } from "@/lib/public-content";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const sermon = await getSermonBySlug(slug);
  if (!sermon) return { title: "Sermon not found", robots: { index: false } };
  return {
    title: sermon.title,
    description: sermon.description ?? `Sermon by ${sermon.preacherName ?? "ADWMI"}`,
    alternates: { canonical: `/sermons/${sermon.slug}` },
  };
}

export default async function SermonDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const sermon = await getSermonBySlug(slug);
  if (!sermon) notFound();

  return (
    <>
      <PageHero
        eyebrow="Sermon archive"
        title={sermon.title}
        description={sermon.description ?? "An approved teaching resource from the ministry archive."}
      />

      <section className="section-pad bg-white">
        <div className="container-page max-w-4xl">
          <Link
            href="/worship"
            className="inline-flex items-center gap-2 text-sm font-bold text-burgundy hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Worship & sermons
          </Link>

          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 rounded-xl border border-line bg-ivory p-6 text-sm">
            <p className="font-semibold text-navy">
              {formatShortDate(sermon.publishedAt ?? sermon.recordedAt)}
            </p>
            {sermon.preacherName ? <p className="text-navy/75">{sermon.preacherName}</p> : null}
            {sermon.scriptureReference ? (
              <p className="font-semibold text-burgundy">{sermon.scriptureReference}</p>
            ) : null}
          </div>

          {sermon.description ? (
            <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-navy/85">
              {sermon.description}
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            {sermon.videoUrl ? (
              <a
                href={sermon.videoUrl}
                rel="noopener noreferrer"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-lg bg-navy px-5 py-3 text-sm font-bold text-white hover:bg-navy-light"
              >
                <Video className="size-4" aria-hidden="true" />
                Watch message
              </a>
            ) : null}
            {sermon.audioUrl ? (
              <a
                href={sermon.audioUrl}
                rel="noopener noreferrer"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-lg border border-line px-5 py-3 text-sm font-bold text-navy hover:bg-ivory"
              >
                <Headphones className="size-4" aria-hidden="true" />
                Listen
              </a>
            ) : null}
            {sermon.notesKey ? (
              <a
                href={`/api/media/${encodeURIComponent(sermon.notesKey)}`}
                className="inline-flex rounded-lg border border-line px-5 py-3 text-sm font-bold text-navy hover:bg-ivory"
              >
                Download notes
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
