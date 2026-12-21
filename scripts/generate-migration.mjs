import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const tables = [
  ["users", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  email TEXT NOT NULL UNIQUE,\n  phone TEXT,\n  password_hash TEXT,\n  display_name TEXT NOT NULL,\n  status user_status NOT NULL DEFAULT 'invited',\n  email_verified_at TIMESTAMPTZ,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["sessions", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,\n  token_hash TEXT NOT NULL UNIQUE,\n  expires_at TIMESTAMPTZ NOT NULL,\n  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  user_agent TEXT,\n  ip_address TEXT,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["account_tokens", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,\n  token_hash TEXT NOT NULL UNIQUE,\n  type token_type NOT NULL,\n  expires_at TIMESTAMPTZ NOT NULL,\n  used_at TIMESTAMPTZ,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["roles", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  name TEXT NOT NULL UNIQUE,\n  description TEXT,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["permissions", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  key TEXT NOT NULL UNIQUE,\n  description TEXT,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["user_roles", `  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,\n  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,\n  PRIMARY KEY (user_id, role_id)`],
  ["role_permissions", `  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,\n  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,\n  PRIMARY KEY (role_id, permission_id)`],
  ["pages", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  slug TEXT NOT NULL UNIQUE,\n  title TEXT NOT NULL,\n  summary TEXT,\n  body TEXT NOT NULL,\n  status content_status NOT NULL DEFAULT 'draft',\n  seo_title TEXT,\n  seo_description TEXT,\n  og_image_key TEXT,\n  published_at TIMESTAMPTZ,\n  created_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["announcements", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  title TEXT NOT NULL,\n  body TEXT NOT NULL,\n  status content_status NOT NULL DEFAULT 'draft',\n  starts_at TIMESTAMPTZ,\n  ends_at TIMESTAMPTZ,\n  priority INTEGER NOT NULL DEFAULT 0,\n  created_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["events", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  slug TEXT NOT NULL UNIQUE,\n  title TEXT NOT NULL,\n  summary TEXT,\n  description TEXT NOT NULL,\n  starts_at TIMESTAMPTZ NOT NULL,\n  ends_at TIMESTAMPTZ,\n  timezone TEXT NOT NULL DEFAULT 'Africa/Kampala',\n  venue TEXT,\n  address TEXT,\n  registration_mode registration_mode NOT NULL DEFAULT 'none',\n  registration_url TEXT,\n  capacity INTEGER,\n  status content_status NOT NULL DEFAULT 'draft',\n  image_key TEXT,\n  created_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["sermons", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  slug TEXT NOT NULL UNIQUE,\n  title TEXT NOT NULL,\n  description TEXT,\n  preacher_name TEXT,\n  scripture_reference TEXT,\n  recorded_at TIMESTAMPTZ,\n  published_at TIMESTAMPTZ,\n  video_url TEXT,\n  audio_url TEXT,\n  thumbnail_key TEXT,\n  notes_key TEXT,\n  status content_status NOT NULL DEFAULT 'draft',\n  created_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["sermon_tags", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  name TEXT NOT NULL,\n  slug TEXT NOT NULL UNIQUE,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["sermon_tag_links", `  sermon_id UUID NOT NULL REFERENCES sermons(id) ON DELETE CASCADE,\n  tag_id UUID NOT NULL REFERENCES sermon_tags(id) ON DELETE CASCADE,\n  PRIMARY KEY (sermon_id, tag_id)`],
  ["devotionals", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  slug TEXT NOT NULL UNIQUE,\n  title TEXT NOT NULL,\n  scripture_reference TEXT,\n  body TEXT NOT NULL,\n  author_name TEXT,\n  publish_date DATE,\n  status content_status NOT NULL DEFAULT 'draft',\n  created_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["media_objects", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  object_key TEXT NOT NULL UNIQUE,\n  original_filename TEXT NOT NULL,\n  mime_type TEXT NOT NULL,\n  byte_size INTEGER NOT NULL,\n  checksum TEXT NOT NULL,\n  visibility media_visibility NOT NULL DEFAULT 'private',\n  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["audit_logs", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,\n  action TEXT NOT NULL,\n  resource_type TEXT NOT NULL,\n  resource_id TEXT,\n  metadata JSONB,\n  ip_address TEXT,\n  user_agent TEXT,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["rate_limit_entries", `  key TEXT PRIMARY KEY,\n  count INTEGER NOT NULL,\n  reset_at TIMESTAMPTZ NOT NULL`],
  ["members", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  user_id UUID REFERENCES users(id) ON DELETE SET NULL,\n  membership_number TEXT NOT NULL UNIQUE,\n  first_name TEXT NOT NULL,\n  last_name TEXT NOT NULL,\n  preferred_name TEXT,\n  date_of_birth DATE,\n  phone TEXT,\n  email TEXT,\n  address TEXT,\n  membership_status TEXT NOT NULL DEFAULT 'active',\n  joined_at DATE,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["households", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  name TEXT NOT NULL,\n  primary_member_id UUID REFERENCES members(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["household_members", `  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,\n  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,\n  relationship TEXT NOT NULL,\n  PRIMARY KEY (household_id, member_id)`],
  ["funds", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  code TEXT NOT NULL UNIQUE,\n  name TEXT NOT NULL,\n  description TEXT,\n  is_restricted BOOLEAN NOT NULL DEFAULT false,\n  is_active BOOLEAN NOT NULL DEFAULT true,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["pledges", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  member_id UUID REFERENCES members(id) ON DELETE SET NULL,\n  fund_id UUID NOT NULL REFERENCES funds(id) ON DELETE RESTRICT,\n  amount NUMERIC(14,2) NOT NULL,\n  currency TEXT NOT NULL DEFAULT 'UGX',\n  frequency TEXT NOT NULL DEFAULT 'monthly',\n  start_date DATE,\n  end_date DATE,\n  status TEXT NOT NULL DEFAULT 'active',\n  created_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["donations", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  donor_member_id UUID REFERENCES members(id) ON DELETE SET NULL,\n  donor_name TEXT,\n  fund_id UUID NOT NULL REFERENCES funds(id) ON DELETE RESTRICT,\n  amount NUMERIC(14,2) NOT NULL,\n  currency TEXT NOT NULL DEFAULT 'UGX',\n  donation_type TEXT NOT NULL DEFAULT 'offline',\n  status TEXT NOT NULL DEFAULT 'pending',\n  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  reference TEXT UNIQUE,\n  recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["payment_transactions", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  donation_id UUID NOT NULL REFERENCES donations(id) ON DELETE CASCADE,\n  provider TEXT NOT NULL,\n  provider_reference TEXT,\n  merchant_reference TEXT NOT NULL UNIQUE,\n  amount NUMERIC(14,2) NOT NULL,\n  currency TEXT NOT NULL DEFAULT 'UGX',\n  status TEXT NOT NULL DEFAULT 'pending',\n  provider_response_reference TEXT,\n  verified_at TIMESTAMPTZ,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["receipts", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  donation_id UUID NOT NULL UNIQUE REFERENCES donations(id) ON DELETE CASCADE,\n  receipt_number TEXT NOT NULL UNIQUE,\n  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  delivery_status TEXT NOT NULL DEFAULT 'pending',\n  document_key TEXT`],
  ["refunds", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  payment_transaction_id UUID NOT NULL REFERENCES payment_transactions(id) ON DELETE RESTRICT,\n  amount NUMERIC(14,2) NOT NULL,\n  currency TEXT NOT NULL DEFAULT 'UGX',\n  reason TEXT NOT NULL,\n  provider_reference TEXT,\n  status TEXT NOT NULL DEFAULT 'requested',\n  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["event_registrations", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,\n  member_id UUID REFERENCES members(id) ON DELETE SET NULL,\n  name TEXT NOT NULL,\n  email TEXT NOT NULL,\n  phone TEXT,\n  status TEXT NOT NULL DEFAULT 'registered',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["volunteer_teams", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  name TEXT NOT NULL UNIQUE,\n  description TEXT,\n  leader_id UUID REFERENCES members(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["volunteer_shifts", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  team_id UUID NOT NULL REFERENCES volunteer_teams(id) ON DELETE CASCADE,\n  title TEXT NOT NULL,\n  starts_at TIMESTAMPTZ NOT NULL,\n  ends_at TIMESTAMPTZ NOT NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["volunteer_assignments", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  shift_id UUID NOT NULL REFERENCES volunteer_shifts(id) ON DELETE CASCADE,\n  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,\n  status TEXT NOT NULL DEFAULT 'assigned',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["classes", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  slug TEXT NOT NULL UNIQUE,\n  title TEXT NOT NULL,\n  description TEXT,\n  leader_id UUID REFERENCES members(id) ON DELETE SET NULL,\n  status content_status NOT NULL DEFAULT 'draft',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["class_enrolments", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,\n  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,\n  status TEXT NOT NULL DEFAULT 'enrolled',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["groups", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  slug TEXT NOT NULL UNIQUE,\n  name TEXT NOT NULL,\n  description TEXT,\n  leader_id UUID REFERENCES members(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["group_memberships", `  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,\n  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,\n  role TEXT NOT NULL DEFAULT 'member',\n  PRIMARY KEY (group_id, member_id)`],
  ["counselling_appointments", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  member_id UUID REFERENCES members(id) ON DELETE SET NULL,\n  requester_name TEXT,\n  contact_value TEXT,\n  scheduled_at TIMESTAMPTZ,\n  status TEXT NOT NULL DEFAULT 'requested',\n  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["counselling_notes", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  appointment_id UUID NOT NULL REFERENCES counselling_appointments(id) ON DELETE CASCADE,\n  author_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,\n  body TEXT,\n  confidentiality_level confidentiality_level NOT NULL DEFAULT 'restricted',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["baptism_applications", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  applicant_name TEXT,\n  contact_value TEXT,\n  preferred_date DATE,\n  status TEXT NOT NULL DEFAULT 'submitted',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["dedication_applications", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  child_name TEXT,\n  guardian_name TEXT,\n  guardian_contact TEXT,\n  preferred_date DATE,\n  status TEXT NOT NULL DEFAULT 'submitted',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["facility_resources", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  name TEXT NOT NULL UNIQUE,\n  description TEXT,\n  is_active BOOLEAN NOT NULL DEFAULT true,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["facility_bookings", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  resource_id UUID NOT NULL REFERENCES facility_resources(id) ON DELETE CASCADE,\n  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,\n  starts_at TIMESTAMPTZ NOT NULL,\n  ends_at TIMESTAMPTZ NOT NULL,\n  status TEXT NOT NULL DEFAULT 'requested',\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["notification_preferences", `  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,\n  channel TEXT NOT NULL,\n  topic TEXT NOT NULL,\n  opted_in BOOLEAN NOT NULL DEFAULT false,\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  PRIMARY KEY (user_id, channel, topic)`],
  ["notification_logs", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  user_id UUID REFERENCES users(id) ON DELETE SET NULL,\n  channel TEXT NOT NULL,\n  topic TEXT NOT NULL,\n  status TEXT NOT NULL DEFAULT 'pending',\n  provider_message_id TEXT,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
  ["jobs", `  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n  type TEXT NOT NULL,\n  payload JSONB NOT NULL,\n  status TEXT NOT NULL DEFAULT 'pending',\n  attempts INTEGER NOT NULL DEFAULT 0,\n  max_attempts INTEGER NOT NULL DEFAULT 3,\n  next_run_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  last_error TEXT,\n  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),\n  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`],
];

const sensitiveColumns = {
  users: ["phone"],
  sessions: ["ip_address"],
  events: ["address"],
  audit_logs: ["ip_address"],
  members: ["date_of_birth", "phone", "email", "address"],
  donations: ["donor_name"],
  event_registrations: ["phone"],
  counselling_appointments: ["requester_name", "contact_value"],
  counselling_notes: ["body"],
  baptism_applications: ["applicant_name", "contact_value"],
  dedication_applications: ["child_name", "guardian_name", "guardian_contact"],
};

function columnComment(table, column) {
  return `COMMENT ON COLUMN ${table}.${column} IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';`;
}

const tableSql = tables.map(([name, definition]) => `CREATE TABLE IF NOT EXISTS ${name} (\n${definition}\n);`).join("\n\n");

const addColumn = (table, column, definition) =>
  `ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${column} ${definition};`;

const addForeignKey = (table, name, column, referencedTable) => `DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = '${name}' AND conrelid = '${table}'::regclass
  ) THEN
    ALTER TABLE ${table}
      ADD CONSTRAINT ${name} FOREIGN KEY (${column}) REFERENCES ${referencedTable}(id) ON DELETE SET NULL;
  END IF;
END $$;`;

const alterSql = [
  addColumn("service_schedules", "needs_review", "BOOLEAN NOT NULL DEFAULT false"),
  addColumn("ministries", "created_by", "UUID"),
  addColumn("ministries", "updated_by", "UUID"),
  addColumn("newsletter_subscriptions", "unsubscribe_token_hash", "TEXT"),
  `ALTER TABLE prayer_requests ALTER COLUMN confidentiality_level SET DEFAULT 'restricted';`,
  `DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ministries' AND column_name = 'status' AND data_type = 'text'
  ) THEN
    ALTER TABLE ministries ALTER COLUMN status DROP DEFAULT;
    ALTER TABLE ministries ALTER COLUMN status TYPE content_status USING status::text::content_status;
    ALTER TABLE ministries ALTER COLUMN status SET DEFAULT 'draft';
  END IF;
END $$;`,
  `DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'prayer_requests' AND column_name = 'contact_method' AND data_type = 'text'
  ) THEN
    ALTER TABLE prayer_requests ALTER COLUMN contact_method DROP DEFAULT;
    ALTER TABLE prayer_requests ALTER COLUMN contact_method TYPE contact_method USING contact_method::text::contact_method;
    ALTER TABLE prayer_requests ALTER COLUMN contact_method SET DEFAULT 'none';
  END IF;
END $$;`,
  addForeignKey("site_settings", "site_settings_updated_by_fkey", "updated_by", "users"),
  addForeignKey("ministries", "ministries_created_by_fkey", "created_by", "users"),
  addForeignKey("ministries", "ministries_updated_by_fkey", "updated_by", "users"),
  addForeignKey("contact_submissions", "contact_submissions_assigned_to_fkey", "assigned_to", "users"),
  addForeignKey("prayer_requests", "prayer_requests_assigned_to_fkey", "assigned_to", "users"),
].join("\n\n");

const commentSql = Object.entries(sensitiveColumns)
  .flatMap(([table, columns]) => columns.map((column) => columnComment(table, column)))
  .join("\n");

const indexes = [
  "CREATE UNIQUE INDEX IF NOT EXISTS users_email_uidx ON users (email)",
  "CREATE INDEX IF NOT EXISTS users_status_idx ON users (status)",
  "CREATE UNIQUE INDEX IF NOT EXISTS sessions_token_hash_uidx ON sessions (token_hash)",
  "CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id)",
  "CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions (expires_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS account_tokens_token_hash_uidx ON account_tokens (token_hash)",
  "CREATE INDEX IF NOT EXISTS account_tokens_user_type_idx ON account_tokens (user_id, type)",
  "CREATE UNIQUE INDEX IF NOT EXISTS roles_name_uidx ON roles (name)",
  "CREATE UNIQUE INDEX IF NOT EXISTS permissions_key_uidx ON permissions (key)",
  "CREATE UNIQUE INDEX IF NOT EXISTS site_settings_setting_key_uidx ON site_settings (setting_key)",
  "CREATE UNIQUE INDEX IF NOT EXISTS pages_slug_uidx ON pages (slug)",
  "CREATE INDEX IF NOT EXISTS pages_status_published_idx ON pages (status, published_at)",
  "CREATE INDEX IF NOT EXISTS announcements_status_dates_idx ON announcements (status, starts_at, ends_at)",
  "CREATE INDEX IF NOT EXISTS service_schedules_day_active_idx ON service_schedules (day_of_week, is_active)",
  "CREATE UNIQUE INDEX IF NOT EXISTS ministries_slug_uidx ON ministries (slug)",
  "CREATE INDEX IF NOT EXISTS ministries_status_idx ON ministries (status)",
  "CREATE UNIQUE INDEX IF NOT EXISTS events_slug_uidx ON events (slug)",
  "CREATE INDEX IF NOT EXISTS events_published_starts_idx ON events (status, starts_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS sermons_slug_uidx ON sermons (slug)",
  "CREATE INDEX IF NOT EXISTS sermons_published_idx ON sermons (status, published_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS sermon_tags_slug_uidx ON sermon_tags (slug)",
  "CREATE UNIQUE INDEX IF NOT EXISTS devotionals_slug_uidx ON devotionals (slug)",
  "CREATE INDEX IF NOT EXISTS devotionals_published_idx ON devotionals (status, publish_date)",
  "CREATE INDEX IF NOT EXISTS contact_submissions_status_created_idx ON contact_submissions (status, created_at)",
  "CREATE INDEX IF NOT EXISTS prayer_requests_status_assigned_created_idx ON prayer_requests (status, assigned_to, created_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscriptions_email_uidx ON newsletter_subscriptions (email)",
  "CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscriptions_unsub_token_uidx ON newsletter_subscriptions (unsubscribe_token_hash)",
  "CREATE INDEX IF NOT EXISTS newsletter_subscriptions_status_idx ON newsletter_subscriptions (status)",
  "CREATE UNIQUE INDEX IF NOT EXISTS media_objects_object_key_uidx ON media_objects (object_key)",
  "CREATE INDEX IF NOT EXISTS media_objects_visibility_idx ON media_objects (visibility)",
  "CREATE INDEX IF NOT EXISTS audit_logs_actor_created_idx ON audit_logs (actor_id, created_at)",
  "CREATE INDEX IF NOT EXISTS audit_logs_resource_idx ON audit_logs (resource_type, resource_id)",
  "CREATE INDEX IF NOT EXISTS rate_limit_entries_reset_idx ON rate_limit_entries (reset_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS members_membership_number_uidx ON members (membership_number)",
  "CREATE INDEX IF NOT EXISTS members_status_idx ON members (membership_status)",
  "CREATE UNIQUE INDEX IF NOT EXISTS funds_code_uidx ON funds (code)",
  "CREATE INDEX IF NOT EXISTS pledges_fund_status_idx ON pledges (fund_id, status)",
  "CREATE UNIQUE INDEX IF NOT EXISTS donations_reference_uidx ON donations (reference)",
  "CREATE INDEX IF NOT EXISTS donations_status_received_idx ON donations (status, received_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS payment_transactions_merchant_uidx ON payment_transactions (merchant_reference)",
  "CREATE INDEX IF NOT EXISTS payment_transactions_status_created_idx ON payment_transactions (status, created_at)",
  "CREATE INDEX IF NOT EXISTS payment_transactions_donation_idx ON payment_transactions (donation_id)",
  "CREATE UNIQUE INDEX IF NOT EXISTS receipts_donation_uidx ON receipts (donation_id)",
  "CREATE UNIQUE INDEX IF NOT EXISTS receipts_number_uidx ON receipts (receipt_number)",
  "CREATE INDEX IF NOT EXISTS refunds_status_idx ON refunds (status)",
  "CREATE UNIQUE INDEX IF NOT EXISTS event_registrations_event_email_uidx ON event_registrations (event_id, email)",
  "CREATE UNIQUE INDEX IF NOT EXISTS volunteer_teams_name_uidx ON volunteer_teams (name)",
  "CREATE INDEX IF NOT EXISTS volunteer_shifts_team_starts_idx ON volunteer_shifts (team_id, starts_at)",
  "CREATE UNIQUE INDEX IF NOT EXISTS volunteer_assignments_shift_member_uidx ON volunteer_assignments (shift_id, member_id)",
  "CREATE UNIQUE INDEX IF NOT EXISTS classes_slug_uidx ON classes (slug)",
  "CREATE UNIQUE INDEX IF NOT EXISTS class_enrolments_class_member_uidx ON class_enrolments (class_id, member_id)",
  "CREATE UNIQUE INDEX IF NOT EXISTS groups_slug_uidx ON groups (slug)",
  "CREATE UNIQUE INDEX IF NOT EXISTS facility_resources_name_uidx ON facility_resources (name)",
  "CREATE INDEX IF NOT EXISTS counselling_appointments_status_idx ON counselling_appointments (status)",
  "CREATE INDEX IF NOT EXISTS counselling_notes_appointment_idx ON counselling_notes (appointment_id)",
  "CREATE INDEX IF NOT EXISTS baptism_applications_status_idx ON baptism_applications (status)",
  "CREATE INDEX IF NOT EXISTS dedication_applications_status_idx ON dedication_applications (status)",
  "CREATE INDEX IF NOT EXISTS facility_bookings_resource_starts_idx ON facility_bookings (resource_id, starts_at)",
  "CREATE INDEX IF NOT EXISTS notification_logs_status_idx ON notification_logs (status)",
  "CREATE INDEX IF NOT EXISTS jobs_status_next_run_idx ON jobs (status, next_run_at)",
]
  .map((statement) => `${statement};`)
  .join("\n\n");

const sql = `CREATE EXTENSION IF NOT EXISTS pgcrypto;

${(await readFile("drizzle/0001_complete_platform.sql", "utf8"))
  .split("\n")
  .filter((line) => line.startsWith("DO $$"))
  .join("\n\n")}

${tableSql}

${alterSql}

${commentSql}

${indexes}
`;

await mkdir("drizzle", { recursive: true });
const filename = "0002_platform.sql";
await writeFile(path.join("drizzle", filename), sql, "utf8");
const checksum = createHash("sha256").update(sql).digest("hex");

console.log(`Generated drizzle/${filename}`);
console.log(`Checksum: ${checksum}`);
