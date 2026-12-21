import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeaderNav } from "@/components/layout/site-header-nav";
import { getSiteProfile } from "@/lib/public-content";
import { siteConfig } from "@/lib/site-config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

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

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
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
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-white text-navy antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
          }}
        />
        <a
          href="#main-content"
          className="fixed top-3 left-3 z-[100] -translate-y-20 rounded-md bg-gold px-4 py-2 text-sm font-bold text-navy transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-navy"
        >
          Skip to main content
        </a>
        <SiteHeaderNav />
        <main id="main-content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
