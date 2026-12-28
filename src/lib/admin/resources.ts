import { getTableConfig, type AnyPgTable, PgColumn } from "drizzle-orm/pg-core";
import { z, type ZodTypeAny } from "zod";
import * as schema from "@/db/schema";
import { REDACTED } from "@/lib/admin/constants";
import { decryptSensitive, encryptSensitive } from "@/lib/crypto";

export type ResourceDefinition = {
  table: AnyPgTable;
  label: string;
  read: string;
  write: string;
  sensitive?: string[];
  readOnly?: boolean;
};

export const resources: Record<string, ResourceDefinition> = {
  pages: { table: schema.pages, label: "Pages", read: "content:read", write: "content:write" },
  announcements: {
    table: schema.announcements,
    label: "Announcements",
    read: "content:read",
    write: "content:write",
  },
  ministries: {
    table: schema.ministries,
    label: "Ministries",
    read: "content:read",
    write: "content:write",
  },
  "ministry-pages": {
    table: schema.ministryPages,
    label: "Ministry pages",
    read: "content:read",
    write: "content:write",
  },
  "ministry-highlights": {
    table: schema.ministryHighlights,
    label: "Ministry highlights",
    read: "content:read",
    write: "content:write",
  },
  "ministry-leaders": {
    table: schema.ministryLeaders,
    label: "Ministry leadership",
    read: "content:read",
    write: "content:write",
  },
  "ministry-events": {
    table: schema.ministryEvents,
    label: "Ministry calendar",
    read: "content:read",
    write: "content:write",
  },
  "service-schedules": {
    table: schema.serviceSchedules,
    label: "Service schedules",
    read: "content:read",
    write: "content:write",
  },
  "service-pages": {
    table: schema.servicePages,
    label: "Service pages",
    read: "content:read",
    write: "content:write",
  },
  "service-highlights": {
    table: schema.serviceHighlights,
    label: "Service highlights",
    read: "content:read",
    write: "content:write",
  },
  "service-testimonies": {
    table: schema.serviceTestimonies,
    label: "Service comments",
    read: "content:read",
    write: "content:write",
  },
  events: { table: schema.events, label: "Events", read: "content:read", write: "content:write", sensitive: ["address"] },
  sermons: { table: schema.sermons, label: "Sermons", read: "content:read", write: "content:write" },
  "sermon-tags": {
    table: schema.sermonTags,
    label: "Sermon tags",
    read: "content:read",
    write: "content:write",
  },
  "sermon-tag-links": {
    table: schema.sermonTagLinks,
    label: "Sermon tag links",
    read: "content:read",
    write: "content:write",
  },
  devotionals: {
    table: schema.devotionals,
    label: "Devotionals",
    read: "content:read",
    write: "content:write",
  },
  classes: { table: schema.classes, label: "Classes", read: "content:read", write: "content:write" },
  groups: { table: schema.groups, label: "Groups", read: "content:read", write: "content:write" },
  "site-settings": {
    table: schema.siteSettings,
    label: "Site settings",
    read: "settings:read",
    write: "settings:write",
  },
  "content-blocks": {
    table: schema.contentBlocks,
    label: "Content blocks",
    read: "content:read",
    write: "content:write",
  },
  "content-items": {
    table: schema.contentItems,
    label: "Content items",
    read: "content:read",
    write: "content:write",
  },
  "media-links": {
    table: schema.mediaLinks,
    label: "Media & video links",
    read: "media:read",
    write: "media:write",
  },
  "navigation-groups": {
    table: schema.navigationGroups,
    label: "Navigation groups",
    read: "content:read",
    write: "content:write",
  },
  "navigation-items": {
    table: schema.navigationItems,
    label: "Navigation items",
    read: "content:read",
    write: "content:write",
  },
  media: {
    table: schema.mediaObjects,
    label: "Media library",
    read: "media:read",
    write: "media:write",
  },
  users: {
    table: schema.users,
    label: "Users",
    read: "users:read",
    write: "users:write",
    sensitive: ["phone"],
  },
  roles: { table: schema.roles, label: "Roles", read: "roles:read", write: "roles:write" },
  permissions: {
    table: schema.permissions,
    label: "Permissions",
    read: "roles:read",
    write: "roles:write",
  },
  "user-roles": {
    table: schema.userRoles,
    label: "User roles",
    read: "users:read",
    write: "users:write",
  },
  "role-permissions": {
    table: schema.rolePermissions,
    label: "Role permissions",
    read: "roles:read",
    write: "roles:write",
  },
  "contact-submissions": {
    table: schema.contactSubmissions,
    label: "Contact messages",
    read: "submissions:read",
    write: "submissions:write",
    sensitive: ["email", "phone"],
  },
  "prayer-requests": {
    table: schema.prayerRequests,
    label: "Prayer requests",
    read: "submissions:read",
    write: "submissions:write",
    sensitive: ["requester_name", "contact_value"],
  },
  "newsletter-subscriptions": {
    table: schema.newsletterSubscriptions,
    label: "Newsletter",
    read: "submissions:read",
    write: "submissions:write",
  },
  "event-registrations": {
    table: schema.eventRegistrations,
    label: "Event registrations",
    read: "submissions:read",
    write: "submissions:write",
    sensitive: ["email", "phone", "whatsapp_number", "place_of_residence", "custom_answers"],
  },
  "baptism-applications": {
    table: schema.baptismApplications,
    label: "Baptism applications",
    read: "submissions:read",
    write: "submissions:write",
    sensitive: ["applicant_name", "contact_value"],
  },
  "dedication-applications": {
    table: schema.dedicationApplications,
    label: "Dedication applications",
    read: "submissions:read",
    write: "submissions:write",
    sensitive: ["child_name", "guardian_name", "guardian_contact"],
  },
  "counselling-appointments": {
    table: schema.counsellingAppointments,
    label: "Counselling appointments",
    read: "submissions:read",
    write: "submissions:write",
    sensitive: ["requester_name", "contact_value"],
  },
  "counselling-notes": {
    table: schema.counsellingNotes,
    label: "Counselling notes",
    read: "submissions:read",
    write: "submissions:write",
    sensitive: ["body"],
  },
  members: {
    table: schema.members,
    label: "Members",
    read: "members:read",
    write: "members:write",
    sensitive: ["date_of_birth", "phone", "email", "address"],
  },
  households: { table: schema.households, label: "Households", read: "members:read", write: "members:write" },
  "household-members": {
    table: schema.householdMembers,
    label: "Household members",
    read: "members:read",
    write: "members:write",
  },
  "class-enrolments": {
    table: schema.classEnrolments,
    label: "Class enrolments",
    read: "members:read",
    write: "members:write",
  },
  "group-memberships": {
    table: schema.groupMemberships,
    label: "Group memberships",
    read: "members:read",
    write: "members:write",
  },
  "volunteer-teams": {
    table: schema.volunteerTeams,
    label: "Volunteer teams",
    read: "members:read",
    write: "members:write",
  },
  "volunteer-shifts": {
    table: schema.volunteerShifts,
    label: "Volunteer shifts",
    read: "members:read",
    write: "members:write",
  },
  "volunteer-assignments": {
    table: schema.volunteerAssignments,
    label: "Volunteer assignments",
    read: "members:read",
    write: "members:write",
  },
  "facility-resources": {
    table: schema.facilityResources,
    label: "Facility resources",
    read: "operations:read",
    write: "operations:write",
  },
  "facility-bookings": {
    table: schema.facilityBookings,
    label: "Facility bookings",
    read: "operations:read",
    write: "operations:write",
  },
  funds: { table: schema.funds, label: "Funds", read: "finance:read", write: "finance:write" },
  pledges: { table: schema.pledges, label: "Pledges", read: "finance:read", write: "finance:write" },
  donations: {
    table: schema.donations,
    label: "Donations",
    read: "finance:read",
    write: "finance:write",
    sensitive: ["donor_name"],
  },
  "payment-transactions": {
    table: schema.paymentTransactions,
    label: "Payment transactions",
    read: "finance:read",
    write: "finance:write",
  },
  receipts: { table: schema.receipts, label: "Receipts", read: "finance:read", write: "finance:write" },
  refunds: { table: schema.refunds, label: "Refunds", read: "finance:read", write: "finance:write" },
  "notification-preferences": {
    table: schema.notificationPreferences,
    label: "Notification preferences",
    read: "operations:read",
    write: "operations:write",
  },
  "notification-logs": {
    table: schema.notificationLogs,
    label: "Notification log",
    read: "operations:read",
    write: "operations:write",
  },
  jobs: { table: schema.jobs, label: "Jobs", read: "operations:read", write: "operations:write" },
  "audit-logs": {
    table: schema.auditLogs,
    label: "Audit log",
    read: "audit:read",
    write: "audit:read",
    readOnly: true,
    sensitive: ["ip_address"],
  },
};

const enumValues: Record<string, string[]> = {
  user_status: ["invited", "active", "suspended"],
  content_status: ["draft", "pending_review", "published", "archived"],
  submission_status: ["new", "in_progress", "resolved", "archived"],
  confidentiality_level: ["standard", "restricted"],
  contact_method: ["none", "phone", "email"],
  registration_mode: ["none", "external", "internal"],
  media_visibility: ["public", "private"],
  token_type: ["password_reset", "email_verification"],
};

export type AdminField = {
  key: string;
  name: string;
  dataType: string;
  sqlType: string;
  required: boolean;
  hasDefault: boolean;
  sensitive: boolean;
  options?: string[];
  virtual?: boolean;
};

function columnEntries(table: AnyPgTable) {
  return Object.entries(table).filter(
    (entry): entry is [string, PgColumn] => entry[1] instanceof PgColumn,
  );
}

export function getColumns(resourceKey: string) {
  const resource = resources[resourceKey];
  if (!resource) return {} as Record<string, PgColumn>;
  return Object.fromEntries(columnEntries(resource.table)) as Record<string, PgColumn>;
}

export function getFields(resourceKey: string) {
  const resource = resources[resourceKey];
  if (!resource) return [];

  const fields: AdminField[] = columnEntries(resource.table).map(([key, column]) => ({
    key,
    name: column.name,
    dataType: column.dataType,
    sqlType: column.getSQLType(),
    required: column.notNull,
    hasDefault: column.default !== undefined,
    sensitive: (resource.sensitive ?? []).includes(column.name),
    options: enumValues[column.dataType],
  }));

  if (resourceKey === "users") {
    fields.splice(4, 0, {
      key: "password",
      name: "password",
      dataType: "virtual_password",
      sqlType: "virtual_password",
      required: false,
      hasDefault: false,
      sensitive: true,
      virtual: true,
    });
  }

  return fields;
}

export function getPrimaryKeys(resourceKey: string) {
  const resource = resources[resourceKey];
  if (!resource) return [];

  const { columns, primaryKeys } = getTableConfig(resource.table);
  const primaryNames = new Set(primaryKeys.flatMap((primary) => primary.columns.map((column) => column.name)));
  const entries = columnEntries(resource.table)
    .filter(([, column]) => column.primary || primaryNames.has(column.name))
    .map(([key, column]) => ({ key, name: column.name }));

  if (entries.length) return entries;

  const first = columns[0];
  const key = Object.entries(resource.table).find(([, column]) => column === first)?.[0] ?? "id";
  return [{ key, name: first.name }];
}

function zodForField(field: AdminField) {
  const sqlType = field.sqlType.toLowerCase();
  if (field.options) {
    return z.string().refine((value) => field.options?.includes(value), {
      message: `Choose one of: ${field.options.join(", ")}.`,
    });
  }
  if (sqlType === "uuid") return z.string().uuid();
  if (sqlType === "boolean") return z.boolean();
  if (sqlType.includes("int") || sqlType.includes("numeric") || sqlType.includes("double") || sqlType.includes("real")) {
    return z.union([z.number(), z.string()]).transform((value) => Number(value));
  }
  if (sqlType.includes("timestamp")) {
    return z.union([z.string(), z.date()]).transform((value) => new Date(value));
  }
  if (sqlType === "date") {
    return z.string().refine((value) => /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: "Use a YYYY-MM-DD date.",
    });
  }
  if (sqlType.includes("json")) return z.unknown();
  if (sqlType === "virtual_password") {
    return z.string().min(12, "Use at least 12 characters.").max(256);
  }
  return z.string().max(10000);
}

export function parseFieldValue(field: AdminField, value: unknown) {
  return zodForField(field).parse(value);
}

export function inputSchema(resourceKey: string, mode: "create" | "update") {
  const shape: Record<string, ZodTypeAny> = {};
  const primaryKeys = new Set(
    mode === "update" ? getPrimaryKeys(resourceKey).map((key) => key.key) : [],
  );
  const editable = getFields(resourceKey).filter(
    (field) =>
      !field.virtual &&
      !primaryKeys.has(field.key) &&
      field.key !== "id" &&
      field.key !== "createdAt" &&
      field.key !== "updatedAt",
  );

  for (const field of editable) {
    const base = zodForField(field);
    shape[field.key] =
      mode === "update" || !field.required || field.hasDefault ? base.optional().nullable() : base;
  }

  if (resourceKey === "users") {
    shape.password = zodForField({
      key: "password",
      name: "password",
      dataType: "virtual_password",
      sqlType: "virtual_password",
      required: false,
      hasDefault: false,
      sensitive: true,
      virtual: true,
    }).optional();
  }

  return z.object(shape);
}

export function serializeRow(
  resourceKey: string,
  row: Record<string, unknown>,
  options: { revealSensitive?: boolean } = {},
) {
  const fields = getFields(resourceKey);
  const output: Record<string, unknown> = {};

  for (const field of fields) {
    if (field.virtual) continue;
    if (!(field.key in row)) continue;

    let value = row[field.key];
    if (value === null || value === undefined) {
      output[field.key] = null;
      continue;
    }
    if (field.sensitive) {
      if (!options.revealSensitive) {
        output[field.key] = REDACTED;
        continue;
      }
      if (typeof value === "string") {
        value = decryptSensitive(value);
      }
    }
    if (value instanceof Date) {
      value = value.toISOString();
    }
    output[field.key] = value;
  }

  return output;
}

export function prepareValues(resourceKey: string, values: Record<string, unknown>) {
  const fields = getFields(resourceKey);
  const output: Record<string, unknown> = {};
  let password: string | undefined;

  for (const field of fields) {
    if (!(field.key in values)) continue;
    const value = values[field.key];
    if (field.virtual) {
      if (typeof value === "string" && value) password = value;
      continue;
    }
    if (field.sensitive && typeof value === "string" && value) {
      output[field.key] = value === REDACTED ? undefined : encryptSensitive(value);
    } else {
      output[field.key] = value;
    }
  }

  return { values: output, password };
}
