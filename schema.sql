CREATE TABLE IF NOT EXISTS orders (
  code TEXT PRIMARY KEY,
  access_key TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  note TEXT,
  items TEXT NOT NULL,
  total INTEGER NOT NULL,          -- تومان
  status TEXT NOT NULL,            -- requested | pending | paid | canceled | failed
  authority TEXT UNIQUE,
  ref_id TEXT,
  card_pan TEXT,
  created_at TEXT NOT NULL,
  paid_at TEXT
);
