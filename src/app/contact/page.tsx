import type { Metadata } from "next";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/ui/page-hero";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import {
  getCmsContent,
  getCmsItems,
  getCmsLabels,
  getSiteProfile,
  type CmsItem,
} from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await getCmsContent("contact.hero");
  return {
    title: hero.title || "Contact",
    description: hero.body || "Contact the ministry by phone, email or secure enquiry form.",
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage() {
  const [hero, details, detailItems, profile, layoutLabels, formLabels] = await Promise.all([
    getCmsContent("contact.hero"),
    getCmsContent("contact.details"),
    getCmsItems("contact.details-list"),
    getSiteProfile(),
    getCmsLabels("layout.labels", cmsLabelFallbacks["layout.labels"]),
    getCmsLabels("contact.form", cmsLabelFallbacks["contact.form"]),
  ]);

  const itemsByIcon = new Map<string, CmsItem>(
    detailItems.map((item) => [item.icon, item]),
  );
  const visitItem = itemsByIcon.get("map-pin");
  const phoneItem = itemsByIcon.get("phone");
  const emailItem = itemsByIcon.get("mail");
  const timezoneItem = itemsByIcon.get("clock");

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        description={hero.body}
      />

      <section className="section-pad bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-12 lg:items-start">
          <aside className="lg:col-span-5">
            {layoutLabels.contactDetails ? (
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-burgundy">{layoutLabels.contactDetails}</p>
            ) : null}
            {details.title ? (
              <h2 className="mt-4 font-display text-3xl font-semibold text-navy">{details.title}</h2>
            ) : null}
            <div className="mt-7 space-y-6">
              {visitItem ? (
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-pale text-burgundy">
                    <MapPin className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    {visitItem.title ? <h3 className="text-sm font-bold text-navy">{visitItem.title}</h3> : null}
                    <p className="mt-1 text-sm leading-6 text-muted">
                      {profile.location.address}<br />{profile.location.city}
                    </p>
                    {details.body ? <p className="mt-2 text-xs text-muted/80">{details.body}</p> : null}
                  </div>
                </div>
              ) : null}

              {phoneItem ? (
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-pale text-burgundy">
                    <Phone className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    {phoneItem.title || layoutLabels.call ? (
                      <h3 className="text-sm font-bold text-navy">{phoneItem.title || layoutLabels.call}</h3>
                    ) : null}
                    <div className="mt-1 flex flex-col gap-1">
                      {profile.contact.phones.map((phone) => (
                        <a key={phone.href} href={phone.href} className="text-sm text-muted hover:text-burgundy">
                          {phone.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {emailItem ? (
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-pale text-burgundy">
                    <Mail className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    {emailItem.title || layoutLabels.email ? (
                      <h3 className="text-sm font-bold text-navy">{emailItem.title || layoutLabels.email}</h3>
                    ) : null}
                    {profile.contact.email ? (
                      <a href={`mailto:${profile.contact.email}`} className="mt-1 block break-all text-sm text-muted hover:text-burgundy">
                        {profile.contact.email}
                      </a>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {timezoneItem ? (
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-pale text-burgundy">
                    <Clock3 className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    {timezoneItem.title || layoutLabels.serviceTimezone ? (
                      <h3 className="text-sm font-bold text-navy">{timezoneItem.title || layoutLabels.serviceTimezone}</h3>
                    ) : null}
                    {timezoneItem.body ? <p className="mt-1 text-sm leading-6 text-muted">{timezoneItem.body}</p> : null}
                  </div>
                </div>
              ) : null}
            </div>

            {details.summary ? (
              <div className="mt-8 rounded-lg border border-line bg-ivory p-5">
                {layoutLabels.prayerCareRequest ? (
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-burgundy">{layoutLabels.prayerCareRequest}</p>
                ) : null}
                <p className="mt-2 text-sm leading-6 text-muted">{details.summary}</p>
                {details.primaryLabel && details.primaryHref ? (
                  <a href={details.primaryHref} className="mt-3 inline-block text-sm font-bold text-navy hover:text-burgundy">
                    {details.primaryLabel} →
                  </a>
                ) : null}
              </div>
            ) : null}
          </aside>

          <div className="lg:col-span-7">
            <ContactForm labels={formLabels} />
          </div>
        </div>
      </section>
    </>
  );
}
