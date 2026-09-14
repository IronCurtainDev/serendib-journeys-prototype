CREATE TABLE IF NOT EXISTS `testimonials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`country` text DEFAULT 'United Kingdom' NOT NULL,
	`avatar` text,
	`tour_slug` text,
	`tour_title` text,
	`guide_name` text,
	`rating` real DEFAULT 5.0 NOT NULL,
	`title` text NOT NULL,
	`content` text NOT NULL,
	`travel_date` text DEFAULT '' NOT NULL,
	`is_featured` integer DEFAULT 0 NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`is_deleted` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `testimonials_is_featured_idx` ON `testimonials` (`is_featured`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `testimonials_is_deleted_idx` ON `testimonials` (`is_deleted`);
