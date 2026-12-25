-- Existing v3 and v4 rows remain untouched. The Worker enforces the exact seed length.
CREATE TABLE IF NOT EXISTS mapwiz_settings_v5 (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL CHECK (revision > 0),
  levels TEXT NOT NULL CHECK (length(levels) > 992 AND levels NOT GLOB '*[^012]*')
);
