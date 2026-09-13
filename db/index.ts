import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export * from "./schema";

export type Database = ReturnType<typeof drizzle<typeof schema>>;

export function getDb(): Database {
  if (!env?.DB) {
    throw new Error(
      "Cloudflare D1 binding `DB` is unavailable. Ensure your Cloudflare Workers environment or wrangler configuration has the D1 database bound to `DB`."
    );
  }

  return drizzle(env.DB, { schema });
}

export function isDbAvailable(): boolean {
  return Boolean(env?.DB);
}

