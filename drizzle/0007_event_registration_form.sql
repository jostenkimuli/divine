ALTER TABLE events
  ADD COLUMN IF NOT EXISTS registration_fields jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE event_registrations
  ADD COLUMN IF NOT EXISTS whatsapp_number text,
  ADD COLUMN IF NOT EXISTS place_of_residence text,
  ADD COLUMN IF NOT EXISTS custom_answers jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE event_registrations
  ALTER COLUMN email DROP NOT NULL;

DROP INDEX IF EXISTS event_registrations_event_email_uidx;

CREATE UNIQUE INDEX IF NOT EXISTS event_registrations_event_email_uidx
  ON event_registrations (event_id, lower(email))
  WHERE email IS NOT NULL AND btrim(email) <> '';

CREATE INDEX IF NOT EXISTS event_registrations_event_idx
  ON event_registrations (event_id, created_at);
