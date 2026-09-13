#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const isRemote = process.argv.includes("--remote");
const configPath = resolve(process.cwd(), "dist/server/wrangler.json");
const seedPath = resolve(process.cwd(), "scripts/seed.sql");

console.log(`🌱 Seeding Cloudflare D1 (${isRemote ? "remote" : "local"})...`);

const args = [
  "--import",
  "./scripts/sites-env.mjs",
  "./node_modules/wrangler/bin/wrangler.js",
  "d1",
  "execute",
  "DB",
  isRemote ? "--remote" : "--local",
  "--config",
  configPath,
  ...(!isRemote ? ["--persist-to", ".wrangler/state"] : []),
  "--file",
  seedPath,
];

const result = spawnSync("node", args, { stdio: "inherit", cwd: process.cwd() });
if (result.status !== 0) {
  console.error("❌ Seeding failed. Ensure the project is built first (npm run build) and migrations are applied.");
  process.exit(result.status ?? 1);
}

console.log("✅ Cloudflare D1 seeded successfully!");
