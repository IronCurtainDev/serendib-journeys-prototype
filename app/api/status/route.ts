import { sql } from "drizzle-orm";
import { getDb, isDbAvailable } from "@/db";
import { StorageService } from "@/lib/storage";
import { CACHE_PRESETS } from "@/lib/server-cache";

export async function GET() {
  const d1Available = isDbAvailable();
  let d1Details: Record<string, unknown> = { available: d1Available };

  if (d1Available) {
    try {
      const db = getDb();
      const tablesResult = await db.all<{ name: string }>(
        sql`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_drizzle%'`
      );
      const tables = tablesResult.map((r) => r.name);

      let bookingCount = 0;
      if (tables.includes("bookings")) {
        const countRes = await db.all<{ count: number }>(sql`SELECT COUNT(*) as count FROM bookings`);
        bookingCount = countRes[0]?.count ?? 0;
      }

      d1Details = {
        available: true,
        tables,
        bookingCount,
        status: "connected",
      };
    } catch (err) {
      d1Details = {
        available: true,
        status: "error",
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  const storageBackend = StorageService.getBackendType();

  return Response.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      cloudflare: {
        d1: d1Details,
        storage: {
          backend: storageBackend,
          isNativeR2: storageBackend === "cloudflare-r2",
          isS3Compatible: storageBackend === "s3-compatible",
        },
      },
    },
    { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
  );
}
