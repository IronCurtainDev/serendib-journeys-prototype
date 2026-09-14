-- Migration: add guide_slug column to tours table
-- Run via: wrangler d1 execute <DB_NAME> --remote --file=drizzle/0002_add_guide_slug_to_tours.sql

ALTER TABLE tours ADD COLUMN guide_slug TEXT;
