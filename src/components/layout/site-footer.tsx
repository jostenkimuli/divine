import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { cmsLabelFallbacks } from "@/lib/cms-bootstrap";
import {
  getCmsContent,
  getCmsLabels,
  getCmsMediaLink,
  getCmsNavigation,
  getSiteProfile,
} from "@/lib/public-content";
import type { NavItem } from "@/lib/site-config";

function FooterLink({ item }: { item: NavItem }) {
  if (item.isExternal || item.openInNewTab) {
    return (
      <a
        href={item.href}
        target={item.openInNewTab ? "_blank" : undefined}
        rel={item.openInNewTab ? "noopener noreferrer" : undefined}
        className="text-sm text-white/70 transition-colors hover:text-white"
      >
        {item.label}
      </a>
    );
  }
  return (
    <Link href={item.href} className="text-sm text-white/70 transition-colors hover:text-white">
      {item.label}
    </Link>
  );
}

function LegalLink({ item }: { item: NavItem }) {
  if (item.isExternal || item.openInNewTab) {
    return (
      <a
        href={item.href}
        target={item.openInNewTab ? "_blank" : undefined}
        rel={item.openInNewTab ? "noopener noreferrer" : undefined}
        className="hover:text-white"
      >
        {item.label}
      </a>
    );
  }
  return <Link href={item.href} className="hover:text-white">{item.label}</Link>;
}

export async function SiteFooter() {
  const year = new Date().getFullYear();
  const [profile, navigation, intro, updates, logo, labels, newsletterLabels] = await Promise.all([
    getSiteProfile(),
    getCmsNavigation(),
    getCmsContent("layout.footer-intro"),
    getCmsContent("layout.footer-updates"),
    getCmsMediaLink("brand.logo"),
    getCmsLabels("layout.labels", cmsLabelFallbacks["layout.labels"]),
    getCmsLabels("newsletter.form", cmsLabelFallbacks["newsletter.form"]),
  ]);
  const primaryPhone = profile.contact.phones[0];

  return (
    <footer className="bg-navy text-white">
      <div className="container-page grid gap-12 py-14 lg:grid-cols-12 lg:gap-8 lg:py-18">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-3">
            <Image
              src={logo.url || "/favicon-96x96.png"}
              width={40}
              height={40}
              alt=""
              className="size-10 shrink-0 object-contain"
            />
            <div>
              <p className="font-display text-lg font-semibold">{intro.title}</p>
              <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.19em] text-gold-light">
                {intro.summary}
              </p>
            </div>
          </div>
          {intro.body ? (
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">{intro.body}</p>
          ) : null}
          <div className="mt-7 flex items-center gap-2 text-xs font-medium text-white/65">
            <MapPin className="size-4 shrink-0 text-gold" aria-hidden="true" />
            <span>{profile.location.address}, {profile.location.city}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 lg:col-span-4">
          {navigation.footerGroups.map((column) => (
            <div key={column.key}>
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">
                {column.label}
              </h2>
              <ul className="mt-5 space-y-3.5">
                {column.links.map((link) => (
                  <li key={`${link.href}-${link.label}`}>
                    <FooterLink item={link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-gold-light">
            {updates.title}
          </h2>
          {updates.body ? (
            <p className="mt-4 max-w-md text-sm leading-6 text-white/65">{updates.body}</p>
          ) : null}
          <div className="mt-5 max-w-md">
            <NewsletterForm compact labels={newsletterLabels} />
          </div>
          <div className="mt-7 space-y-3 text-sm">
            {profile.contact.email ? (
              <a
                href={`mailto:${profile.contact.email}`}
                className="flex items-center gap-3 text-white/72 transition-colors hover:text-white"
              >
                <Mail className="size-4 shrink-0 text-gold" aria-hidden="true" />
                <span className="break-all">{profile.contact.email}</span>
              </a>
            ) : null}
            {primaryPhone ? (
              <a
                href={primaryPhone.href}
                className="flex items-center gap-3 text-white/72 transition-colors hover:text-white"
              >
                <Phone className="size-4 shrink-0 text-gold" aria-hidden="true" />
                <span>{primaryPhone.label}</span>
              </a>
            ) : null}
            {profile.timezoneLabel && labels.serviceTimezone ? (
              <p className="flex items-center gap-3 text-white/72">
                <Clock3 className="size-4 shrink-0 text-gold" aria-hidden="true" />
                <span>{labels.serviceTimezone}: {profile.timezoneLabel}.</span>
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="border-t border-white/12">
        <div className="container-page flex flex-col gap-3 py-5 text-[11px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {profile.name}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {navigation.legalLinks.map((link) => (
              <LegalLink key={`${link.href}-${link.label}`} item={link} />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
