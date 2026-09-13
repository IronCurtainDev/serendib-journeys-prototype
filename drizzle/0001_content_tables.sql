CREATE TABLE IF NOT EXISTS `tours` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`eyebrow` text NOT NULL,
	`image` text NOT NULL,
	`destination` text NOT NULL,
	`duration` integer NOT NULL,
	`rating` real DEFAULT 4.8 NOT NULL,
	`reviews` integer DEFAULT 50 NOT NULL,
	`price` integer NOT NULL,
	`style` text NOT NULL,
	`group_type` text DEFAULT 'Private' NOT NULL,
	`badge` text,
	`blurb` text NOT NULL,
	`is_deleted` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `tours_slug_unique` ON `tours` (`slug`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `destinations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`copy` text NOT NULL,
	`image` text NOT NULL,
	`count` text DEFAULT '5 journeys' NOT NULL,
	`is_deleted` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `destinations_slug_unique` ON `destinations` (`slug`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `guides` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`role` text NOT NULL,
	`base` text NOT NULL,
	`rating` real DEFAULT 4.9 NOT NULL,
	`reviews` integer DEFAULT 100 NOT NULL,
	`years` integer DEFAULT 8 NOT NULL,
	`languages` text DEFAULT '["English", "Sinhala"]' NOT NULL,
	`initials` text NOT NULL,
	`color` text DEFAULT '#e2a66f' NOT NULL,
	`bio` text NOT NULL,
	`is_deleted` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `guides_slug_unique` ON `guides` (`slug`);
