-- Do not overwrite the original 842 positions or change its length constraint.
CREATE TABLE IF NOT EXISTS mapwiz_settings_v4 (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL CHECK (revision > 0),
  levels TEXT NOT NULL CHECK (length(levels) = 992 AND levels NOT GLOB '*[^012]*')
);
