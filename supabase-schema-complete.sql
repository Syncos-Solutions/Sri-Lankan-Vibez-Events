-- ================================================================
-- SRI LANKAN VIBEZ — Complete Supabase SQL (Fixed)
-- ================================================================
-- HOW TO USE:
--   1. Supabase Dashboard → SQL Editor → New Query
--   2. Paste this entire file → Click Run
-- ================================================================

-- ── 0. Clean slate (safe to re-run) ──────────────────────────────
DROP TABLE IF EXISTS items   CASCADE;
DROP TABLE IF EXISTS columns CASCADE;
DROP TABLE IF EXISTS months  CASCADE;
DROP TYPE  IF EXISTS card_type CASCADE;

-- ── 1. UUID extension ─────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── 2. Card type enum ─────────────────────────────────────────────
CREATE TYPE card_type AS ENUM (
  'blog',
  'portrait',
  'video',
  'gallery',
  'story',
  'doc',
  'pinterest_video'
);

-- ── 3. Months ─────────────────────────────────────────────────────
CREATE TABLE months (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT        NOT NULL,
  year         INTEGER     NOT NULL,
  order_index  INTEGER     NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(name, year)
);

-- ── 4. Columns ────────────────────────────────────────────────────
CREATE TABLE columns (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  month_id     UUID        NOT NULL REFERENCES months(id) ON DELETE CASCADE,
  title        TEXT        NOT NULL,
  order_index  INTEGER     NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_columns_month_id ON columns(month_id);

-- ── 5. Items ──────────────────────────────────────────────────────
-- FIXED: renamed "desc" to "body" (desc is a reserved PostgreSQL keyword)
-- FIXED: renamed "url" to "link_url" (url can conflict in some contexts)
CREATE TABLE items (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  column_id    UUID        NOT NULL REFERENCES columns(id) ON DELETE CASCADE,
  type         card_type   NOT NULL,
  title        TEXT        NOT NULL,
  order_index  INTEGER     NOT NULL DEFAULT 0,
  img          TEXT,
  body         TEXT,
  yt_id        TEXT,
  thumb        TEXT,
  imgs         TEXT[],
  slides       JSONB,
  summary      TEXT,
  link_url     TEXT,
  url_display  TEXT,
  video_url    TEXT,
  video_loop   BOOLEAN     DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_items_column_id ON items(column_id);

-- ── 6. Row Level Security ─────────────────────────────────────────
ALTER TABLE months  ENABLE ROW LEVEL SECURITY;
ALTER TABLE columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE items   ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read months"  ON months  FOR SELECT USING (true);
CREATE POLICY "Public read columns" ON columns FOR SELECT USING (true);
CREATE POLICY "Public read items"   ON items   FOR SELECT USING (true);

-- ================================================================
-- SEED DATA — 4 months, 8 columns, 15 cards
-- ================================================================

INSERT INTO months (id, name, year, order_index) VALUES
  ('aaaaaaaa-0001-0000-0000-000000000000', 'January',  2025, 0),
  ('aaaaaaaa-0002-0000-0000-000000000000', 'February', 2025, 1),
  ('aaaaaaaa-0003-0000-0000-000000000000', 'March',    2025, 2),
  ('aaaaaaaa-0004-0000-0000-000000000000', 'April',    2025, 3);

INSERT INTO columns (id, month_id, title, order_index) VALUES
  ('bbbbbbbb-0001-0000-0000-000000000000', 'aaaaaaaa-0001-0000-0000-000000000000', 'Sigiriya Sunrise',  0),
  ('bbbbbbbb-0002-0000-0000-000000000000', 'aaaaaaaa-0001-0000-0000-000000000000', 'Temple Life',       1),
  ('bbbbbbbb-0003-0000-0000-000000000000', 'aaaaaaaa-0002-0000-0000-000000000000', 'Coastal Wonders',   0),
  ('bbbbbbbb-0004-0000-0000-000000000000', 'aaaaaaaa-0002-0000-0000-000000000000', 'Tea Country',       1),
  ('bbbbbbbb-0005-0000-0000-000000000000', 'aaaaaaaa-0003-0000-0000-000000000000', 'Wild Sri Lanka',    0),
  ('bbbbbbbb-0006-0000-0000-000000000000', 'aaaaaaaa-0003-0000-0000-000000000000', 'Festival Season',   1),
  ('bbbbbbbb-0007-0000-0000-000000000000', 'aaaaaaaa-0003-0000-0000-000000000000', 'Colombo Streets',   2),
  ('bbbbbbbb-0008-0000-0000-000000000000', 'aaaaaaaa-0004-0000-0000-000000000000', 'Sinhala New Year',  0);

-- ① Blog
INSERT INTO items (id, column_id, type, title, order_index, img, body) VALUES (
  'cccccccc-0001-0000-0000-000000000000',
  'bbbbbbbb-0001-0000-0000-000000000000',
  'blog', 'Climbing the Lion Rock at Dawn', 0,
  'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=600&q=80',
  'The ancient fortress rises 200 m above the jungle plains. Its silhouette cuts a mythical shape against the orange-tinted sky. King Kashyapa built this sky palace in the 5th century — and standing at the summit, you understand why he chose the clouds as his throne. Go before 6 am to beat the tour groups and the heat.'
);

-- ② Pinterest video
INSERT INTO items (id, column_id, type, title, order_index, video_url, body, video_loop) VALUES (
  'cccccccc-0002-0000-0000-000000000000',
  'bbbbbbbb-0001-0000-0000-000000000000',
  'pinterest_video', 'Monsoon Patterns Over the Island', 1,
  'https://videos.pexels.com/video-files/3571264/3571264-uhd_2560_1440_30fps.mp4',
  'The rhythmic dance of rain over the central highlands',
  true
);

-- ③ Gallery
INSERT INTO items (id, column_id, type, title, order_index, imgs, body) VALUES (
  'cccccccc-0003-0000-0000-000000000000',
  'bbbbbbbb-0002-0000-0000-000000000000',
  'gallery', 'Temple of the Tooth, Kandy', 0,
  ARRAY[
    'https://images.unsplash.com/photo-1562602834-b75b3e7a27a0?w=600&q=80',
    'https://images.unsplash.com/photo-1568454537842-d933259bb258?w=600&q=80',
    'https://images.unsplash.com/photo-1584483766114-2cea6facdf57?w=600&q=80',
    'https://images.unsplash.com/photo-1547393947-a5b2fcb49e5f?w=600&q=80'
  ],
  'Sacred relics and golden rituals in the hill capital'
);

-- ④ YouTube video
INSERT INTO items (id, column_id, type, title, order_index, yt_id, thumb, body) VALUES (
  'cccccccc-0004-0000-0000-000000000000',
  'bbbbbbbb-0003-0000-0000-000000000000',
  'video', 'Mirissa Whale Watching', 0,
  'p7YXXieghto',
  'https://images.unsplash.com/photo-1568430462989-44163eb1752f?w=600&q=80',
  'Blue whales breach just metres from the boat in the warm Indian Ocean. February marks peak season for these gentle giants off southern Sri Lanka.'
);

-- ⑤ Portrait
INSERT INTO items (id, column_id, type, title, order_index, img, body) VALUES (
  'cccccccc-0005-0000-0000-000000000000',
  'bbbbbbbb-0003-0000-0000-000000000000',
  'portrait', 'Fisherman at Galle Fort', 1,
  'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=500&h=750&fit=crop&q=80',
  'Golden hour portrait at the ancient Dutch colonial walls'
);

-- ⑥ Story
INSERT INTO items (id, column_id, type, title, order_index, slides) VALUES (
  'cccccccc-0006-0000-0000-000000000000',
  'bbbbbbbb-0004-0000-0000-000000000000',
  'story', 'Nuwara Eliya Tea Trails', 0,
  '[
    {"img":"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80","text":"The misty highlands of Nuwara Eliya"},
    {"img":"https://images.unsplash.com/photo-1567922045116-2a00fae2ed03?w=600&q=80","text":"Tamil tea pluckers at dawn — generations of craft"},
    {"img":"https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80","text":"Ceylon Orange Pekoe — the world finest cup"}
  ]'::jsonb
);

-- ⑦ Document
INSERT INTO items (id, column_id, type, title, order_index, summary, link_url, url_display) VALUES (
  'cccccccc-0007-0000-0000-000000000000',
  'bbbbbbbb-0004-0000-0000-000000000000',
  'doc', 'Ceylon Tea Heritage', 1,
  'Explore the rich 180-year history of Ceylon tea and the UNESCO-recognised plantation system that shaped Sri Lanka hill country.',
  'https://en.wikipedia.org/wiki/Ceylon_tea',
  'en.wikipedia.org/wiki/Ceylon_tea'
);

-- ⑧ Blog
INSERT INTO items (id, column_id, type, title, order_index, img, body) VALUES (
  'cccccccc-0008-0000-0000-000000000000',
  'bbbbbbbb-0005-0000-0000-000000000000',
  'blog', 'Yala: Leopard Capital of the World', 0,
  'https://images.unsplash.com/photo-1615982874424-9e6e42a58f9a?w=600&q=80',
  'Yala National Park boasts the highest density of leopards on Earth. As the jeep navigates through dry scrub jungle, silence is broken only by peacock calls and the distant trumpet of elephants. Then — a leopard draped languidly over a low branch, utterly unconcerned by your presence. This is Yala.'
);

-- ⑨ Pinterest video
INSERT INTO items (id, column_id, type, title, order_index, video_url, body, video_loop) VALUES (
  'cccccccc-0009-0000-0000-000000000000',
  'bbbbbbbb-0005-0000-0000-000000000000',
  'pinterest_video', 'Elephant Gathering at Minneriya', 1,
  'https://videos.pexels.com/video-files/4812205/4812205-uhd_2560_1440_25fps.mp4',
  'The largest gathering of Asian elephants on the planet',
  true
);

-- ⑩ YouTube video
INSERT INTO items (id, column_id, type, title, order_index, yt_id, thumb, body) VALUES (
  'cccccccc-0010-0000-0000-000000000000',
  'bbbbbbbb-0006-0000-0000-000000000000',
  'video', 'Poson Poya Lantern Festival', 0,
  'p7YXXieghto',
  'https://images.unsplash.com/photo-1604964432806-254d07c11f32?w=600&q=80',
  'Hundreds of thousands of white-clad devotees climb Mihintale hill under a full moon, carrying oil lamps that illuminate the ancient rock steps.'
);

-- ⑪ Portrait
INSERT INTO items (id, column_id, type, title, order_index, img, body) VALUES (
  'cccccccc-0011-0000-0000-000000000000',
  'bbbbbbbb-0006-0000-0000-000000000000',
  'portrait', 'Kandyan Dancer', 1,
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&h=750&fit=crop&q=80',
  'The hypnotic eye movements and silver headdress of a classical Kandyan performer'
);

-- ⑫ Gallery
INSERT INTO items (id, column_id, type, title, order_index, imgs, body) VALUES (
  'cccccccc-0012-0000-0000-000000000000',
  'bbbbbbbb-0007-0000-0000-000000000000',
  'gallery', 'Pettah Market Chaos', 0,
  ARRAY[
    'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&q=80',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80',
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80',
    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600&q=80'
  ],
  'The sensory explosion of the old bazaar district'
);

-- ⑬ Document
INSERT INTO items (id, column_id, type, title, order_index, summary, link_url, url_display) VALUES (
  'cccccccc-0013-0000-0000-000000000000',
  'bbbbbbbb-0007-0000-0000-000000000000',
  'doc', 'Colombo City Guide', 1,
  'Complete guide to Sri Lanka vibrant commercial capital — its Dutch colonial architecture, street food scene and modern art spaces.',
  'https://en.wikipedia.org/wiki/Colombo',
  'en.wikipedia.org/wiki/Colombo'
);

-- ⑭ Story
INSERT INTO items (id, column_id, type, title, order_index, slides) VALUES (
  'cccccccc-0014-0000-0000-000000000000',
  'bbbbbbbb-0008-0000-0000-000000000000',
  'story', 'Avurudu Celebrations', 0,
  '[
    {"img":"https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&q=80","text":"April 13 — the astrological new year begins"},
    {"img":"https://images.unsplash.com/photo-1617994452722-4ae8c4a3cba8?w=600&q=80","text":"Oil lamps, kiribath and family gatherings"},
    {"img":"https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&q=80","text":"Games, gifts and the joy of renewal"}
  ]'::jsonb
);

-- ⑮ Blog
INSERT INTO items (id, column_id, type, title, order_index, img, body) VALUES (
  'cccccccc-0015-0000-0000-000000000000',
  'bbbbbbbb-0008-0000-0000-000000000000',
  'blog', 'The Art of Kiribath', 1,
  'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80',
  'Milk rice is more than a dish — it is a sacred marker of auspicious moments. Made from the first harvest of the season, kiribath is shared at births, weddings and on the Sinhala New Year morning. The recipe is deceptively simple; the meaning is ancient.'
);

-- ================================================================
-- VERIFY (uncomment to check)
-- ================================================================
-- SELECT COUNT(*) AS months_count  FROM months;   -- expect 4
-- SELECT COUNT(*) AS columns_count FROM columns;  -- expect 8
-- SELECT COUNT(*) AS items_count   FROM items;    -- expect 15
