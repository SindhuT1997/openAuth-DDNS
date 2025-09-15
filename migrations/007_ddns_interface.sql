-- Table for interface values
CREATE TABLE IF NOT EXISTS ddns_interfaces (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  interface_name TEXT UNIQUE NOT NULL
);