import { and, eq, isNull } from "drizzle-orm";
import bootstrapData from "@/lib/bootstrap-data.json";
import permissionData from "@/lib/permissions.json";
import { hashPassword } from "@/lib/crypto";
import { siteConfig } from "@/lib/site-config";
import { DEFAULT_TYPOGRAPHY } from "@/lib/typography";
import type { Database } from "@/db";
import {
  contentBlocks,
  contentItems,
  funds,
  mediaLinks,
  ministries,
  ministryEvents,
  ministryHighlights,
  ministryLeaders,
  ministryPages,
  navigationGroups,
  navigationItems,
  permissions,
  rolePermissions,
  roles,
  serviceHighlights,
  servicePages,
  serviceSchedules,
  serviceTestimonies,
  siteSettings,
  userRoles,
  users,
} from "@/db/schema";
import {
  cmsContentSeeds,
  cmsItemSeeds,
  cmsMediaLinkSeeds,
  cmsNavGroupSeeds,
  cmsNavItemSeeds,
} from "@/lib/cms-bootstrap";

const wildcard = "*";

export async function seedDatabase(database: Database) {
  for (const key of permissionData.permissions) {
    await database
      .insert(permissions)
      .values({ key, description: `Allows ${key.replace(":", " ")} operations.` })
      .onConflictDoNothing({ target: permissions.key });
  }

  const permissionRows = await database.select().from(permissions);
  const permissionByKey = new Map(permissionRows.map((row) => [row.key, row.id]));

  for (const name of Object.keys(permissionData.roles)) {
    await database
      .insert(roles)
      .values({ name, description: `${name.replaceAll("_", " ")} role.` })
      .onConflictDoNothing({ target: roles.name });
  }

  const roleRows = await database.select().from(roles);
  const roleByName = new Map(roleRows.map((row) => [row.name, row.id]));

  for (const [name, keys] of Object.entries(permissionData.roles)) {
    const roleId = roleByName.get(name);
    if (!roleId) continue;

    for (const key of keys) {
      if (key === wildcard) continue;
      const permissionId = permissionByKey.get(key);
      if (!permissionId) continue;

      await database
        .insert(rolePermissions)
        .values({ roleId, permissionId })
        .onConflictDoNothing();
    }
  }

  const adminEmail = (
    process.env.ADMIN_EMAIL ??
    (process.env.NODE_ENV === "production" ? undefined : "admin@adwmi.local")
  )?.toLowerCase();

  if (adminEmail) {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword && process.env.NODE_ENV === "production") {
      throw new Error("ADMIN_PASSWORD is required to seed the first administrator.");
    }

    const [existing] = await database
      .select({ id: users.id, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, adminEmail))
      .limit(1);

    let adminId = existing?.id;
    if (!adminId) {
      const [created] = await database
        .insert(users)
        .values({
          email: adminEmail,
          displayName: process.env.ADMIN_DISPLAY_NAME ?? "Ministry Administrator",
          passwordHash: hashPassword(
            adminPassword ?? (process.env.NODE_ENV === "production" ? "" : "ChangeMe123!"),
          ),
          status: "active",
          emailVerifiedAt: new Date(),
        })
        .returning({ id: users.id });
      adminId = created.id;
    } else if (!existing.passwordHash && adminPassword) {
      await database
        .update(users)
        .set({ passwordHash: hashPassword(adminPassword), updatedAt: new Date() })
        .where(eq(users.id, existing.id));
    }

    const superAdminRoleId = roleByName.get("super_admin");
    if (adminId && superAdminRoleId) {
      await database
        .insert(userRoles)
        .values({ userId: adminId, roleId: superAdminRoleId })
        .onConflictDoNothing();
    }
  }

  const settings = [
    ["organization", bootstrapData.organization],
    ["description", siteConfig.description],
    ["languages", bootstrapData.organization.languages],
    ["vision", bootstrapData.organization.vision],
    ["mission", bootstrapData.organization.mission],
    ["timezoneLabel", siteConfig.timezoneLabel],
    ["typography", DEFAULT_TYPOGRAPHY],
  ] as const;

  for (const [key, value] of settings) {
    await database
      .insert(siteSettings)
      .values({ settingKey: key, settingValue: value, isPublic: true })
      .onConflictDoNothing({ target: siteSettings.settingKey });
  }

  for (const schedule of bootstrapData.schedules) {
    const [existing] = await database
      .select({ id: serviceSchedules.id })
      .from(serviceSchedules)
      .where(
        and(
          eq(serviceSchedules.title, schedule.title),
          eq(serviceSchedules.dayOfWeek, schedule.dayOfWeek),
          eq(serviceSchedules.startTime, schedule.startTime),
        ),
      )
      .limit(1);

    if (existing) continue;

    await database.insert(serviceSchedules).values({
      title: schedule.title,
      dayOfWeek: schedule.dayOfWeek,
      startTime: schedule.startTime,
      endTime: "endTime" in schedule ? schedule.endTime : null,
      venue: "venue" in schedule ? schedule.venue : null,
      description: "description" in schedule ? schedule.description : null,
      isActive: true,
      sortOrder: "sortOrder" in schedule ? schedule.sortOrder : 0,
      timezone: bootstrapData.organization.timezone,
      needsReview: "needsReview" in schedule ? schedule.needsReview : false,
    });
  }

  for (const ministry of bootstrapData.ministries) {
    await database
      .insert(ministries)
      .values({
        slug: ministry.slug,
        name: ministry.name,
        description: ministry.description,
        meetingDetails: "meetingDetails" in ministry ? ministry.meetingDetails : null,
        status: "published",
      })
      .onConflictDoNothing({ target: ministries.slug });
  }

  for (const fund of bootstrapData.funds) {
    await database
      .insert(funds)
      .values({
        code: fund.code,
        name: fund.name,
        isRestricted: fund.isRestricted,
        isActive: true,
      })
      .onConflictDoNothing({ target: funds.code });
  }

  const servicePageRows = "servicePages" in bootstrapData ? (bootstrapData.servicePages as Array<Record<string, unknown>>) : [];
  for (const page of servicePageRows) {
    await database
      .insert(servicePages)
      .values({
        slug: String(page.slug),
        name: String(page.name),
        dayLabel: String(page.dayLabel),
        timeLabel: String(page.timeLabel),
        description: (page.description as string | undefined) ?? null,
        nextWorship: (page.nextWorship as string | undefined) ?? null,
        nextTheme: (page.nextTheme as string | undefined) ?? null,
        nextPreacher: (page.nextPreacher as string | undefined) ?? null,
        nextScriptures: (page.nextScriptures as string | undefined) ?? null,
        previousStreamUrl: (page.previousStreamUrl as string | undefined) ?? null,
        previousStreamTitle: (page.previousStreamTitle as string | undefined) ?? null,
        status: "published",
        sortOrder: Number(page.sortOrder ?? 0),
      })
      .onConflictDoNothing({ target: servicePages.slug });
  }

  const seededServicePages = await database
    .select({ id: servicePages.id, slug: servicePages.slug })
    .from(servicePages);
  const servicePageIdBySlug = new Map(seededServicePages.map((row) => [row.slug, row.id]));

  const highlightRows = "serviceHighlights" in bootstrapData ? (bootstrapData.serviceHighlights as Array<Record<string, unknown>>) : [];
  for (const highlight of highlightRows) {
    const servicePageId = servicePageIdBySlug.get(String(highlight.serviceSlug));
    if (!servicePageId) continue;
    const [existing] = await database
      .select({ id: serviceHighlights.id })
      .from(serviceHighlights)
      .where(and(eq(serviceHighlights.servicePageId, servicePageId), eq(serviceHighlights.sortOrder, Number(highlight.sortOrder ?? 0))))
      .limit(1);
    if (existing) continue;
    await database.insert(serviceHighlights).values({
      servicePageId,
      caption: (highlight.caption as string | undefined) ?? null,
      imageUrl: (highlight.imageUrl as string | undefined) ?? null,
      sortOrder: Number(highlight.sortOrder ?? 0),
    });
  }

  const testimonyRows = "serviceTestimonies" in bootstrapData ? (bootstrapData.serviceTestimonies as Array<Record<string, unknown>>) : [];
  for (const testimony of testimonyRows) {
    const servicePageId = servicePageIdBySlug.get(String(testimony.serviceSlug));
    if (!servicePageId) continue;
    const [existing] = await database
      .select({ id: serviceTestimonies.id })
      .from(serviceTestimonies)
      .where(
        and(
          eq(serviceTestimonies.servicePageId, servicePageId),
          eq(serviceTestimonies.authorName, String(testimony.authorName)),
          eq(serviceTestimonies.message, String(testimony.message)),
        ),
      )
      .limit(1);
    if (existing) continue;
    await database.insert(serviceTestimonies).values({
      servicePageId,
      authorName: String(testimony.authorName),
      residence: (testimony.residence as string | undefined) ?? null,
      message: String(testimony.message),
      kind: String(testimony.kind ?? "comment"),
      status: "approved",
      imageUrl: (testimony.imageUrl as string | undefined) ?? null,
      imageKey: (testimony.imageKey as string | undefined) ?? null,
    });
  }

  const ministryPageRows = "ministryPages" in bootstrapData ? (bootstrapData.ministryPages as Array<Record<string, unknown>>) : [];
  for (const page of ministryPageRows) {
    await database
      .insert(ministryPages)
      .values({
        slug: String(page.slug),
        name: String(page.name),
        description: (page.description as string | undefined) ?? null,
        vision: (page.vision as string | undefined) ?? null,
        mission: (page.mission as string | undefined) ?? null,
        meetingDetails: (page.meetingDetails as string | undefined) ?? null,
        streamUrl: (page.streamUrl as string | undefined) ?? null,
        streamTitle: (page.streamTitle as string | undefined) ?? null,
        status: "published",
        sortOrder: Number(page.sortOrder ?? 0),
      })
      .onConflictDoNothing({ target: ministryPages.slug });
  }

  const seededMinistryPages = await database
    .select({ id: ministryPages.id, slug: ministryPages.slug })
    .from(ministryPages);
  const ministryPageIdBySlug = new Map(seededMinistryPages.map((row) => [row.slug, row.id]));

  const ministryHighlightRows = "ministryHighlights" in bootstrapData ? (bootstrapData.ministryHighlights as Array<Record<string, unknown>>) : [];
  for (const highlight of ministryHighlightRows) {
    const ministryPageId = ministryPageIdBySlug.get(String(highlight.ministrySlug));
    if (!ministryPageId) continue;
    const [existing] = await database
      .select({ id: ministryHighlights.id })
      .from(ministryHighlights)
      .where(and(eq(ministryHighlights.ministryPageId, ministryPageId), eq(ministryHighlights.sortOrder, Number(highlight.sortOrder ?? 0))))
      .limit(1);
    if (existing) continue;
    await database.insert(ministryHighlights).values({
      ministryPageId,
      caption: (highlight.caption as string | undefined) ?? null,
      imageUrl: (highlight.imageUrl as string | undefined) ?? null,
      sortOrder: Number(highlight.sortOrder ?? 0),
    });
  }

  const ministryLeaderRows = "ministryLeaders" in bootstrapData ? (bootstrapData.ministryLeaders as Array<Record<string, unknown>>) : [];
  for (const leader of ministryLeaderRows) {
    const ministryPageId = ministryPageIdBySlug.get(String(leader.ministrySlug));
    if (!ministryPageId) continue;
    const [existing] = await database
      .select({ id: ministryLeaders.id })
      .from(ministryLeaders)
      .where(and(eq(ministryLeaders.ministryPageId, ministryPageId), eq(ministryLeaders.role, String(leader.role)), eq(ministryLeaders.name, String(leader.name))))
      .limit(1);
    if (existing) continue;
    await database.insert(ministryLeaders).values({
      ministryPageId,
      name: String(leader.name),
      role: String(leader.role),
      bio: (leader.bio as string | undefined) ?? null,
      imageUrl: (leader.imageUrl as string | undefined) ?? null,
      imageKey: (leader.imageKey as string | undefined) ?? null,
      sortOrder: Number(leader.sortOrder ?? 0),
    });
  }

  const ministryEventRows = "ministryEvents" in bootstrapData ? (bootstrapData.ministryEvents as Array<Record<string, unknown>>) : [];
  for (const event of ministryEventRows) {
    const ministryPageId = ministryPageIdBySlug.get(String(event.ministrySlug));
    if (!ministryPageId) continue;
    const [existing] = await database
      .select({ id: ministryEvents.id })
      .from(ministryEvents)
      .where(and(eq(ministryEvents.ministryPageId, ministryPageId), eq(ministryEvents.title, String(event.title))))
      .limit(1);
    if (existing) continue;
    await database.insert(ministryEvents).values({
      ministryPageId,
      title: String(event.title),
      startsAt: new Date(String(event.startsAt)),
      endsAt: event.endsAt ? new Date(String(event.endsAt)) : null,
      location: (event.location as string | undefined) ?? null,
      description: (event.description as string | undefined) ?? null,
      status: "published",
    });
  }

  for (const block of cmsContentSeeds) {
    await database
      .insert(contentBlocks)
      .values({
        key: block.key,
        page: block.page,
        section: block.section,
        eyebrow: block.eyebrow ?? null,
        title: block.title ?? null,
        summary: block.summary ?? null,
        body: block.body ?? null,
        primaryLabel: block.primaryLabel ?? null,
        primaryHref: block.primaryHref ?? null,
        secondaryLabel: block.secondaryLabel ?? null,
        secondaryHref: block.secondaryHref ?? null,
        imageKey: block.imageKey ?? null,
        videoUrl: block.videoUrl ?? null,
        sortOrder: block.sortOrder ?? 0,
        status: "published",
      })
      .onConflictDoNothing({ target: contentBlocks.key });
  }

  for (const item of cmsItemSeeds) {
    const title = item.title ?? null;
    const label = item.label ?? null;
    const [existing] = await database
      .select({ id: contentItems.id })
      .from(contentItems)
      .where(
        and(
          eq(contentItems.contentKey, item.contentKey),
          title === null ? isNull(contentItems.title) : eq(contentItems.title, title),
          label === null ? isNull(contentItems.label) : eq(contentItems.label, label),
          eq(contentItems.sortOrder, item.sortOrder ?? 0),
        ),
      )
      .limit(1);
    if (existing) continue;

    await database.insert(contentItems).values({
      contentKey: item.contentKey,
      title: item.title ?? null,
      label: item.label ?? null,
      value: item.value ?? null,
      body: item.body ?? null,
      href: item.href ?? null,
      icon: item.icon ?? null,
      imageKey: item.imageKey ?? null,
      imageUrl: item.imageUrl ?? null,
      sortOrder: item.sortOrder ?? 0,
      status: "published",
    });
  }

  for (const link of cmsMediaLinkSeeds) {
    await database
      .insert(mediaLinks)
      .values({
        key: link.key,
        kind: link.kind,
        title: link.title ?? null,
        url: link.url ?? null,
        imageKey: link.imageKey ?? null,
        alt: link.alt ?? null,
        caption: link.caption ?? null,
        sortOrder: link.sortOrder ?? 0,
        status: "published",
      })
      .onConflictDoNothing({ target: mediaLinks.key });
  }

  for (const group of cmsNavGroupSeeds) {
    await database
      .insert(navigationGroups)
      .values({
        key: group.key,
        label: group.label,
        scope: group.scope,
        sortOrder: group.sortOrder ?? 0,
        isActive: true,
      })
      .onConflictDoNothing({ target: [navigationGroups.scope, navigationGroups.key] });
  }

  for (const item of cmsNavItemSeeds) {
    await database
      .insert(navigationItems)
      .values({
        key: item.key,
        scope: item.scope,
        groupKey: item.groupKey ?? null,
        parentKey: item.parentKey ?? null,
        label: item.label,
        href: item.href,
        description: item.description ?? null,
        icon: item.icon ?? null,
        isExternal: item.isExternal ?? false,
        openInNewTab: item.openInNewTab ?? false,
        dynamicChildren: item.dynamicChildren ?? false,
        isActive: true,
        status: "published",
        sortOrder: item.sortOrder ?? 0,
      })
      .onConflictDoNothing({ target: navigationItems.key });
  }
}
