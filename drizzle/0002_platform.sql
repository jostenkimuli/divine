CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN CREATE TYPE user_status AS ENUM ('invited', 'active', 'suspended'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE content_status AS ENUM ('draft', 'pending_review', 'published', 'archived'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE submission_status AS ENUM ('new', 'in_progress', 'resolved', 'archived'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE confidentiality_level AS ENUM ('standard', 'restricted'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE contact_method AS ENUM ('none', 'phone', 'email'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE registration_mode AS ENUM ('none', 'external', 'internal'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE media_visibility AS ENUM ('public', 'private'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE token_type AS ENUM ('password_reset', 'email_verification'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  password_hash TEXT,
  display_name TEXT NOT NULL,
  status user_status NOT NULL DEFAULT 'invited',
  email_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_agent TEXT,
  ip_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS account_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  type token_type NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT,
  body TEXT NOT NULL,
  status content_status NOT NULL DEFAULT 'draft',
  seo_title TEXT,
  seo_description TEXT,
  og_image_key TEXT,
  published_at TIMESTAMPTZ,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  status content_status NOT NULL DEFAULT 'draft',
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  priority INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT,
  description TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  timezone TEXT NOT NULL DEFAULT 'Africa/Kampala',
  venue TEXT,
  address TEXT,
  registration_mode registration_mode NOT NULL DEFAULT 'none',
  registration_url TEXT,
  capacity INTEGER,
  status content_status NOT NULL DEFAULT 'draft',
  image_key TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sermons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  preacher_name TEXT,
  scripture_reference TEXT,
  recorded_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  video_url TEXT,
  audio_url TEXT,
  thumbnail_key TEXT,
  notes_key TEXT,
  status content_status NOT NULL DEFAULT 'draft',
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sermon_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sermon_tag_links (
  sermon_id UUID NOT NULL REFERENCES sermons(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES sermon_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (sermon_id, tag_id)
);

CREATE TABLE IF NOT EXISTS devotionals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  scripture_reference TEXT,
  body TEXT NOT NULL,
  author_name TEXT,
  publish_date DATE,
  status content_status NOT NULL DEFAULT 'draft',
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media_objects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  object_key TEXT NOT NULL UNIQUE,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  checksum TEXT NOT NULL,
  visibility media_visibility NOT NULL DEFAULT 'private',
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rate_limit_entries (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  membership_number TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  preferred_name TEXT,
  date_of_birth DATE,
  phone TEXT,
  email TEXT,
  address TEXT,
  membership_status TEXT NOT NULL DEFAULT 'active',
  joined_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS households (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  primary_member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS household_members (
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL,
  PRIMARY KEY (household_id, member_id)
);

CREATE TABLE IF NOT EXISTS funds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  is_restricted BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pledges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  fund_id UUID NOT NULL REFERENCES funds(id) ON DELETE RESTRICT,
  amount NUMERIC(14,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'UGX',
  frequency TEXT NOT NULL DEFAULT 'monthly',
  start_date DATE,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'active',
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  donor_name TEXT,
  fund_id UUID NOT NULL REFERENCES funds(id) ON DELETE RESTRICT,
  amount NUMERIC(14,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'UGX',
  donation_type TEXT NOT NULL DEFAULT 'offline',
  status TEXT NOT NULL DEFAULT 'pending',
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reference TEXT UNIQUE,
  recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id UUID NOT NULL REFERENCES donations(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  provider_reference TEXT,
  merchant_reference TEXT NOT NULL UNIQUE,
  amount NUMERIC(14,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'UGX',
  status TEXT NOT NULL DEFAULT 'pending',
  provider_response_reference TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id UUID NOT NULL UNIQUE REFERENCES donations(id) ON DELETE CASCADE,
  receipt_number TEXT NOT NULL UNIQUE,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  delivery_status TEXT NOT NULL DEFAULT 'pending',
  document_key TEXT
);

CREATE TABLE IF NOT EXISTS refunds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_transaction_id UUID NOT NULL REFERENCES payment_transactions(id) ON DELETE RESTRICT,
  amount NUMERIC(14,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'UGX',
  reason TEXT NOT NULL,
  provider_reference TEXT,
  status TEXT NOT NULL DEFAULT 'requested',
  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS event_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  status TEXT NOT NULL DEFAULT 'registered',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS volunteer_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  leader_id UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS volunteer_shifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES volunteer_teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS volunteer_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_id UUID NOT NULL REFERENCES volunteer_shifts(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'assigned',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  leader_id UUID REFERENCES members(id) ON DELETE SET NULL,
  status content_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS class_enrolments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'enrolled',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  leader_id UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS group_memberships (
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member',
  PRIMARY KEY (group_id, member_id)
);

CREATE TABLE IF NOT EXISTS counselling_appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  requester_name TEXT,
  contact_value TEXT,
  scheduled_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'requested',
  assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS counselling_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID NOT NULL REFERENCES counselling_appointments(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  body TEXT,
  confidentiality_level confidentiality_level NOT NULL DEFAULT 'restricted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS baptism_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_name TEXT,
  contact_value TEXT,
  preferred_date DATE,
  status TEXT NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS dedication_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_name TEXT,
  guardian_name TEXT,
  guardian_contact TEXT,
  preferred_date DATE,
  status TEXT NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS facility_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS facility_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id UUID NOT NULL REFERENCES facility_resources(id) ON DELETE CASCADE,
  requested_by UUID REFERENCES users(id) ON DELETE SET NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'requested',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notification_preferences (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  topic TEXT NOT NULL,
  opted_in BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, channel, topic)
);

CREATE TABLE IF NOT EXISTS notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  channel TEXT NOT NULL,
  topic TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  provider_message_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  payload JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  next_run_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE service_schedules ADD COLUMN IF NOT EXISTS needs_review BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE ministries ADD COLUMN IF NOT EXISTS created_by UUID;

ALTER TABLE ministries ADD COLUMN IF NOT EXISTS updated_by UUID;

ALTER TABLE newsletter_subscriptions ADD COLUMN IF NOT EXISTS unsubscribe_token_hash TEXT;

ALTER TABLE prayer_requests ALTER COLUMN confidentiality_level SET DEFAULT 'restricted';

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ministries' AND column_name = 'status' AND data_type = 'text'
  ) THEN
    ALTER TABLE ministries ALTER COLUMN status DROP DEFAULT;
    ALTER TABLE ministries ALTER COLUMN status TYPE content_status USING status::text::content_status;
    ALTER TABLE ministries ALTER COLUMN status SET DEFAULT 'draft';
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'prayer_requests' AND column_name = 'contact_method' AND data_type = 'text'
  ) THEN
    ALTER TABLE prayer_requests ALTER COLUMN contact_method DROP DEFAULT;
    ALTER TABLE prayer_requests ALTER COLUMN contact_method TYPE contact_method USING contact_method::text::contact_method;
    ALTER TABLE prayer_requests ALTER COLUMN contact_method SET DEFAULT 'none';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'site_settings_updated_by_fkey' AND conrelid = 'site_settings'::regclass
  ) THEN
    ALTER TABLE site_settings
      ADD CONSTRAINT site_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'ministries_created_by_fkey' AND conrelid = 'ministries'::regclass
  ) THEN
    ALTER TABLE ministries
      ADD CONSTRAINT ministries_created_by_fkey FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'ministries_updated_by_fkey' AND conrelid = 'ministries'::regclass
  ) THEN
    ALTER TABLE ministries
      ADD CONSTRAINT ministries_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'contact_submissions_assigned_to_fkey' AND conrelid = 'contact_submissions'::regclass
  ) THEN
    ALTER TABLE contact_submissions
      ADD CONSTRAINT contact_submissions_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'prayer_requests_assigned_to_fkey' AND conrelid = 'prayer_requests'::regclass
  ) THEN
    ALTER TABLE prayer_requests
      ADD CONSTRAINT prayer_requests_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL;
  END IF;
END $$;

COMMENT ON COLUMN users.phone IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN sessions.ip_address IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN events.address IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN audit_logs.ip_address IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN members.date_of_birth IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN members.phone IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN members.email IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN members.address IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN donations.donor_name IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN event_registrations.phone IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN counselling_appointments.requester_name IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN counselling_appointments.contact_value IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN counselling_notes.body IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN baptism_applications.applicant_name IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN baptism_applications.contact_value IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN dedication_applications.child_name IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN dedication_applications.guardian_name IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';
COMMENT ON COLUMN dedication_applications.guardian_contact IS 'Sensitive: encrypt at rest via application envelope encryption (ENCRYPTION_KEY) or PostgreSQL TDE';

CREATE UNIQUE INDEX IF NOT EXISTS users_email_uidx ON users (email);

CREATE INDEX IF NOT EXISTS users_status_idx ON users (status);

CREATE UNIQUE INDEX IF NOT EXISTS sessions_token_hash_uidx ON sessions (token_hash);

CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions (user_id);

CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON sessions (expires_at);

CREATE UNIQUE INDEX IF NOT EXISTS account_tokens_token_hash_uidx ON account_tokens (token_hash);

CREATE INDEX IF NOT EXISTS account_tokens_user_type_idx ON account_tokens (user_id, type);

CREATE UNIQUE INDEX IF NOT EXISTS roles_name_uidx ON roles (name);

CREATE UNIQUE INDEX IF NOT EXISTS permissions_key_uidx ON permissions (key);

CREATE UNIQUE INDEX IF NOT EXISTS site_settings_setting_key_uidx ON site_settings (setting_key);

CREATE UNIQUE INDEX IF NOT EXISTS pages_slug_uidx ON pages (slug);

CREATE INDEX IF NOT EXISTS pages_status_published_idx ON pages (status, published_at);

CREATE INDEX IF NOT EXISTS announcements_status_dates_idx ON announcements (status, starts_at, ends_at);

CREATE INDEX IF NOT EXISTS service_schedules_day_active_idx ON service_schedules (day_of_week, is_active);

CREATE UNIQUE INDEX IF NOT EXISTS ministries_slug_uidx ON ministries (slug);

CREATE INDEX IF NOT EXISTS ministries_status_idx ON ministries (status);

CREATE UNIQUE INDEX IF NOT EXISTS events_slug_uidx ON events (slug);

CREATE INDEX IF NOT EXISTS events_published_starts_idx ON events (status, starts_at);

CREATE UNIQUE INDEX IF NOT EXISTS sermons_slug_uidx ON sermons (slug);

CREATE INDEX IF NOT EXISTS sermons_published_idx ON sermons (status, published_at);

CREATE UNIQUE INDEX IF NOT EXISTS sermon_tags_slug_uidx ON sermon_tags (slug);

CREATE UNIQUE INDEX IF NOT EXISTS devotionals_slug_uidx ON devotionals (slug);

CREATE INDEX IF NOT EXISTS devotionals_published_idx ON devotionals (status, publish_date);

CREATE INDEX IF NOT EXISTS contact_submissions_status_created_idx ON contact_submissions (status, created_at);

CREATE INDEX IF NOT EXISTS prayer_requests_status_assigned_created_idx ON prayer_requests (status, assigned_to, created_at);

CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscriptions_email_uidx ON newsletter_subscriptions (email);

CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscriptions_unsub_token_uidx ON newsletter_subscriptions (unsubscribe_token_hash);

CREATE INDEX IF NOT EXISTS newsletter_subscriptions_status_idx ON newsletter_subscriptions (status);

CREATE UNIQUE INDEX IF NOT EXISTS media_objects_object_key_uidx ON media_objects (object_key);

CREATE INDEX IF NOT EXISTS media_objects_visibility_idx ON media_objects (visibility);

CREATE INDEX IF NOT EXISTS audit_logs_actor_created_idx ON audit_logs (actor_id, created_at);

CREATE INDEX IF NOT EXISTS audit_logs_resource_idx ON audit_logs (resource_type, resource_id);

CREATE INDEX IF NOT EXISTS rate_limit_entries_reset_idx ON rate_limit_entries (reset_at);

CREATE UNIQUE INDEX IF NOT EXISTS members_membership_number_uidx ON members (membership_number);

CREATE INDEX IF NOT EXISTS members_status_idx ON members (membership_status);

CREATE UNIQUE INDEX IF NOT EXISTS funds_code_uidx ON funds (code);

CREATE INDEX IF NOT EXISTS pledges_fund_status_idx ON pledges (fund_id, status);

CREATE UNIQUE INDEX IF NOT EXISTS donations_reference_uidx ON donations (reference);

CREATE INDEX IF NOT EXISTS donations_status_received_idx ON donations (status, received_at);

CREATE UNIQUE INDEX IF NOT EXISTS payment_transactions_merchant_uidx ON payment_transactions (merchant_reference);

CREATE INDEX IF NOT EXISTS payment_transactions_status_created_idx ON payment_transactions (status, created_at);

CREATE INDEX IF NOT EXISTS payment_transactions_donation_idx ON payment_transactions (donation_id);

CREATE UNIQUE INDEX IF NOT EXISTS receipts_donation_uidx ON receipts (donation_id);

CREATE UNIQUE INDEX IF NOT EXISTS receipts_number_uidx ON receipts (receipt_number);

CREATE INDEX IF NOT EXISTS refunds_status_idx ON refunds (status);

CREATE UNIQUE INDEX IF NOT EXISTS event_registrations_event_email_uidx ON event_registrations (event_id, email);

CREATE UNIQUE INDEX IF NOT EXISTS volunteer_teams_name_uidx ON volunteer_teams (name);

CREATE INDEX IF NOT EXISTS volunteer_shifts_team_starts_idx ON volunteer_shifts (team_id, starts_at);

CREATE UNIQUE INDEX IF NOT EXISTS volunteer_assignments_shift_member_uidx ON volunteer_assignments (shift_id, member_id);

CREATE UNIQUE INDEX IF NOT EXISTS classes_slug_uidx ON classes (slug);

CREATE UNIQUE INDEX IF NOT EXISTS class_enrolments_class_member_uidx ON class_enrolments (class_id, member_id);

CREATE UNIQUE INDEX IF NOT EXISTS groups_slug_uidx ON groups (slug);

CREATE UNIQUE INDEX IF NOT EXISTS facility_resources_name_uidx ON facility_resources (name);

CREATE INDEX IF NOT EXISTS counselling_appointments_status_idx ON counselling_appointments (status);

CREATE INDEX IF NOT EXISTS counselling_notes_appointment_idx ON counselling_notes (appointment_id);

CREATE INDEX IF NOT EXISTS baptism_applications_status_idx ON baptism_applications (status);

CREATE INDEX IF NOT EXISTS dedication_applications_status_idx ON dedication_applications (status);

CREATE INDEX IF NOT EXISTS facility_bookings_resource_starts_idx ON facility_bookings (resource_id, starts_at);

CREATE INDEX IF NOT EXISTS notification_logs_status_idx ON notification_logs (status);

CREATE INDEX IF NOT EXISTS jobs_status_next_run_idx ON jobs (status, next_run_at);
