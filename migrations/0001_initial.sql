PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  url TEXT NOT NULL DEFAULT '',
  visual TEXT NOT NULL DEFAULT 'project',
  sort_order INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  relationship TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK(status IN ('unread','read','archived')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  window_start INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_projects_public ON projects(published, sort_order);
CREATE INDEX IF NOT EXISTS idx_reviews_public ON reviews(status, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status, created_at);
CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON admin_sessions(expires_at);

INSERT OR IGNORE INTO projects (id,slug,title,category,description,tags,url,visual,sort_order,published) VALUES
('sixora','sixora-technologies','Sixora Technologies','DIGITAL STUDIO · IN PROGRESS','A small technology studio exploring web experiences, practical digital services, and products built around real problems.','["Studio","Web development","Team"]','https://portfolio.sixoratechnologies.wuaze.com/','sixora',1,1),
('dawn','dawn-public-school','Dawn Public School','EDUCATION · WEBSITE','A school website designed to make its learning community, achievements, admissions, and updates easier to discover.','["Education","Web design","Cloudflare"]','https://dawn-public-school.pages.dev/','dawn',2,1),
('notreal','notreal-ai','NotReal AI','EXPERIMENT · AUTOMATION','An exploration of a free-first content workflow: research, scripting, narration, visuals, and repeatable production.','["AI workflows","Automation","Video"]','','notreal',3,1);