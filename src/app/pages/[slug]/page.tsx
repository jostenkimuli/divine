import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/ui/page-hero";
import { getPublishedPageBySlug } from "@/lib/public-content";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);
  if (!page) return { title: "Page not found", robots: { index: false } };
  return {
    title: page.seoTitle ?? page.title,
    description: page.seoDescription ?? page.summary ?? "Approved ministry information.",
    alternates: { canonical: `/pages/${page.slug}` },
  };
}

export default async function PublishedPageDetail({ params }: PageProps) {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);
  if (!page) notFound();

  return (
    <>
      <PageHero
        eyebrow="Ministry information"
        title={page.title}
        description={page.summary ?? "Approved information from the ministry."}
      />

      <section className="section-pad bg-white">
        <div className="container-page max-w-4xl whitespace-pre-wrap text-base leading-8 text-navy/85">
          {page.body}
        </div>
      </section>
    </>
  );
}
