CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$ BEGIN CREATE TYPE user_status AS ENUM ('invited', 'active', 'suspended'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE content_status AS ENUM ('draft', 'pending_review', 'published', 'archived'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE submission_status AS ENUM ('new', 'in_progress', 'resolved', 'archived'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE confidentiality_level AS ENUM ('standard', 'restricted'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE contact_method AS ENUM ('none', 'phone', 'email'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE registration_mode AS ENUM ('none', 'external', 'internal'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE media_visibility AS ENUM ('public', 'private'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN CREATE TYPE token_type AS ENUM ('password_reset', 'email_verification'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
