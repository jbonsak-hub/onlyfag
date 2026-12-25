CREATE TABLE IF NOT EXISTS mapwiz_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL CHECK (revision > 0),
  levels TEXT NOT NULL CHECK (length(levels) = 842 AND levels NOT GLOB '*[^012]*')
);
