CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY NOT NULL DEFAULT (lower(hex(randomblob(16)))),
    slug TEXT UNIQUE NOT NULL,     -- superadmin, admin, rwuser, rouser
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO groups (slug, name, description) VALUES
    ('superadmin', 'Super Admin', 'Full access'),
    ('admin', 'Admin', 'Admins with elevated permissions'),
    ('rwuser', 'Read Write User', 'Can read/write'),
    ('rouser', 'Read Only User', 'Can only view');
