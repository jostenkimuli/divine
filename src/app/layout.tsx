import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeaderNav } from "@/components/layout/site-header-nav";
import { BrandMark } from "@/components/ui/brand-mark";
import { fontVariableClasses } from "@/lib/fonts";
import { getSiteProfile, getTypographySettings } from "@/lib/public-content";
import { siteConfig } from "@/lib/site-config";
import { buildTypographyCss } from "@/lib/typography";
import "./globals.css";

async function TypographyStyles() {
  const typography = await getTypographySettings();
  return <style>{buildTypographyCss(typography)}</style>;
}

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getSiteProfile();
  const siteTitle = `${profile.name} | ${profile.location.city}`;

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: siteTitle,
      template: `%s | ${profile.shortName}`,
    },
    description: profile.description,
    applicationName: profile.name,
    keywords: [
      "church in Kampala",
      "worship Uganda",
      "Bible study Kampala",
      "prayer and care",
      profile.name,
    ],
    openGraph: {
      type: "website",
      locale: "en_UG",
      siteName: profile.name,
      title: siteTitle,
      description: profile.description,
    },
    twitter: {
      card: "summary_large_image",
      title: profile.name,
      description: profile.description,
    },
  };
}

async function OrganizationJsonLd() {
  const profile = await getSiteProfile();
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Church",
    name: profile.name,
    url: siteConfig.url,
    email: profile.contact.email,
    telephone: profile.contact.phones.map((phone) => phone.href.replace("tel:", "")),
    address: {
      "@type": "PostalAddress",
      streetAddress: profile.location.address,
      addressLocality: "Kampala",
      addressCountry: "UG",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
      }}
    />
  );
}

// Static, database-free header shell matching SiteHeader's topbar + navbar height
// (108px mobile / 118px desktop) so the page shell streams without layout shift.
function HeaderFallback() {
  return (
    <div>
      <div className="flex h-9 items-center justify-center bg-navy" />
      <div className="border-b border-line/80 bg-white">
        <div className="container-page flex h-[72px] items-center justify-between gap-4 lg:h-[82px]">
          <BrandMark />
          <div className="hidden items-center gap-3 xl:flex" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={index} className="h-3 w-16 animate-pulse rounded-full bg-ivory" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={fontVariableClasses}>
      <body className="min-h-screen bg-white text-navy antialiased">
        <Suspense fallback={null}>
          <TypographyStyles />
        </Suspense>
        <Suspense fallback={null}>
          <OrganizationJsonLd />
        </Suspense>
        <a
          href="#main-content"
          className="fixed top-3 left-3 z-[100] -translate-y-20 rounded-md bg-gold px-4 py-2 text-sm font-bold text-navy transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-navy"
        >
          Skip to main content
        </a>
        <Suspense fallback={<HeaderFallback />}>
          <SiteHeaderNav />
        </Suspense>
        <main id="main-content">{children}</main>
        <Suspense fallback={null}>
          <SiteFooter />
        </Suspense>
      </body>
    </html>
  );
}
