CREATE TABLE IF NOT EXISTS mapwiz_settings_v6 (
  id INTEGER PRIMARY KEY CHECK(id=1),
  revision INTEGER NOT NULL CHECK(revision>0),
  levels TEXT NOT NULL CHECK(length(levels)=1124 AND levels NOT GLOB '*[^012]*')
);
