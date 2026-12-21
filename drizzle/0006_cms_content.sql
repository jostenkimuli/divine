CREATE TABLE IF NOT EXISTS content_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL,
  page text,
  section text,
  eyebrow text,
  title text,
  summary text,
  body text,
  primary_label text,
  primary_href text,
  secondary_label text,
  secondary_href text,
  image_key text,
  video_url text,
  status content_status NOT NULL DEFAULT 'published',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT content_blocks_key_uidx UNIQUE (key)
);

CREATE TABLE IF NOT EXISTS content_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_key text NOT NULL,
  title text,
  label text,
  value text,
  body text,
  href text,
  icon text,
  image_key text,
  image_url text,
  status content_status NOT NULL DEFAULT 'published',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS content_items_key_status_idx
  ON content_items (content_key, status, sort_order);

CREATE TABLE IF NOT EXISTS media_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL,
  kind text NOT NULL DEFAULT 'image',
  title text,
  url text,
  image_key text,
  alt text,
  caption text,
  status content_status NOT NULL DEFAULT 'published',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT media_links_key_uidx UNIQUE (key)
);

CREATE TABLE IF NOT EXISTS navigation_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL,
  label text NOT NULL,
  scope text NOT NULL DEFAULT 'footer',
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT navigation_groups_scope_key_uidx UNIQUE (scope, key)
);

CREATE TABLE IF NOT EXISTS navigation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL,
  scope text NOT NULL,
  group_key text,
  parent_key text,
  label text NOT NULL,
  href text NOT NULL,
  description text,
  icon text,
  is_external boolean NOT NULL DEFAULT false,
  open_in_new_tab boolean NOT NULL DEFAULT false,
  dynamic_children boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  status content_status NOT NULL DEFAULT 'published',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT navigation_items_key_uidx UNIQUE (key)
);

CREATE INDEX IF NOT EXISTS navigation_items_scope_parent_idx
  ON navigation_items (scope, parent_key, sort_order);

CREATE INDEX IF NOT EXISTS navigation_items_scope_group_idx
  ON navigation_items (scope, group_key, sort_order);
