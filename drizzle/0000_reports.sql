CREATE TABLE reports (
 id TEXT PRIMARY KEY NOT NULL,
 owner TEXT NOT NULL,
 message TEXT NOT NULL,
 category TEXT NOT NULL,
 urls TEXT NOT NULL,
 created INTEGER NOT NULL,
 image INTEGER NOT NULL DEFAULT 0,
 verdict TEXT NOT NULL DEFAULT 'Under review',
 reviewed INTEGER,
 notes TEXT NOT NULL DEFAULT '',
 alert TEXT,
 revision INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX report_owner ON reports(owner,created);
--> statement-breakpoint
CREATE INDEX report_alert ON reports(alert,reviewed);
