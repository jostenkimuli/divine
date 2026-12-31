import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const userStatus = pgEnum("user_status", ["invited", "active", "suspended"]);
export const contentStatus = pgEnum("content_status", [
  "draft",
  "pending_review",
  "published",
  "archived",
]);
export const submissionStatus = pgEnum("submission_status", [
  "new",
  "in_progress",
  "resolved",
  "archived",
]);
export const confidentialityLevel = pgEnum("confidentiality_level", [
  "standard",
  "restricted",
]);
export const contactMethod = pgEnum("contact_method", ["none", "phone", "email"]);
export const registrationMode = pgEnum("registration_mode", [
  "none",
  "external",
  "internal",
]);
export const mediaVisibility = pgEnum("media_visibility", ["public", "private"]);
export const tokenType = pgEnum("token_type", [
  "password_reset",
  "email_verification",
]);

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow(),
};

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    phone: text("phone"),
    passwordHash: text("password_hash"),
    displayName: text("display_name").notNull(),
    status: userStatus("status").notNull().default("invited"),
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true, mode: "date" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("users_email_uidx").on(table.email),
    index("users_status_idx").on(table.status),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    userAgent: text("user_agent"),
    ipAddress: text("ip_address"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("sessions_token_hash_uidx").on(table.tokenHash),
    index("sessions_user_id_idx").on(table.userId),
    index("sessions_expires_at_idx").on(table.expiresAt),
  ],
);

export const accountTokens = pgTable(
  "account_tokens",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    type: tokenType("type").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("account_tokens_token_hash_uidx").on(table.tokenHash),
    index("account_tokens_user_type_idx").on(table.userId, table.type),
  ],
);

export const roles = pgTable(
  "roles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    ...timestamps,
  },
  (table) => [uniqueIndex("roles_name_uidx").on(table.name)],
);

export const permissions = pgTable(
  "permissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    description: text("description"),
    ...timestamps,
  },
  (table) => [uniqueIndex("permissions_key_uidx").on(table.key)],
);

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.userId, table.roleId] })],
);

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.roleId, table.permissionId] })],
);

export const siteSettings = pgTable(
  "site_settings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    settingKey: text("setting_key").notNull(),
    settingValue: jsonb("setting_value").notNull(),
    isPublic: boolean("is_public").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
  },
  (table) => [uniqueIndex("site_settings_setting_key_uidx").on(table.settingKey)],
);

export const pages = pgTable(
  "pages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    body: text("body").notNull(),
    status: contentStatus("status").notNull().default("draft"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    ogImageKey: text("og_image_key"),
    publishedAt: timestamp("published_at", { withTimezone: true, mode: "date" }),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("pages_slug_uidx").on(table.slug),
    index("pages_status_published_idx").on(table.status, table.publishedAt),
  ],
);

export const announcements = pgTable(
  "announcements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    status: contentStatus("status").notNull().default("draft"),
    startsAt: timestamp("starts_at", { withTimezone: true, mode: "date" }),
    endsAt: timestamp("ends_at", { withTimezone: true, mode: "date" }),
    priority: integer("priority").notNull().default(0),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [index("announcements_status_dates_idx").on(table.status, table.startsAt, table.endsAt)],
);

export const serviceSchedules = pgTable(
  "service_schedules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    dayOfWeek: integer("day_of_week").notNull(),
    startTime: text("start_time").notNull(),
    endTime: text("end_time"),
    venue: text("venue"),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    timezone: text("timezone").notNull().default("Africa/Kampala"),
    needsReview: boolean("needs_review").notNull().default(false),
    ...timestamps,
  },
  (table) => [
    index("service_schedules_day_active_idx").on(table.dayOfWeek, table.isActive),
  ],
);

export const ministries = pgTable(
  "ministries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    imageKey: text("image_key"),
    meetingDetails: text("meeting_details"),
    contactVisibility: boolean("contact_visibility").notNull().default(false),
    status: contentStatus("status").notNull().default("draft"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("ministries_slug_uidx").on(table.slug),
    index("ministries_status_idx").on(table.status),
  ],
);

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    description: text("description").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true, mode: "date" }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true, mode: "date" }),
    timezone: text("timezone").notNull().default("Africa/Kampala"),
    venue: text("venue"),
    address: text("address"),
    registrationMode: registrationMode("registration_mode").notNull().default("none"),
    registrationUrl: text("registration_url"),
    streamUrl: text("stream_url"),
    capacity: integer("capacity"),
    registrationFields: jsonb("registration_fields").notNull().default([]),
    status: contentStatus("status").notNull().default("draft"),
    imageKey: text("image_key"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("events_slug_uidx").on(table.slug),
    index("events_published_starts_idx").on(table.status, table.startsAt),
  ],
);

export const sermons = pgTable(
  "sermons",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    preacherName: text("preacher_name"),
    scriptureReference: text("scripture_reference"),
    recordedAt: timestamp("recorded_at", { withTimezone: true, mode: "date" }),
    publishedAt: timestamp("published_at", { withTimezone: true, mode: "date" }),
    videoUrl: text("video_url"),
    audioUrl: text("audio_url"),
    thumbnailKey: text("thumbnail_key"),
    notesKey: text("notes_key"),
    status: contentStatus("status").notNull().default("draft"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("sermons_slug_uidx").on(table.slug),
    index("sermons_published_idx").on(table.status, table.publishedAt),
  ],
);

export const sermonTags = pgTable(
  "sermon_tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    ...timestamps,
  },
  (table) => [uniqueIndex("sermon_tags_slug_uidx").on(table.slug)],
);

export const sermonTagLinks = pgTable(
  "sermon_tag_links",
  {
    sermonId: uuid("sermon_id")
      .notNull()
      .references(() => sermons.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => sermonTags.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.sermonId, table.tagId] })],
);

export const devotionals = pgTable(
  "devotionals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    scriptureReference: text("scripture_reference"),
    body: text("body").notNull(),
    authorName: text("author_name"),
    publishDate: date("publish_date"),
    status: contentStatus("status").notNull().default("draft"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("devotionals_slug_uidx").on(table.slug),
    index("devotionals_published_idx").on(table.status, table.publishDate),
  ],
);

export const contactSubmissions = pgTable(
  "contact_submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    subject: text("subject").notNull(),
    message: text("message").notNull(),
    consentAt: timestamp("consent_at", { withTimezone: true, mode: "date" }).notNull(),
    status: submissionStatus("status").notNull().default("new"),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("contact_submissions_status_created_idx").on(table.status, table.createdAt),
  ],
);

export const prayerRequests = pgTable(
  "prayer_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    requesterName: text("requester_name"),
    contactMethod: contactMethod("contact_method").notNull().default("none"),
    contactValue: text("contact_value"),
    requestText: text("request_text").notNull(),
    consentAt: timestamp("consent_at", { withTimezone: true, mode: "date" }).notNull(),
    confidentialityLevel: confidentialityLevel("confidentiality_level")
      .notNull()
      .default("restricted"),
    status: submissionStatus("status").notNull().default("new"),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("prayer_requests_status_assigned_created_idx").on(
      table.status,
      table.assignedTo,
      table.createdAt,
    ),
  ],
);

export const newsletterSubscriptions = pgTable(
  "newsletter_subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    consentAt: timestamp("consent_at", { withTimezone: true, mode: "date" }).notNull(),
    status: text("status").notNull().default("active"),
    unsubscribeTokenHash: text("unsubscribe_token_hash"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("newsletter_subscriptions_email_uidx").on(table.email),
    uniqueIndex("newsletter_subscriptions_unsub_token_uidx").on(table.unsubscribeTokenHash),
    index("newsletter_subscriptions_status_idx").on(table.status),
  ],
);

export const mediaObjects = pgTable(
  "media_objects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    objectKey: text("object_key").notNull(),
    originalFilename: text("original_filename").notNull(),
    mimeType: text("mime_type").notNull(),
    byteSize: integer("byte_size").notNull(),
    checksum: text("checksum").notNull(),
    visibility: mediaVisibility("visibility").notNull().default("private"),
    uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("media_objects_object_key_uidx").on(table.objectKey),
    index("media_objects_visibility_idx").on(table.visibility),
  ],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    resourceType: text("resource_type").notNull(),
    resourceId: text("resource_id"),
    metadata: jsonb("metadata"),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("audit_logs_actor_created_idx").on(table.actorId, table.createdAt),
    index("audit_logs_resource_idx").on(table.resourceType, table.resourceId),
  ],
);

export const rateLimitEntries = pgTable(
  "rate_limit_entries",
  {
    key: text("key").primaryKey(),
    count: integer("count").notNull(),
    resetAt: timestamp("reset_at", { withTimezone: true, mode: "date" }).notNull(),
  },
  (table) => [index("rate_limit_entries_reset_idx").on(table.resetAt)],
);

export const members = pgTable(
  "members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    membershipNumber: text("membership_number").notNull(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    preferredName: text("preferred_name"),
    dateOfBirth: date("date_of_birth"),
    phone: text("phone"),
    email: text("email"),
    address: text("address"),
    membershipStatus: text("membership_status").notNull().default("active"),
    joinedAt: date("joined_at"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("members_membership_number_uidx").on(table.membershipNumber),
    index("members_status_idx").on(table.membershipStatus),
  ],
);

export const households = pgTable("households", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  primaryMemberId: uuid("primary_member_id").references(() => members.id, {
    onDelete: "set null",
  }),
  ...timestamps,
});

export const householdMembers = pgTable(
  "household_members",
  {
    householdId: uuid("household_id")
      .notNull()
      .references(() => households.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    relationship: text("relationship").notNull(),
  },
  (table) => [primaryKey({ columns: [table.householdId, table.memberId] })],
);

export const funds = pgTable(
  "funds",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    isRestricted: boolean("is_restricted").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (table) => [uniqueIndex("funds_code_uidx").on(table.code)],
);

export const pledges = pgTable(
  "pledges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    memberId: uuid("member_id").references(() => members.id, { onDelete: "set null" }),
    fundId: uuid("fund_id")
      .notNull()
      .references(() => funds.id, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    currency: text("currency").notNull().default("UGX"),
    frequency: text("frequency").notNull().default("monthly"),
    startDate: date("start_date"),
    endDate: date("end_date"),
    status: text("status").notNull().default("active"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [index("pledges_fund_status_idx").on(table.fundId, table.status)],
);

export const donations = pgTable(
  "donations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    donorMemberId: uuid("donor_member_id").references(() => members.id, {
      onDelete: "set null",
    }),
    donorName: text("donor_name"),
    fundId: uuid("fund_id")
      .notNull()
      .references(() => funds.id, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    currency: text("currency").notNull().default("UGX"),
    donationType: text("donation_type").notNull().default("offline"),
    status: text("status").notNull().default("pending"),
    receivedAt: timestamp("received_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    reference: text("reference"),
    recordedBy: uuid("recorded_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("donations_reference_uidx").on(table.reference),
    index("donations_status_received_idx").on(table.status, table.receivedAt),
  ],
);

export const paymentTransactions = pgTable(
  "payment_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    donationId: uuid("donation_id")
      .notNull()
      .references(() => donations.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    providerReference: text("provider_reference"),
    merchantReference: text("merchant_reference").notNull(),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    currency: text("currency").notNull().default("UGX"),
    status: text("status").notNull().default("pending"),
    providerResponseReference: text("provider_response_reference"),
    verifiedAt: timestamp("verified_at", { withTimezone: true, mode: "date" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("payment_transactions_merchant_uidx").on(table.merchantReference),
    index("payment_transactions_status_created_idx").on(table.status, table.createdAt),
    index("payment_transactions_donation_idx").on(table.donationId),
  ],
);

export const receipts = pgTable(
  "receipts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    donationId: uuid("donation_id")
      .notNull()
      .references(() => donations.id, { onDelete: "cascade" }),
    receiptNumber: text("receipt_number").notNull(),
    issuedAt: timestamp("issued_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    deliveryStatus: text("delivery_status").notNull().default("pending"),
    documentKey: text("document_key"),
  },
  (table) => [
    uniqueIndex("receipts_donation_uidx").on(table.donationId),
    uniqueIndex("receipts_number_uidx").on(table.receiptNumber),
  ],
);

export const refunds = pgTable(
  "refunds",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    paymentTransactionId: uuid("payment_transaction_id")
      .notNull()
      .references(() => paymentTransactions.id, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
    currency: text("currency").notNull().default("UGX"),
    reason: text("reason").notNull(),
    providerReference: text("provider_reference"),
    status: text("status").notNull().default("requested"),
    requestedBy: uuid("requested_by").references(() => users.id, { onDelete: "set null" }),
    approvedBy: uuid("approved_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [index("refunds_status_idx").on(table.status)],
);

export const eventRegistrations = pgTable(
  "event_registrations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    memberId: uuid("member_id").references(() => members.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone"),
    whatsappNumber: text("whatsapp_number"),
    placeOfResidence: text("place_of_residence"),
    customAnswers: jsonb("custom_answers").notNull().default({}),
    status: text("status").notNull().default("registered"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("event_registrations_event_email_uidx")
      .on(table.eventId, table.email)
      .where(sql`email IS NOT NULL AND btrim(email) <> ''`),
    index("event_registrations_event_idx").on(table.eventId, table.createdAt),
  ],
);

export const volunteerTeams = pgTable(
  "volunteer_teams",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    leaderId: uuid("leader_id").references(() => members.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [uniqueIndex("volunteer_teams_name_uidx").on(table.name)],
);

export const volunteerShifts = pgTable(
  "volunteer_shifts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => volunteerTeams.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true, mode: "date" }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true, mode: "date" }).notNull(),
    ...timestamps,
  },
  (table) => [index("volunteer_shifts_team_starts_idx").on(table.teamId, table.startsAt)],
);

export const volunteerAssignments = pgTable(
  "volunteer_assignments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    shiftId: uuid("shift_id")
      .notNull()
      .references(() => volunteerShifts.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("assigned"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("volunteer_assignments_shift_member_uidx").on(table.shiftId, table.memberId),
  ],
);

export const classes = pgTable(
  "classes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    leaderId: uuid("leader_id").references(() => members.id, { onDelete: "set null" }),
    status: contentStatus("status").notNull().default("draft"),
    ...timestamps,
  },
  (table) => [uniqueIndex("classes_slug_uidx").on(table.slug)],
);

export const classEnrolments = pgTable(
  "class_enrolments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    classId: uuid("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("enrolled"),
    ...timestamps,
  },
  (table) => [uniqueIndex("class_enrolments_class_member_uidx").on(table.classId, table.memberId)],
);

export const groups = pgTable(
  "groups",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    leaderId: uuid("leader_id").references(() => members.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [uniqueIndex("groups_slug_uidx").on(table.slug)],
);

export const groupMemberships = pgTable(
  "group_memberships",
  {
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    memberId: uuid("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("member"),
  },
  (table) => [primaryKey({ columns: [table.groupId, table.memberId] })],
);

export const counsellingAppointments = pgTable(
  "counselling_appointments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    memberId: uuid("member_id").references(() => members.id, { onDelete: "set null" }),
    requesterName: text("requester_name"),
    contactValue: text("contact_value"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true, mode: "date" }),
    status: text("status").notNull().default("requested"),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [index("counselling_appointments_status_idx").on(table.status)],
);

export const counsellingNotes = pgTable(
  "counselling_notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    appointmentId: uuid("appointment_id")
      .notNull()
      .references(() => counsellingAppointments.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    body: text("body").notNull(),
    confidentialityLevel: confidentialityLevel("confidentiality_level")
      .notNull()
      .default("restricted"),
    ...timestamps,
  },
  (table) => [index("counselling_notes_appointment_idx").on(table.appointmentId)],
);

export const baptismApplications = pgTable(
  "baptism_applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    applicantName: text("applicant_name").notNull(),
    contactValue: text("contact_value"),
    preferredDate: date("preferred_date"),
    status: text("status").notNull().default("submitted"),
    ...timestamps,
  },
  (table) => [index("baptism_applications_status_idx").on(table.status)],
);

export const dedicationApplications = pgTable(
  "dedication_applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    childName: text("child_name").notNull(),
    guardianName: text("guardian_name").notNull(),
    guardianContact: text("guardian_contact"),
    preferredDate: date("preferred_date"),
    status: text("status").notNull().default("submitted"),
    ...timestamps,
  },
  (table) => [index("dedication_applications_status_idx").on(table.status)],
);

export const facilityResources = pgTable(
  "facility_resources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (table) => [uniqueIndex("facility_resources_name_uidx").on(table.name)],
);

export const facilityBookings = pgTable(
  "facility_bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    resourceId: uuid("resource_id")
      .notNull()
      .references(() => facilityResources.id, { onDelete: "cascade" }),
    requestedBy: uuid("requested_by").references(() => users.id, { onDelete: "set null" }),
    startsAt: timestamp("starts_at", { withTimezone: true, mode: "date" }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true, mode: "date" }).notNull(),
    status: text("status").notNull().default("requested"),
    ...timestamps,
  },
  (table) => [index("facility_bookings_resource_starts_idx").on(table.resourceId, table.startsAt)],
);

export const notificationPreferences = pgTable(
  "notification_preferences",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    channel: text("channel").notNull(),
    topic: text("topic").notNull(),
    optedIn: boolean("opted_in").notNull().default(false),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.channel, table.topic] })],
);

export const notificationLogs = pgTable(
  "notification_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    channel: text("channel").notNull(),
    topic: text("topic").notNull(),
    status: text("status").notNull().default("pending"),
    providerMessageId: text("provider_message_id"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("notification_logs_status_idx").on(table.status)],
);

export const jobs = pgTable(
  "jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: text("type").notNull(),
    payload: jsonb("payload").notNull(),
    status: text("status").notNull().default("pending"),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(3),
    nextRunAt: timestamp("next_run_at", { withTimezone: true, mode: "date" })
      .notNull()
      .defaultNow(),
    lastError: text("last_error"),
    ...timestamps,
  },
  (table) => [index("jobs_status_next_run_idx").on(table.status, table.nextRunAt)],
);

export const servicePages = pgTable(
  "service_pages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    dayLabel: text("day_label").notNull(),
    timeLabel: text("time_label").notNull(),
    description: text("description"),
    nextWorship: text("next_worship"),
    nextTheme: text("next_theme"),
    nextPreacher: text("next_preacher"),
    nextScriptures: text("next_scriptures"),
    nextServiceAt: timestamp("next_service_at", { withTimezone: true, mode: "date" }),
    previousStreamUrl: text("previous_stream_url"),
    previousStreamTitle: text("previous_stream_title"),
    heroImageKey: text("hero_image_key"),
    status: contentStatus("status").notNull().default("published"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("service_pages_slug_uidx").on(table.slug),
    index("service_pages_status_sort_idx").on(table.status, table.sortOrder),
  ],
);

export const serviceHighlights = pgTable(
  "service_highlights",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    servicePageId: uuid("service_page_id")
      .notNull()
      .references(() => servicePages.id, { onDelete: "cascade" }),
    caption: text("caption"),
    imageUrl: text("image_url"),
    imageKey: text("image_key"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (table) => [index("service_highlights_page_idx").on(table.servicePageId, table.sortOrder)],
);

export const serviceTestimonies = pgTable(
  "service_testimonies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    servicePageId: uuid("service_page_id")
      .notNull()
      .references(() => servicePages.id, { onDelete: "cascade" }),
    authorName: text("author_name").notNull(),
    residence: text("residence"),
    message: text("message").notNull(),
    kind: text("kind").notNull().default("comment"),
    status: text("status").notNull().default("approved"),
    imageUrl: text("image_url"),
    imageKey: text("image_key"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    index("service_testimonies_page_status_idx").on(table.servicePageId, table.status, table.createdAt),
  ],
);

export const ministryPages = pgTable(
  "ministry_pages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    vision: text("vision"),
    mission: text("mission"),
    meetingDetails: text("meeting_details"),
    streamUrl: text("stream_url"),
    streamTitle: text("stream_title"),
    imageKey: text("image_key"),
    status: contentStatus("status").notNull().default("published"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("ministry_pages_slug_uidx").on(table.slug),
    index("ministry_pages_status_sort_idx").on(table.status, table.sortOrder),
  ],
);

export const ministryHighlights = pgTable(
  "ministry_highlights",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ministryPageId: uuid("ministry_page_id")
      .notNull()
      .references(() => ministryPages.id, { onDelete: "cascade" }),
    caption: text("caption"),
    imageUrl: text("image_url"),
    imageKey: text("image_key"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (table) => [index("ministry_highlights_page_idx").on(table.ministryPageId, table.sortOrder)],
);

export const ministryLeaders = pgTable(
  "ministry_leaders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ministryPageId: uuid("ministry_page_id")
      .notNull()
      .references(() => ministryPages.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    role: text("role").notNull(),
    bio: text("bio"),
    imageUrl: text("image_url"),
    imageKey: text("image_key"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (table) => [index("ministry_leaders_page_idx").on(table.ministryPageId, table.sortOrder)],
);

export const ministryEvents = pgTable(
  "ministry_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ministryPageId: uuid("ministry_page_id")
      .notNull()
      .references(() => ministryPages.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true, mode: "date" }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true, mode: "date" }),
    location: text("location"),
    description: text("description"),
    status: contentStatus("status").notNull().default("published"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (table) => [index("ministry_events_page_date_idx").on(table.ministryPageId, table.startsAt)],
);

export const contentBlocks = pgTable(
  "content_blocks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    page: text("page"),
    section: text("section"),
    eyebrow: text("eyebrow"),
    title: text("title"),
    summary: text("summary"),
    body: text("body"),
    primaryLabel: text("primary_label"),
    primaryHref: text("primary_href"),
    secondaryLabel: text("secondary_label"),
    secondaryHref: text("secondary_href"),
    imageKey: text("image_key"),
    videoUrl: text("video_url"),
    status: contentStatus("status").notNull().default("published"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [uniqueIndex("content_blocks_key_uidx").on(table.key)],
);

export const contentItems = pgTable(
  "content_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contentKey: text("content_key").notNull(),
    title: text("title"),
    label: text("label"),
    value: text("value"),
    body: text("body"),
    href: text("href"),
    icon: text("icon"),
    imageKey: text("image_key"),
    imageUrl: text("image_url"),
    status: contentStatus("status").notNull().default("published"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [index("content_items_key_status_idx").on(table.contentKey, table.status, table.sortOrder)],
);

export const mediaLinks = pgTable(
  "media_links",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    kind: text("kind").notNull().default("image"),
    title: text("title"),
    url: text("url"),
    imageKey: text("image_key"),
    alt: text("alt"),
    caption: text("caption"),
    status: contentStatus("status").notNull().default("published"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [uniqueIndex("media_links_key_uidx").on(table.key)],
);

export const navigationGroups = pgTable(
  "navigation_groups",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    label: text("label").notNull(),
    scope: text("scope").notNull().default("footer"),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [uniqueIndex("navigation_groups_scope_key_uidx").on(table.scope, table.key)],
);

export const navigationItems = pgTable(
  "navigation_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull(),
    scope: text("scope").notNull(),
    groupKey: text("group_key"),
    parentKey: text("parent_key"),
    label: text("label").notNull(),
    href: text("href").notNull(),
    description: text("description"),
    icon: text("icon"),
    isExternal: boolean("is_external").notNull().default(false),
    openInNewTab: boolean("open_in_new_tab").notNull().default(false),
    dynamicChildren: boolean("dynamic_children").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    status: contentStatus("status").notNull().default("published"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("navigation_items_key_uidx").on(table.key),
    index("navigation_items_scope_parent_idx").on(table.scope, table.parentKey, table.sortOrder),
    index("navigation_items_scope_group_idx").on(table.scope, table.groupKey, table.sortOrder),
  ],
);
