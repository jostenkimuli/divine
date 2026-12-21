import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { MinistriesGrid } from "@/components/home/ministries-grid";
import { ButtonLink } from "@/components/ui/button-link";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import { getCmsContent, getCmsLabels, getPublishedMinistryPages } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getCmsContent("ministries.hero");
  return {
    title: "Ministries",
    description: hero.body || "Explore the ministry activities of Annointed Divine Word Ministries International.",
    alternates: { canonical: "/ministries" },
  };
}

export default async function MinistriesPage() {
  const [hero, directory, getInvolved, ministryPages, labels] = await Promise.all([
    getCmsContent("ministries.hero"),
    getCmsContent("ministries.directory"),
    getCmsContent("ministries.get-involved"),
    getPublishedMinistryPages(),
    getCmsLabels("layout.labels", cmsLabelFallbacks["layout.labels"]),
  ]);

  const ministries = ministryPages.map((ministry) => ({
    slug: ministry.slug,
    name: ministry.name,
    description: ministry.description ?? directory.summary,
    meetingDetails: ministry.meetingDetails,
    imageKey: ministry.imageKey,
  }));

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
            eyebrow={directory.eyebrow}
            title={directory.title}
            description={directory.body}
          />
          <div className="mt-10">
            <MinistriesGrid items={ministries} labels={labels} />
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow={getInvolved.eyebrow}
              title={getInvolved.title}
              description={getInvolved.body}
            />
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            {getInvolved.primaryLabel && getInvolved.primaryHref ? (
              <ButtonLink href={getInvolved.primaryHref} variant="navy">
                {getInvolved.primaryLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
