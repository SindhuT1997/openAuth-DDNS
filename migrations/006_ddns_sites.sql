-- Table for site values
CREATE TABLE IF NOT EXISTS ddns_sites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_name TEXT UNIQUE NOT NULL
);
