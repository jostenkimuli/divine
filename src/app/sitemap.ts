import type { MetadataRoute } from "next";
import {
  getPublishedDevotionals,
  getPublishedMinistryPages,
  getPublishedPages,
  getPublishedSermons,
  getPublishedServicePages,
  getUpcomingEvents,
} from "@/lib/public-content";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

type SitemapEntry = {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  lastModified?: Date;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: SitemapEntry[] = [
    { path: "", changeFrequency: "weekly" as const, priority: 1 },
    { path: "/about", changeFrequency: "monthly" as const, priority: 0.7 },
    { path: "/services", changeFrequency: "monthly" as const, priority: 0.7 },
    { path: "/ministries", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/worship", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/events", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/devotionals", changeFrequency: "weekly" as const, priority: 0.7 },
    { path: "/give", changeFrequency: "monthly" as const, priority: 0.6 },
    { path: "/prayer", changeFrequency: "monthly" as const, priority: 0.8 },
    { path: "/contact", changeFrequency: "monthly" as const, priority: 0.8 },
    { path: "/privacy", changeFrequency: "yearly" as const, priority: 0.3 },
    { path: "/terms", changeFrequency: "yearly" as const, priority: 0.3 },
  ];

  const [ministries, events, sermons, devotionals, cmsPages, servicePages] = await Promise.all([
    getPublishedMinistryPages(),
    getUpcomingEvents(500),
    getPublishedSermons(500),
    getPublishedDevotionals(500),
    getPublishedPages(),
    getPublishedServicePages(),
  ]);

  const dynamicRoutes: SitemapEntry[] = [
    ...servicePages.map((item) => ({
      path: `/services/${item.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      lastModified: item.updatedAt,
    })),
    ...ministries.map((item) => ({
      path: `/ministries/${item.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: item.updatedAt,
    })),
    ...events.map((item) => ({
      path: `/events/${item.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: item.updatedAt,
    })),
    ...sermons.map((item) => ({
      path: `/sermons/${item.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: item.updatedAt,
    })),
    ...devotionals.map((item) => ({
      path: `/devotionals/${item.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: item.updatedAt,
    })),
    ...cmsPages.map((item) => ({
      path: `/pages/${item.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: item.updatedAt,
    })),
  ];

  return [...staticRoutes, ...dynamicRoutes].map((route) => ({
    url: `${siteConfig.url}${route.path}`,
    lastModified: "lastModified" in route ? route.lastModified : new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
