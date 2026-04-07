-- ============================================================
-- SRI LANKAN VIBEZ — Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Card type enum ───────────────────────────────────────────
CREATE TYPE card_type AS ENUM (
  'blog',
  'portrait',
  'video',
  'gallery',
  'story',
  'doc',
  'pinterest_video'
);

-- ── Months table ─────────────────────────────────────────────
CREATE TABLE months (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL,              -- "January"
  year         INTEGER NOT NULL,           -- 2025
  order_index  INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(name, year)
);

-- ── Columns table ─────────────────────────────────────────────
CREATE TABLE columns (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  month_id     UUID NOT NULL REFERENCES months(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  order_index  INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_columns_month_id ON columns(month_id);

-- ── Items table ───────────────────────────────────────────────
CREATE TABLE items (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  column_id    UUID NOT NULL REFERENCES columns(id) ON DELETE CASCADE,
  type         card_type NOT NULL,
  title        TEXT NOT NULL,
  order_index  INTEGER NOT NULL DEFAULT 0,

  -- blog / portrait
  img          TEXT,
  desc         TEXT,

  -- youtube video
  yt_id        TEXT,
  thumb        TEXT,

  -- gallery (array of image URLs)
  imgs         TEXT[],

  -- story (JSONB array of {img, text})
  slides       JSONB,

  -- doc / wiki
  summary      TEXT,
  url          TEXT,
  url_display  TEXT,

  -- pinterest auto-play video
  video_url    TEXT,
  video_loop   BOOLEAN DEFAULT true,

  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_items_column_id ON items(column_id);

-- ── Row Level Security ────────────────────────────────────────
ALTER TABLE months  ENABLE ROW LEVEL SECURITY;
ALTER TABLE columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE items   ENABLE ROW LEVEL SECURITY;

-- Public READ (timeline is public)
CREATE POLICY "Public read months"  ON months  FOR SELECT USING (true);
CREATE POLICY "Public read columns" ON columns FOR SELECT USING (true);
CREATE POLICY "Public read items"   ON items   FOR SELECT USING (true);

-- Service role can do everything (used by admin API routes)
-- The service role key bypasses RLS automatically, so no extra policy needed.

-- ── Seed data (optional — delete if using admin panel) ───────
INSERT INTO months (name, year, order_index) VALUES
  ('January',  2025, 0),
  ('February', 2025, 1),
  ('March',    2025, 2),
  ('April',    2025, 3);
