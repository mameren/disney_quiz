-- Pocket Jiminy — Turso (libSQL / SQLite) schema
-- Better Auth tables (user / session / account / verification) are defined in better-auth-schema.sql.

-- ─── Facilities master (admin-managed) ─────────────────────────────────────
-- park: architecture.md lists 'land','sea'; WDW parks are allowed too so the
-- existing facilities.js data (used by /plan) can be stored as-is.
-- price_range / priority_seating are extra columns used by the roulette restaurant filters.
CREATE TABLE IF NOT EXISTS facilities (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  park             TEXT NOT NULL CHECK (park IN ('land','sea','wdw_mk','wdw_epcot','wdw_hs','wdw_ak')),
  area             TEXT NOT NULL,
  category         TEXT NOT NULL CHECK (category IN ('attraction','restaurant','show','greeting')),
  wait_level       TEXT CHECK (wait_level IN ('short','medium','long')),
  status           TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','paused','closed','upcoming')),
  tags             TEXT,                       -- JSON array
  note             TEXT,
  official_copy    TEXT,
  source_url       TEXT,
  duration         TEXT,
  capacity         INTEGER,
  dpa              INTEGER NOT NULL DEFAULT 0,
  pause_from       TEXT,
  pause_to         TEXT,
  price_range      INTEGER CHECK (price_range IN (1,2,3)),
  priority_seating INTEGER NOT NULL DEFAULT 0,
  verified_at      TEXT NOT NULL,
  updated_at       TEXT NOT NULL,
  updated_by       TEXT
);
CREATE INDEX IF NOT EXISTS idx_facilities_park_cat ON facilities(park, category, status);

-- ─── Existing tables (previously created lazily by api/*.js) ───────────────
CREATE TABLE IF NOT EXISTS scores (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  score      INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quiz_history (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    TEXT NOT NULL,
  genre      TEXT NOT NULL,
  difficulty INTEGER NOT NULL,
  correct    INTEGER NOT NULL,
  total      INTEGER NOT NULL,
  played_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS plan_history (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    TEXT NOT NULL,
  park       TEXT NOT NULL,
  group_type TEXT,
  group_size TEXT,
  purpose    TEXT,
  pace       TEXT,
  duration   TEXT,
  slots_json TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS budget_records (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id         TEXT NOT NULL,
  park            TEXT NOT NULL,
  visit_date      TEXT,
  group_count     INTEGER DEFAULT 1,
  total_budget    INTEGER NOT NULL,
  categories_json TEXT NOT NULL,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);
