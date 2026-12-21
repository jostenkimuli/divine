import { SiteHeader } from "@/components/layout/site-header";
import {
  getCmsContent,
  getCmsMediaLink,
  getCmsNavigation,
  getPublishedMinistryPages,
} from "@/lib/public-content";

export async function SiteHeaderNav() {
  const [ministryPages, banner, actions, brandCopy, logo] = await Promise.all([
    getPublishedMinistryPages(),
    getCmsContent("layout.header-banner"),
    getCmsContent("layout.header-actions"),
    getCmsContent("layout.footer-intro"),
    getCmsMediaLink("brand.logo"),
  ]);
  const navigation = await getCmsNavigation(ministryPages);

  return (
    <SiteHeader
      navigation={navigation.primary}
      banner={{
        body: banner.body,
        ctaLabel: banner.primaryLabel,
        ctaHref: banner.primaryHref,
      }}
      actions={{
        watchLabel: actions.primaryLabel,
        watchHref: actions.primaryHref,
        giveLabel: actions.secondaryLabel,
        giveHref: actions.secondaryHref,
        locationNote: actions.body,
      }}
      brand={{
        logo: logo.url || "/favicon-96x96.png",
        primaryName: brandCopy.title || "Annointed Divine Word",
        mobileName: "ADWMI",
        secondaryName: brandCopy.summary || "Ministries International",
      }}
    />
  );
}
