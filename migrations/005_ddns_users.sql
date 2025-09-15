CREATE TABLE IF NOT EXISTS ddns_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site TEXT NOT NULL,
  interface TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  domain TEXT NOT NULL,
  cf_token TEXT NOT NULL,
  cf_zone_id TEXT NOT NULL,
  update_interval INTEGER DEFAULT 15,
  enabled INTEGER DEFAULT 1
);

