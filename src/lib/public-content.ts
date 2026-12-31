import { and, asc, desc, eq, gte, isNull, lte, or } from "drizzle-orm";
import { getOptionalDatabase } from "@/db";
import {
  announcements,
  contentBlocks,
  contentItems,
  devotionals,
  events,
  mediaLinks,
  ministries,
  ministryEvents,
  ministryHighlights,
  ministryLeaders,
  ministryPages,
  navigationGroups,
  navigationItems,
  pages,
  sermons,
  serviceHighlights,
  servicePages,
  serviceSchedules,
  serviceTestimonies,
  siteSettings,
} from "@/db/schema";
import bootstrapData from "@/lib/bootstrap-data.json";
import {
  cmsContentSeeds,
  cmsItemSeeds,
  cmsMediaLinkSeeds,
  cmsNavGroupSeeds,
  cmsNavItemSeeds,
} from "@/lib/cms-bootstrap";
import { siteConfig, type NavItem } from "@/lib/site-config";
import {
  DEFAULT_TYPOGRAPHY,
  normalizeTypographySettings,
  TYPOGRAPHY_SETTING_KEY,
  type TypographySettings,
} from "@/lib/typography";

export type PublicMinistry = {
  slug: string;
  name: string;
  description: string;
  meetingDetails: string | null;
  imageKey: string | null;
};

export type PublicEvent = typeof events.$inferSelect;
export type PublicSermon = typeof sermons.$inferSelect;
export type PublicDevotional = typeof devotionals.$inferSelect;
export type PublicPage = typeof pages.$inferSelect;

export async function getPublishedMinistries(): Promise<PublicMinistry[]> {
  const database = await getOptionalDatabase();
  if (!database) {
    return siteConfig.ministries.map((ministry) => ({
      slug: ministry.id,
      name: ministry.title,
      description: ministry.description,
      meetingDetails: ministry.meeting ?? null,
      imageKey: null,
    }));
  }

  const rows = await database
    .select()
    .from(ministries)
    .where(eq(ministries.status, "published"))
    .orderBy(asc(ministries.name));

  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    description: row.description,
    meetingDetails: row.meetingDetails,
    imageKey: row.imageKey,
  }));
}

export async function getPublishedMinistryBySlug(slug: string) {
  const database = await getOptionalDatabase();
  if (!database) return null;
  const [row] = await database
    .select()
    .from(ministries)
    .where(and(eq(ministries.slug, slug), eq(ministries.status, "published")))
    .limit(1);
  return row ?? null;
}

export async function getUpcomingEvents(limit = 12): Promise<PublicEvent[]> {
  const database = await getOptionalDatabase();
  if (!database) return [];

  return database
    .select()
    .from(events)
    .where(and(eq(events.status, "published"), gte(events.startsAt, new Date())))
    .orderBy(asc(events.startsAt))
    .limit(limit);
}

export async function getEventBySlug(slug: string) {
  const database = await getOptionalDatabase();
  if (!database) return null;
  const [row] = await database
    .select()
    .from(events)
    .where(and(eq(events.slug, slug), eq(events.status, "published")))
    .limit(1);
  return row ?? null;
}

export async function getPublishedSermons(limit = 12): Promise<PublicSermon[]> {
  const database = await getOptionalDatabase();
  if (!database) return [];

  return database
    .select()
    .from(sermons)
    .where(eq(sermons.status, "published"))
    .orderBy(desc(sermons.publishedAt))
    .limit(limit);
}

export async function getSermonBySlug(slug: string) {
  const database = await getOptionalDatabase();
  if (!database) return null;
  const [row] = await database
    .select()
    .from(sermons)
    .where(and(eq(sermons.slug, slug), eq(sermons.status, "published")))
    .limit(1);
  return row ?? null;
}

export async function getPublishedDevotionals(limit = 12): Promise<PublicDevotional[]> {
  const database = await getOptionalDatabase();
  if (!database) return [];

  return database
    .select()
    .from(devotionals)
    .where(eq(devotionals.status, "published"))
    .orderBy(desc(devotionals.publishDate))
    .limit(limit);
}

export async function getDevotionalBySlug(slug: string) {
  const database = await getOptionalDatabase();
  if (!database) return null;
  const [row] = await database
    .select()
    .from(devotionals)
    .where(and(eq(devotionals.slug, slug), eq(devotionals.status, "published")))
    .limit(1);
  return row ?? null;
}

export async function getPublishedPages(): Promise<PublicPage[]> {
  const database = await getOptionalDatabase();
  if (!database) return [];
  return database
    .select()
    .from(pages)
    .where(eq(pages.status, "published"))
    .orderBy(desc(pages.publishedAt));
}

export async function getPublishedPageBySlug(slug: string) {
  const database = await getOptionalDatabase();
  if (!database) return null;
  const [row] = await database
    .select()
    .from(pages)
    .where(and(eq(pages.slug, slug), eq(pages.status, "published")))
    .limit(1);
  return row ?? null;
}

export async function getActiveAnnouncement() {
  const database = await getOptionalDatabase();
  if (!database) return null;
  const now = new Date();

  const [row] = await database
    .select()
    .from(announcements)
    .where(
      and(
        eq(announcements.status, "published"),
        or(isNull(announcements.startsAt), lte(announcements.startsAt, now)),
        or(isNull(announcements.endsAt), gte(announcements.endsAt, now)),
      ),
    )
    .orderBy(desc(announcements.priority))
    .limit(1);

  return row ?? null;
}

async function readPublicSettings(
  database: NonNullable<Awaited<ReturnType<typeof getOptionalDatabase>>>,
): Promise<Record<string, unknown>> {
  const rows = await database
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.isPublic, true));

  return Object.fromEntries(rows.map((row) => [row.settingKey, row.settingValue]));
}

export async function getPublicSettings(): Promise<Record<string, unknown>> {
  const database = await getOptionalDatabase();
  if (!database) return {};
  return readPublicSettings(database);
}

export async function getTypographySettings(): Promise<TypographySettings> {
  const database = await getOptionalDatabase();
  if (!database) return DEFAULT_TYPOGRAPHY;

  try {
    const [row] = await database
      .select({ settingValue: siteSettings.settingValue })
      .from(siteSettings)
      .where(eq(siteSettings.settingKey, TYPOGRAPHY_SETTING_KEY))
      .limit(1);

    return row ? normalizeTypographySettings(row.settingValue) : DEFAULT_TYPOGRAPHY;
  } catch {
    return DEFAULT_TYPOGRAPHY;
  }
}

export type PublicServicePage = typeof servicePages.$inferSelect;
export type PublicServiceHighlight = typeof serviceHighlights.$inferSelect;
export type PublicServiceTestimony = typeof serviceTestimonies.$inferSelect;

type BootstrapServicePage = {
  slug: string; name: string; dayLabel: string; timeLabel: string;
  description?: string; nextWorship?: string; nextTheme?: string; nextPreacher?: string; nextScriptures?: string;
  previousStreamUrl?: string; previousStreamTitle?: string; sortOrder?: number;
};
type BootstrapHighlight = { serviceSlug: string; caption?: string; imageUrl?: string; sortOrder?: number };
type BootstrapTestimony = {
  serviceSlug: string;
  authorName: string;
  residence?: string;
  message: string;
  kind?: string;
  imageUrl?: string;
  imageKey?: string;
};
type BootstrapMinistryPage = {
  slug: string; name: string; description?: string; vision?: string; mission?: string; meetingDetails?: string; streamUrl?: string; streamTitle?: string; sortOrder?: number;
};
type BootstrapMinistryHighlight = { ministrySlug: string; caption?: string; imageUrl?: string; sortOrder?: number };
type BootstrapMinistryLeader = {
  ministrySlug: string;
  name: string;
  role: string;
  bio?: string;
  imageUrl?: string;
  imageKey?: string;
  sortOrder?: number;
};
type BootstrapMinistryEvent = { ministrySlug: string; title: string; startsAt: string; endsAt?: string; location?: string; description?: string };

const bootstrap = bootstrapData as unknown as {
  servicePages?: BootstrapServicePage[];
  serviceHighlights?: BootstrapHighlight[];
  serviceTestimonies?: BootstrapTestimony[];
  ministryPages?: BootstrapMinistryPage[];
  ministryHighlights?: BootstrapMinistryHighlight[];
  ministryLeaders?: BootstrapMinistryLeader[];
  ministryEvents?: BootstrapMinistryEvent[];
};

const fallbackServicePages: PublicServicePage[] = (bootstrap.servicePages ?? []).map((p, i) => ({
  id: p.slug,
  slug: p.slug,
  name: p.name,
  dayLabel: p.dayLabel,
  timeLabel: p.timeLabel,
  description: p.description ?? null,
  nextWorship: p.nextWorship ?? null,
  nextTheme: p.nextTheme ?? null,
  nextPreacher: p.nextPreacher ?? null,
  nextScriptures: p.nextScriptures ?? null,
  nextServiceAt: null,
  previousStreamUrl: p.previousStreamUrl ?? null,
  previousStreamTitle: p.previousStreamTitle ?? null,
  heroImageKey: null,
  status: "published" as const,
  sortOrder: p.sortOrder ?? i,
  createdBy: null,
  updatedBy: null,
  createdAt: new Date(0),
  updatedAt: new Date(0),
}));

function fallbackHighlights(slugOrId: string): PublicServiceHighlight[] {
  return (bootstrap.serviceHighlights ?? [])
    .filter((h) => h.serviceSlug === slugOrId)
    .map((h, i) => ({
      id: `${slugOrId}-h-${i}`,
      servicePageId: slugOrId,
      caption: h.caption ?? null,
      imageUrl: h.imageUrl ?? null,
      imageKey: null,
      sortOrder: h.sortOrder ?? i,
      createdAt: new Date(0),
    }));
}

function fallbackTestimonies(slugOrId: string): PublicServiceTestimony[] {
  return (bootstrap.serviceTestimonies ?? [])
    .filter((t) => t.serviceSlug === slugOrId)
    .map((t, i) => ({
      id: `${slugOrId}-t-${i}`,
      servicePageId: slugOrId,
      authorName: t.authorName,
      residence: t.residence ?? null,
      message: t.message,
      kind: t.kind ?? "comment",
      status: "approved",
      imageUrl: t.imageUrl ?? null,
      imageKey: t.imageKey ?? null,
      createdAt: new Date(0),
    }));
}

export async function getPublishedServicePages(): Promise<PublicServicePage[]> {
  const database = await getOptionalDatabase();
  if (!database) return fallbackServicePages;
  return database
    .select()
    .from(servicePages)
    .where(eq(servicePages.status, "published"))
    .orderBy(asc(servicePages.sortOrder), asc(servicePages.name));
}

export async function getServicePageBySlug(slug: string) {
  const database = await getOptionalDatabase();
  if (!database) return fallbackServicePages.find((p) => p.slug === slug) ?? null;
  const [row] = await database
    .select()
    .from(servicePages)
    .where(and(eq(servicePages.slug, slug), eq(servicePages.status, "published")))
    .limit(1);
  return row ?? null;
}

export async function getServiceHighlights(servicePageId: string, slugFallback?: string): Promise<PublicServiceHighlight[]> {
  const database = await getOptionalDatabase();
  if (!database) return fallbackHighlights(slugFallback ?? servicePageId);
  return database
    .select()
    .from(serviceHighlights)
    .where(eq(serviceHighlights.servicePageId, servicePageId))
    .orderBy(asc(serviceHighlights.sortOrder), asc(serviceHighlights.createdAt));
}

export async function getServiceTestimonies(servicePageId: string, slugFallback?: string): Promise<PublicServiceTestimony[]> {
  const database = await getOptionalDatabase();
  if (!database) return fallbackTestimonies(slugFallback ?? servicePageId);
  return database
    .select()
    .from(serviceTestimonies)
    .where(and(eq(serviceTestimonies.servicePageId, servicePageId), eq(serviceTestimonies.status, "approved")))
    .orderBy(desc(serviceTestimonies.createdAt))
    .limit(30);
}

export type PublicMinistryPage = typeof ministryPages.$inferSelect;
export type PublicMinistryHighlight = typeof ministryHighlights.$inferSelect;
export type PublicMinistryLeader = typeof ministryLeaders.$inferSelect;
export type PublicMinistryEvent = typeof ministryEvents.$inferSelect;

const fallbackMinistryPages: PublicMinistryPage[] = (bootstrap.ministryPages ?? []).map((p, i) => ({
  id: p.slug,
  slug: p.slug,
  name: p.name,
  description: p.description ?? null,
  vision: p.vision ?? null,
  mission: p.mission ?? null,
  meetingDetails: p.meetingDetails ?? null,
  streamUrl: p.streamUrl ?? null,
  streamTitle: p.streamTitle ?? null,
  imageKey: null,
  status: "published" as const,
  sortOrder: p.sortOrder ?? i,
  createdBy: null,
  updatedBy: null,
  createdAt: new Date(0),
  updatedAt: new Date(0),
}));

export async function getPublishedMinistryPages(): Promise<PublicMinistryPage[]> {
  const database = await getOptionalDatabase();
  if (!database) return fallbackMinistryPages;
  return database
    .select()
    .from(ministryPages)
    .where(eq(ministryPages.status, "published"))
    .orderBy(asc(ministryPages.sortOrder), asc(ministryPages.name));
}

export async function getMinistryPageBySlug(slug: string) {
  const database = await getOptionalDatabase();
  if (!database) return fallbackMinistryPages.find((p) => p.slug === slug) ?? null;
  const [row] = await database
    .select()
    .from(ministryPages)
    .where(and(eq(ministryPages.slug, slug), eq(ministryPages.status, "published")))
    .limit(1);
  return row ?? null;
}

export async function getMinistryHighlights(ministryPageId: string, slugFallback?: string): Promise<PublicMinistryHighlight[]> {
  const database = await getOptionalDatabase();
  if (!database) {
    return (bootstrap.ministryHighlights ?? [])
      .filter((h) => h.ministrySlug === (slugFallback ?? ministryPageId))
      .map((h, i) => ({
        id: `${slugFallback ?? ministryPageId}-h-${i}`,
        ministryPageId: slugFallback ?? ministryPageId,
        caption: h.caption ?? null,
        imageUrl: h.imageUrl ?? null,
        imageKey: null,
        sortOrder: h.sortOrder ?? i,
        createdAt: new Date(0),
      }));
  }
  return database
    .select()
    .from(ministryHighlights)
    .where(eq(ministryHighlights.ministryPageId, ministryPageId))
    .orderBy(asc(ministryHighlights.sortOrder), asc(ministryHighlights.createdAt));
}

export async function getMinistryLeaders(ministryPageId: string, slugFallback?: string): Promise<PublicMinistryLeader[]> {
  const database = await getOptionalDatabase();
  if (!database) {
    return (bootstrap.ministryLeaders ?? [])
      .filter((l) => l.ministrySlug === (slugFallback ?? ministryPageId))
      .map((l, i) => ({
        id: `${slugFallback ?? ministryPageId}-l-${i}`,
        ministryPageId: slugFallback ?? ministryPageId,
        name: l.name,
        role: l.role,
        bio: l.bio ?? null,
        imageUrl: l.imageUrl ?? null,
        imageKey: l.imageKey ?? null,
        sortOrder: l.sortOrder ?? i,
        createdAt: new Date(0),
      }));
  }
  return database
    .select()
    .from(ministryLeaders)
    .where(eq(ministryLeaders.ministryPageId, ministryPageId))
    .orderBy(asc(ministryLeaders.sortOrder), asc(ministryLeaders.createdAt));
}

export async function getMinistryEvents(ministryPageId: string, slugFallback?: string): Promise<PublicMinistryEvent[]> {
  const database = await getOptionalDatabase();
  if (!database) {
    return (bootstrap.ministryEvents ?? [])
      .filter((e) => e.ministrySlug === (slugFallback ?? ministryPageId))
      .map((e, i) => ({
        id: `${slugFallback ?? ministryPageId}-e-${i}`,
        ministryPageId: slugFallback ?? ministryPageId,
        title: e.title,
        startsAt: new Date(e.startsAt),
        endsAt: e.endsAt ? new Date(e.endsAt) : null,
        location: e.location ?? null,
        description: e.description ?? null,
        status: "published" as const,
        createdAt: new Date(0),
      }));
  }
  return database
    .select()
    .from(ministryEvents)
    .where(and(eq(ministryEvents.ministryPageId, ministryPageId), eq(ministryEvents.status, "published"), gte(ministryEvents.startsAt, new Date())))
    .orderBy(asc(ministryEvents.startsAt));
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.length ? value : fallback;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replaceAll("&", "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function formatClockTime(value: string) {
  const [hourText, minuteText = "00"] = value.split(":");
  const hour = Number(hourText);
  if (!Number.isFinite(hour)) return value;
  const suffix = hour >= 12 ? "PM" : "AM";
  const display = hour % 12 || 12;
  return `${display}:${minuteText.padStart(2, "0")} ${suffix}`;
}

export async function getSiteProfile() {
  const database = await getOptionalDatabase();
  const settings = database ? await readPublicSettings(database) : {};
  const useFallback = !database;
  const pick = (value: unknown, fallback = "") =>
    useFallback ? text(value, fallback) : typeof value === "string" && value.length > 0 ? value : "";
  const organization =
    settings.organization && typeof settings.organization === "object"
      ? (settings.organization as Record<string, unknown>)
      : {};
  const rawPhones = organization.phones;
  const phones = Array.isArray(rawPhones)
    ? rawPhones
        .map((phone, index) => {
          if (typeof phone === "string") {
            return {
              label: pick(phone, useFallback ? `Phone ${index + 1}` : ""),
              href: pick(`tel:${phone.replace(/[^\d+]/g, "")}`),
            };
          }
          if (phone && typeof phone === "object") {
            const item = phone as Record<string, unknown>;
            const value = text(item.value);
            const href = text(item.href, value ? `tel:${value.replace(/[^\d+]/g, "")}` : "");
            return {
              label: pick(item.label ?? item.value, useFallback ? `Phone ${index + 1}` : ""),
              href: pick(href),
            };
          }
          return null;
        })
        .filter((phone): phone is { label: string; href: string } => Boolean(phone?.label))
    : useFallback
      ? siteConfig.contact.phones
      : [];
  const descriptionValue =
    settings.description === undefined ? organization.description : settings.description;

  return {
    name: pick(organization.name, siteConfig.name),
    shortName: pick(organization.shortName, siteConfig.shortName),
    description: pick(descriptionValue, siteConfig.description),
    timezone: pick(organization.timezone, siteConfig.timezone),
    timezoneLabel: pick(settings.timezoneLabel, siteConfig.timezoneLabel),
    currency: pick(organization.currency, siteConfig.currency),
    vision: pick(settings.vision, siteConfig.vision),
    mission: pick(settings.mission, siteConfig.mission),
    location: {
      address: pick(organization.address, siteConfig.location.address),
      city: pick(organization.city, siteConfig.location.city),
    },
    contact: {
      email: pick(organization.email, siteConfig.contact.email),
      phones,
    },
    languages: Array.isArray(settings.languages)
      ? settings.languages.filter((item): item is string => typeof item === "string" && item.length > 0)
      : useFallback
        ? siteConfig.languages
        : [],
  };
}

export type PublicServiceSchedule = {
  id: string;
  category: "Sunday Service" | "Midweek Programme";
  day: string;
  title: string;
  time: string;
  endTime?: string;
  note?: string;
  needsReview: boolean;
};

const dayNames = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
] as const;

export async function getPublicServiceSchedules(): Promise<PublicServiceSchedule[]> {
  const database = await getOptionalDatabase();
  if (!database) {
    return siteConfig.schedules.map((schedule) => ({ ...schedule, needsReview: schedule.needsReview ?? false }));
  }

  const rows = await database
    .select()
    .from(serviceSchedules)
    .where(eq(serviceSchedules.isActive, true))
    .orderBy(asc(serviceSchedules.sortOrder), asc(serviceSchedules.dayOfWeek), asc(serviceSchedules.startTime));

  return rows.map((row) => ({
    id: slugify(row.title),
    category: row.dayOfWeek === 7 ? "Sunday Service" : "Midweek Programme",
    day: dayNames[row.dayOfWeek] ?? "Sunday",
    title: row.title,
    time: formatClockTime(row.startTime),
    endTime: row.endTime ? formatClockTime(row.endTime) : undefined,
    note: row.description ?? undefined,
    needsReview: row.needsReview,
  }));
}

export type CmsContent = {
  key: string;
  eyebrow: string;
  title: string;
  summary: string;
  body: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  imageKey: string;
  videoUrl: string;
};

const contentSeedByKey = new Map(cmsContentSeeds.map((seed) => [seed.key, seed]));
const emptyContent = (key: string): CmsContent => ({
  key, eyebrow: "", title: "", summary: "", body: "",
  primaryLabel: "", primaryHref: "", secondaryLabel: "", secondaryHref: "", imageKey: "", videoUrl: "",
});

function normalizeContent(
  key: string,
  row: Record<string, unknown> | undefined,
  useFallback: boolean,
): CmsContent {
  const fallback = useFallback ? contentSeedByKey.get(key) : undefined;
  if (!row) {
    if (!fallback) return emptyContent(key);
    return {
      ...emptyContent(key),
      eyebrow: text(fallback.eyebrow),
      title: text(fallback.title),
      summary: text(fallback.summary),
      body: text(fallback.body),
      primaryLabel: text(fallback.primaryLabel),
      primaryHref: text(fallback.primaryHref),
      secondaryLabel: text(fallback.secondaryLabel),
      secondaryHref: text(fallback.secondaryHref),
      imageKey: text(fallback.imageKey),
      videoUrl: text(fallback.videoUrl),
    };
  }
  return {
    key,
    eyebrow: text(row.eyebrow),
    title: text(row.title),
    summary: text(row.summary),
    body: text(row.body),
    primaryLabel: text(row.primaryLabel),
    primaryHref: text(row.primaryHref),
    secondaryLabel: text(row.secondaryLabel),
    secondaryHref: text(row.secondaryHref),
    imageKey: text(row.imageKey),
    videoUrl: text(row.videoUrl),
  };
}

export async function getCmsContent(key: string): Promise<CmsContent> {
  const database = await getOptionalDatabase();
  if (!database) return normalizeContent(key, undefined, true);

  const [row] = await database
    .select()
    .from(contentBlocks)
    .where(and(eq(contentBlocks.key, key), eq(contentBlocks.status, "published")))
    .limit(1);
  return normalizeContent(key, row as Record<string, unknown> | undefined, false);
}

export type CmsItem = {
  id: string;
  contentKey: string;
  title: string;
  label: string;
  value: string;
  body: string;
  href: string;
  icon: string;
  imageKey: string;
  imageUrl: string;
};

function normalizeItem(row: Record<string, unknown>): CmsItem {
  return {
    id: text(row.id),
    contentKey: text(row.contentKey),
    title: text(row.title),
    label: text(row.label),
    value: text(row.value),
    body: text(row.body),
    href: text(row.href),
    icon: text(row.icon),
    imageKey: text(row.imageKey),
    imageUrl: text(row.imageUrl),
  };
}

export async function getCmsItems(contentKey: string): Promise<CmsItem[]> {
  const database = await getOptionalDatabase();
  if (!database) {
    return cmsItemSeeds
      .filter((seed) => seed.contentKey === contentKey)
      .map((seed, index) => normalizeItem({ ...seed, id: `${contentKey}-${index}` } as Record<string, unknown>));
  }

  const rows = await database
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.contentKey, contentKey), eq(contentItems.status, "published")))
    .orderBy(asc(contentItems.sortOrder), asc(contentItems.createdAt));
  return rows.map((row) => normalizeItem(row as Record<string, unknown>));
}

export async function getCmsLabels(
  contentKey: string,
  fallback: Record<string, string>,
): Promise<Record<string, string>> {
  const database = await getOptionalDatabase();
  if (!database) return fallback;

  const rows = await database
    .select()
    .from(contentItems)
    .where(and(eq(contentItems.contentKey, contentKey), eq(contentItems.status, "published")))
    .orderBy(asc(contentItems.sortOrder), asc(contentItems.createdAt));

  return Object.fromEntries(
    rows
      .filter((row) => row.label)
      .map((row) => [row.label, row.body || row.title || ""]),
  );
}

export type CmsMediaLink = {
  key: string;
  kind: string;
  title: string;
  url: string;
  imageKey: string;
  alt: string;
  caption: string;
};

function normalizeMediaLink(
  key: string,
  row: Record<string, unknown> | undefined,
  useFallback: boolean,
): CmsMediaLink {
  const fallback = cmsMediaLinkSeeds.find((seed) => seed.key === key);
  if (!row) {
    return {
      key, kind: useFallback ? fallback?.kind ?? "image" : "image",
      title: useFallback ? fallback?.title ?? "" : "",
      url: useFallback ? fallback?.url ?? "" : "",
      imageKey: useFallback ? fallback?.imageKey ?? "" : "",
      alt: useFallback ? fallback?.alt ?? "" : "",
      caption: useFallback ? fallback?.caption ?? "" : "",
    };
  }
  return {
    key,
    kind: text(row.kind, useFallback ? fallback?.kind ?? "image" : "image"),
    title: text(row.title),
    url: text(row.url),
    imageKey: text(row.imageKey),
    alt: text(row.alt),
    caption: text(row.caption),
  };
}

export async function getCmsMediaLink(key: string): Promise<CmsMediaLink> {
  const database = await getOptionalDatabase();
  if (!database) return normalizeMediaLink(key, undefined, true);

  const [row] = await database
    .select()
    .from(mediaLinks)
    .where(and(eq(mediaLinks.key, key), eq(mediaLinks.status, "published")))
    .limit(1);
  return normalizeMediaLink(key, row as Record<string, unknown> | undefined, false);
}

export type CmsNavigation = {
  primary: NavItem[];
  footerGroups: Array<{ key: string; label: string; links: NavItem[] }>;
  legalLinks: NavItem[];
};

type RawNavItem = {
  key: string;
  scope: string;
  groupKey: string;
  parentKey: string;
  label: string;
  href: string;
  isExternal: boolean;
  openInNewTab: boolean;
  dynamicChildren: boolean;
  sortOrder: number;
};

export async function getCmsNavigation(
  ministryPages: Array<{ name: string; slug: string }> = [],
): Promise<CmsNavigation> {
  const database = await getOptionalDatabase();
  const groups = database
    ? await database
        .select()
        .from(navigationGroups)
        .where(and(eq(navigationGroups.isActive, true), eq(navigationGroups.scope, "footer")))
        .orderBy(asc(navigationGroups.sortOrder))
    : cmsNavGroupSeeds.map((seed) => ({ ...seed, isActive: true }));
  const rows = database
    ? await database
        .select()
        .from(navigationItems)
        .where(and(eq(navigationItems.isActive, true), eq(navigationItems.status, "published")))
        .orderBy(asc(navigationItems.sortOrder))
    : cmsNavItemSeeds.map((seed) => ({
        ...seed,
        groupKey: seed.groupKey ?? null,
        parentKey: seed.parentKey ?? null,
        description: null,
        icon: null,
        isExternal: seed.isExternal ?? false,
        openInNewTab: seed.openInNewTab ?? false,
        dynamicChildren: seed.dynamicChildren ?? false,
      }));

  const items: RawNavItem[] = rows.map((row) => ({
    key: text(row.key),
    scope: text(row.scope),
    groupKey: text(row.groupKey),
    parentKey: text(row.parentKey),
    label: text(row.label),
    href: text(row.href),
    isExternal: Boolean(row.isExternal),
    openInNewTab: Boolean(row.openInNewTab),
    dynamicChildren: Boolean(row.dynamicChildren),
    sortOrder: Number(row.sortOrder ?? 0),
  }));

  const toNavItem = (item: RawNavItem, children?: NavItem[]): NavItem => ({
    label: item.label,
    href: item.href,
    ...(children?.length ? { children } : {}),
    ...(item.isExternal ? { isExternal: true } : {}),
    ...(item.openInNewTab ? { openInNewTab: true } : {}),
  });

  const primary = items
    .filter((item) => item.scope === "primary" && !item.parentKey)
    .map((item) => {
      const childItems = items
        .filter((child) => child.scope === "primary" && child.parentKey === item.key)
        .map((child) => toNavItem(child));
      if (item.dynamicChildren) {
        childItems.push(
          ...ministryPages.map((ministry): NavItem => ({
            label: ministry.name,
            href: `/ministries/${ministry.slug}`,
          })),
        );
      }
      return toNavItem(item, childItems);
    });

  const footerGroups = groups
    .filter((group) => text(group.scope, "footer") === "footer" && text(group.key) !== "legal")
    .map((group) => ({
      key: text(group.key),
      label: text(group.label),
      links: items
        .filter((item) => item.scope === "footer" && item.groupKey === text(group.key))
        .map((item) => toNavItem(item)),
    }));

  const legalLinks = items
    .filter((item) => item.scope === "footer" && item.groupKey === "legal")
    .map((item) => toNavItem(item));

  return { primary, footerGroups, legalLinks };
}
