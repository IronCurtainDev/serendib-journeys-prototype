import fs from "node:fs";
import { resolve } from "node:path";
import { tours, destinations, guides } from "../lib/data.ts";

function esc(val) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number") return val;
  return `'${String(val).replace(/'/g, "''")}'`;
}

let sql = "-- Seed content for Serendib Journeys: Tours, Destinations, Guides\n\n";

// Tours
for (const t of tours) {
  sql += `INSERT OR IGNORE INTO tours (slug, title, eyebrow, image, destination, duration, rating, reviews, price, style, group_type, badge, blurb, is_deleted) VALUES (${esc(t.slug)}, ${esc(t.title)}, ${esc(t.eyebrow)}, ${esc(t.image)}, ${esc(t.destination)}, ${t.duration}, ${t.rating}, ${t.reviews}, ${t.price}, ${esc(t.style)}, ${esc(t.group || 'Private')}, ${esc(t.badge || null)}, ${esc(t.blurb)}, 0);\n`;
}

sql += "\n";

// Destinations
for (const d of destinations) {
  const slug = d.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  sql += `INSERT OR IGNORE INTO destinations (slug, name, copy, image, count, is_deleted) VALUES (${esc(slug)}, ${esc(d.name)}, ${esc(d.copy)}, ${esc(d.image)}, ${esc(d.count)}, 0);\n`;
}

sql += "\n";

// Guides
for (const g of guides) {
  sql += `INSERT OR IGNORE INTO guides (slug, name, role, base, rating, reviews, years, languages, initials, color, bio, is_deleted) VALUES (${esc(g.slug)}, ${esc(g.name)}, ${esc(g.role)}, ${esc(g.base)}, ${g.rating}, ${g.reviews}, ${g.years}, ${esc(JSON.stringify(g.languages))}, ${esc(g.initials)}, ${esc(g.color)}, ${esc(g.bio)}, 0);\n`;
}

const outputPath = resolve(process.cwd(), "scripts/seed-content.sql");
fs.writeFileSync(outputPath, sql, "utf-8");
console.log(`Generated ${tours.length} tours, ${destinations.length} destinations, and ${guides.length} guides in ${outputPath}`);
