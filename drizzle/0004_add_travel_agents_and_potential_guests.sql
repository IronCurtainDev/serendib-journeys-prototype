CREATE TABLE IF NOT EXISTS `agents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`agent_code` text NOT NULL,
	`name` text NOT NULL,
	`agency_name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`tier` text DEFAULT 'Gold Partner' NOT NULL,
	`commission_rate` real DEFAULT 12.0 NOT NULL,
	`country` text DEFAULT 'United Kingdom' NOT NULL,
	`avatar` text,
	`status` text DEFAULT 'Active' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `agents_agent_code_unique` ON `agents` (`agent_code`);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `agents_email_unique` ON `agents` (`email`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `potential_guests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`reference` text NOT NULL,
	`agent_id` text NOT NULL,
	`agent_name` text NOT NULL,
	`agency_name` text NOT NULL,
	`guest_name` text NOT NULL,
	`guest_email` text DEFAULT '' NOT NULL,
	`guest_phone` text DEFAULT '' NOT NULL,
	`guest_country` text DEFAULT 'United Kingdom' NOT NULL,
	`travelers_count` integer DEFAULT 2 NOT NULL,
	`adults` integer DEFAULT 2 NOT NULL,
	`children` integer DEFAULT 0 NOT NULL,
	`start_date` text DEFAULT '' NOT NULL,
	`duration_days` integer DEFAULT 7 NOT NULL,
	`package_slug` text DEFAULT '' NOT NULL,
	`package_title` text DEFAULT 'No package selected (Open inquiry)' NOT NULL,
	`package_customizations` text DEFAULT '{}' NOT NULL,
	`accommodation_tier` text DEFAULT 'Boutique Luxury' NOT NULL,
	`special_interests` text DEFAULT '[]' NOT NULL,
	`potential_budget_limit` integer DEFAULT 0 NOT NULL,
	`currency` text DEFAULT 'USD' NOT NULL,
	`budget_flexibility` text DEFAULT 'Moderate' NOT NULL,
	`estimated_commission` real DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'New Prospect' NOT NULL,
	`priority` text DEFAULT 'Medium' NOT NULL,
	`notes` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `potential_guests_reference_unique` ON `potential_guests` (`reference`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `potential_guests_agent_id_idx` ON `potential_guests` (`agent_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `potential_guests_status_idx` ON `potential_guests` (`status`);
