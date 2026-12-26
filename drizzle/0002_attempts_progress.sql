DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  problem_id TEXT NOT NULL,
  problem_title TEXT NOT NULL,
  kind TEXT NOT NULL,
  correct INTEGER NOT NULL,
  answer TEXT NOT NULL DEFAULT '',
  viewed_solution INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
