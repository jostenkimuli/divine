import type { Metadata } from "next";
import { PrayerForm } from "@/components/forms/prayer-form";
import { PageHero } from "@/components/ui/page-hero";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import {
  getCmsContent,
  getCmsItems,
  getCmsLabels,
  getSiteProfile,
} from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getCmsContent("prayer.hero");
  return {
    title: hero.title || "Prayer & Care",
    description: hero.body || "Share a confidential prayer request with the pastoral care team.",
    alternates: { canonical: "/prayer" },
  };
}

export default async function PrayerPage() {
  const [hero, privacy, guidance, profile, formLabels] = await Promise.all([
    getCmsContent("prayer.hero"),
    getCmsContent("prayer.privacy"),
    getCmsItems("prayer.guidance"),
    getSiteProfile(),
    getCmsLabels("prayer.form", cmsLabelFallbacks["prayer.form"]),
  ]);

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.body}
      />

      <section className="section-pad bg-ivory">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            {privacy.eyebrow ? (
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">{privacy.eyebrow}</p>
            ) : null}
            {privacy.title ? (
              <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-navy">{privacy.title}</h2>
            ) : null}
            <div className="mt-6 space-y-5 text-sm leading-6 text-muted">
              {guidance.map((item) => (
                <p key={item.id}>{item.title || item.body}</p>
              ))}
            </div>
            {privacy.summary ? (
              <div className="mt-7 rounded-lg border border-line bg-white p-5">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-burgundy">{privacy.summary}</p>
                {profile.contact.email ? (
                  <a href={`mailto:${profile.contact.email}`} className="mt-3 block break-all text-sm font-semibold text-navy hover:text-burgundy">
                    {profile.contact.email}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="lg:col-span-7">
            <PrayerForm labels={formLabels} />
          </div>
        </div>
      </section>
    </>
  );
}
