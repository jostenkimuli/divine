import type { Metadata } from "next";
import { AlertCircle } from "lucide-react";
import { PageHero } from "@/components/ui/page-hero";
import {
  getCmsContent,
  getCmsItems,
  getSiteProfile,
} from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getCmsContent("privacy.hero");
  return {
    title: hero.title || "Privacy Notice",
    description: hero.body || "Privacy information for this website.",
    alternates: { canonical: "/privacy" },
  };
}

export default async function PrivacyPage() {
  const [hero, notice, sections, profile] = await Promise.all([
    getCmsContent("privacy.hero"),
    getCmsContent("privacy.notice"),
    getCmsItems("privacy.sections"),
    getSiteProfile(),
  ]);

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.body}
      />

      <section className="section-pad bg-white">
        <div className="container-page max-w-4xl">
          {notice.body ? (
            <div className="mb-8 flex items-start gap-3 rounded-lg border border-gold/40 bg-gold-pale p-5">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-burgundy" aria-hidden="true" />
              <p className="text-sm leading-6 text-navy/75">{notice.body}</p>
            </div>
          ) : null}

          <div className="space-y-10">
            {sections.map((section) => (
              <section key={section.id}>
                {section.title ? (
                  <h2 className="font-display text-2xl font-semibold text-navy">{section.title}</h2>
                ) : null}
                {section.body ? (
                  <p className="mt-3 text-sm leading-7 text-muted">
                    {section.body}
                    {section.title === "Privacy contact" && profile.contact.email ? (
                      <>
                        {" "}
                        <a href={`mailto:${profile.contact.email}`} className="font-semibold text-burgundy underline underline-offset-4">
                          {profile.contact.email}
                        </a>
                      </>
                    ) : null}
                  </p>
                ) : null}
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
