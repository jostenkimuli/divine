import type { Metadata } from "next";
import { Globe2, HeartHandshake, Languages, Sparkles, UsersRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import { getCmsContent, getCmsItems, getCmsLabels, getSiteProfile } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [hero, profile] = await Promise.all([getCmsContent("about.hero"), getSiteProfile()]);
  return {
    title: "About",
    description: hero.body || `Learn about the vision, mission and purpose of ${profile.name}.`,
    alternates: { canonical: "/about" },
  };
}

const iconByName = {
  sparkles: Sparkles,
  "heart-handshake": HeartHandshake,
  users: UsersRound,
  globe: Globe2,
};

export default async function AboutPage() {
  const [hero, who, governance, languagesCopy, cta, pillars, profile, labels] = await Promise.all([
    getCmsContent("about.hero"),
    getCmsContent("about.who"),
    getCmsContent("about.governance"),
    getCmsContent("about.languages"),
    getCmsContent("about.cta"),
    getCmsItems("about.pillars"),
    getSiteProfile(),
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
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={who.eyebrow}
              title={who.title}
              description={who.body}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {pillars.map((item) => {
              const Icon = iconByName[item.icon as keyof typeof iconByName] ?? Sparkles;
              return (
                <article key={item.id} className="rounded-xl border border-line bg-ivory p-6">
                  <Icon className="size-6 text-burgundy" strokeWidth={1.7} aria-hidden="true" />
                  <h2 className="mt-4 font-display text-xl font-semibold text-navy">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory">
        <div className="container-page grid gap-6 lg:grid-cols-2">
          {profile.vision ? (
            <article className="rounded-xl border border-line bg-white p-7 shadow-card sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">{labels.ourVision}</p>
              <p className="mt-5 font-display text-3xl font-semibold leading-snug text-navy">{profile.vision}</p>
            </article>
          ) : null}
          {profile.mission ? (
            <article className="rounded-xl bg-navy p-7 text-white shadow-card sm:p-9">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{labels.ourMission}</p>
              <p className="mt-5 font-display text-xl font-semibold leading-relaxed">{profile.mission}</p>
            </article>
          ) : null}
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow={governance.eyebrow}
              title={governance.title}
              description={governance.body}
            />
            {governance.summary ? (
              <div className="mt-7 rounded-lg border border-gold/35 bg-gold-pale p-5 text-sm leading-6 text-navy/75">
                {governance.summary}
              </div>
            ) : null}
          </div>
          <aside className="lg:col-span-5">
            <div className="rounded-xl border border-line bg-ivory p-7">
              <Languages className="size-7 text-burgundy" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-semibold text-navy">{languagesCopy.title}</h2>
              {languagesCopy.body ? <p className="mt-3 text-sm leading-6 text-muted">{languagesCopy.body}</p> : null}
              <ul className="mt-5 flex flex-wrap gap-2">
                {profile.languages.map((language) => (
                  <li key={language} className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold text-navy">
                    {language}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="section-pad bg-navy text-white">
        <div className="container-page flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            {cta.eyebrow ? <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">{cta.eyebrow}</p> : null}
            {cta.title ? <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">{cta.title}</h2> : null}
            {cta.body ? <p className="mt-3 text-sm leading-6 text-white/65">{cta.body}</p> : null}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {cta.primaryLabel && cta.primaryHref ? (
              <ButtonLink href={cta.primaryHref} variant="gold">{cta.primaryLabel}</ButtonLink>
            ) : null}
            {cta.secondaryLabel && cta.secondaryHref ? (
              <ButtonLink href={cta.secondaryHref} variant="outlineLight">{cta.secondaryLabel}</ButtonLink>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
