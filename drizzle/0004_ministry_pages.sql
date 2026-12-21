CREATE TABLE IF NOT EXISTS ministry_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL,
  name text NOT NULL,
  description text,
  vision text,
  mission text,
  meeting_details text,
  stream_url text,
  stream_title text,
  image_key text,
  status content_status NOT NULL DEFAULT 'published',
  sort_order integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS ministry_pages_slug_uidx ON ministry_pages(slug);
CREATE INDEX IF NOT EXISTS ministry_pages_status_sort_idx ON ministry_pages(status, sort_order);

CREATE TABLE IF NOT EXISTS ministry_highlights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ministry_page_id uuid NOT NULL REFERENCES ministry_pages(id) ON DELETE CASCADE,
  caption text,
  image_url text,
  image_key text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ministry_highlights_page_idx ON ministry_highlights(ministry_page_id, sort_order);

CREATE TABLE IF NOT EXISTS ministry_leaders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ministry_page_id uuid NOT NULL REFERENCES ministry_pages(id) ON DELETE CASCADE,
  name text NOT NULL,
  role text NOT NULL,
  bio text,
  image_url text,
  image_key text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ministry_leaders_page_idx ON ministry_leaders(ministry_page_id, sort_order);

CREATE TABLE IF NOT EXISTS ministry_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ministry_page_id uuid NOT NULL REFERENCES ministry_pages(id) ON DELETE CASCADE,
  title text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  location text,
  description text,
  status content_status NOT NULL DEFAULT 'published',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ministry_events_page_date_idx ON ministry_events(ministry_page_id, starts_at);
