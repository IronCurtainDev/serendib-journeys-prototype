import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Bookings table: stores journey reservations and availability requests
 */
export const bookings = sqliteTable("bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  reference: text("reference").notNull().unique(),
  tourSlug: text("tour_slug").notNull(),
  tourTitle: text("tour_title").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  country: text("country").notNull().default("United Kingdom"),
  preferredLanguage: text("preferred_language").notNull().default("English"),
  startDate: text("start_date").notNull(),
  adults: integer("adults").notNull().default(2),
  totalPrice: integer("total_price").notNull().default(0),
  status: text("status").notNull().default("New request"),
  notes: text("notes"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

/**
 * Tours table: stores travel packages and itineraries
 */
export const tours = sqliteTable("tours", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  eyebrow: text("eyebrow").notNull(),
  image: text("image").notNull(),
  /** JSON array of additional gallery image URLs */
  gallery: text("gallery").default("[]"),
  destination: text("destination").notNull(),
  /** JSON array of destination slugs this tour covers */
  destinationSlugs: text("destination_slugs").default("[]"),
  duration: integer("duration").notNull(),
  rating: real("rating").notNull().default(4.8),
  reviews: integer("reviews").notNull().default(50),
  price: integer("price").notNull(),
  style: text("style").notNull(),
  groupType: text("group_type").notNull().default("Private"),
  badge: text("badge"),
  blurb: text("blurb").notNull(),
  /** JSON array of highlight bullet strings shown in overview */
  highlights: text("highlights").default("[]"),
  /** JSON array of day objects: [{day,title,location,description}] */
  itineraryDays: text("itinerary_days").default("[]"),
  /** JSON array of included items */
  included: text("included").default("[]"),
  /** JSON array of excluded items */
  excludes: text("excludes").default("[]"),
  maxGuests: integer("max_guests").default(6),
  pace: text("pace").default("Easy-moderate"),
  /** Slug of the assigned guide (references guides.slug) */
  guideSlug: text("guide_slug"),
  isDeleted: integer("is_deleted").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});


/**
 * Destinations table: regions, cities, and national parks
 */
export const destinations = sqliteTable("destinations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  copy: text("copy").notNull(),
  image: text("image").notNull(),
  count: text("count").notNull().default("5 journeys"),
  isDeleted: integer("is_deleted").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

/**
 * Guides table: local guides and specialists
 */
export const guides = sqliteTable("guides", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  base: text("base").notNull(),
  rating: real("rating").notNull().default(4.9),
  reviews: integer("reviews").notNull().default(100),
  years: integer("years").notNull().default(8),
  languages: text("languages").notNull().default('["English", "Sinhala"]'),
  initials: text("initials").notNull(),
  color: text("color").notNull().default("#e2a66f"),
  bio: text("bio").notNull(),
  image: text("image"),
  isDeleted: integer("is_deleted").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

/**
 * Custom Trip Inquiries: requests generated via the trip planner
 */
export const inquiries = sqliteTable("inquiries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  destination: text("destination").default(""),
  duration: text("duration").default(""),
  party: text("party").default(""),
  interests: text("interests").default(""),
  name: text("name").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone"),
  notes: text("notes"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

/**
 * Media & Files: records for objects stored in Cloudflare R2 / S3 Bucket
 */
export const mediaFiles = sqliteTable("media_files", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  key: text("key").notNull().unique(),
  filename: text("filename").notNull(),
  contentType: text("content_type").notNull().default("application/octet-stream"),
  size: integer("size").notNull().default(0),
  url: text("url").notNull(),
  uploadedAt: text("uploaded_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;

export type Tour = typeof tours.$inferSelect;
export type NewTour = typeof tours.$inferInsert;

export type Destination = typeof destinations.$inferSelect;
export type NewDestination = typeof destinations.$inferInsert;

export type Guide = typeof guides.$inferSelect;
export type NewGuide = typeof guides.$inferInsert;

export type Inquiry = typeof inquiries.$inferSelect;
export type NewInquiry = typeof inquiries.$inferInsert;

export type MediaFile = typeof mediaFiles.$inferSelect;
export type NewMediaFile = typeof mediaFiles.$inferInsert;

/**
 * Testimonials table: stores verified traveller reviews and stories
 */
export const testimonials = sqliteTable("testimonials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  country: text("country").notNull().default("United Kingdom"),
  avatar: text("avatar"),
  tourSlug: text("tour_slug"),
  tourTitle: text("tour_title"),
  guideName: text("guide_name"),
  rating: real("rating").notNull().default(5.0),
  title: text("title").notNull(),
  content: text("content").notNull(),
  travelDate: text("travel_date").notNull().default(""),
  isFeatured: integer("is_featured").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  isDeleted: integer("is_deleted").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export type Testimonial = typeof testimonials.$inferSelect;
export type NewTestimonial = typeof testimonials.$inferInsert;

