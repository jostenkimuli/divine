CREATE TABLE IF NOT EXISTS service_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  name text NOT NULL,
  day_label text NOT NULL,
  time_label text NOT NULL,
  description text,
  next_worship text,
  next_theme text,
  next_preacher text,
  next_scriptures text,
  next_service_at timestamptz,
  previous_stream_url text,
  previous_stream_title text,
  hero_image_key text,
  status content_status NOT NULL DEFAULT 'published',
  sort_order integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS service_pages_slug_uidx ON service_pages(slug);
CREATE INDEX IF NOT EXISTS service_pages_status_sort_idx ON service_pages(status, sort_order);

CREATE TABLE IF NOT EXISTS service_highlights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_page_id uuid NOT NULL REFERENCES service_pages(id) ON DELETE CASCADE,
  caption text,
  image_url text,
  image_key text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS service_highlights_page_idx ON service_highlights(service_page_id, sort_order);

CREATE TABLE IF NOT EXISTS service_testimonies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_page_id uuid NOT NULL REFERENCES service_pages(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  message text NOT NULL,
  kind text NOT NULL DEFAULT 'comment',
  status text NOT NULL DEFAULT 'approved',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS service_testimonies_page_status_idx ON service_testimonies(service_page_id, status, created_at);
