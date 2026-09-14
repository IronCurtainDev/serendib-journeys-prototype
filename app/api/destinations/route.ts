import { desc, eq } from "drizzle-orm";
import { destinations, getDb, isDbAvailable, type Destination } from "@/db";
import { destinations as defaultDestinations } from "@/lib/data";
import {
  checkServerCache,
  createCachedJsonResponse,
  invalidateServerCache,
  CACHE_PRESETS,
} from "@/lib/server-cache";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const includeDeleted = searchParams.get("includeDeleted") === "true";

    // Admin requests bypass cache
    if (includeDeleted) {
      if (!isDbAvailable()) {
        return Response.json(
          { destinations: defaultDestinations, source: "mock", total: defaultDestinations.length },
          { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
        );
      }
      const db = getDb();
      const rows = await db.select().from(destinations).orderBy(desc(destinations.id));
      return Response.json(
        { destinations: rows, source: "cloudflare-d1", total: rows.length },
        { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    // Public traffic: check Edge and L1 memory cache first
    const cached = await checkServerCache(request);
    if (cached) {
      return cached;
    }

    if (!isDbAvailable()) {
      return createCachedJsonResponse(
        request,
        { destinations: defaultDestinations, source: "mock", total: defaultDestinations.length },
        { tag: "destinations" }
      );
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(destinations)
      .orderBy(desc(destinations.id));

    const filtered = rows.filter((r) => r.isDeleted === 0);

    const payload = {
      destinations: rows.length > 0 ? filtered : defaultDestinations,
      source: "cloudflare-d1",
      total: filtered.length,
    };

    return createCachedJsonResponse(request, payload, { tag: "destinations" });
  } catch (error) {
    console.error("Failed to fetch destinations:", error);
    return Response.json(
      { destinations: defaultDestinations, source: "fallback-error", error: String(error) },
      { status: 200, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }

    const body = await request.json() as Partial<Destination>;
    if (!body.name || !body.copy) {
      return Response.json({ error: "Name and description are required." }, { status: 400 });
    }

    const slug = body.slug ? slugify(body.slug) : slugify(body.name);
    const db = getDb();

    const [inserted] = await db
      .insert(destinations)
      .values({
        slug,
        name: body.name,
        copy: body.copy,
        image: body.image || "https://images.unsplash.com/photo-1704797389166-c7dac99fc633?w=1200&q=80",
        count: body.count || "5 journeys",
        isDeleted: 0,
      })
      .returning();

    // Invalidate edge & L1 cache
    await invalidateServerCache("destinations", request);

    return Response.json(
      { success: true, destination: inserted, source: "cloudflare-d1" },
      { status: 201, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to create destination:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }

    const body = await request.json() as { id?: number; slug?: string } & Partial<Destination>;
    const db = getDb();

    let condition;
    if (body.id) {
      condition = eq(destinations.id, body.id);
    } else if (body.slug) {
      condition = eq(destinations.slug, body.slug);
    } else {
      return Response.json({ error: "Destination ID or slug is required for update." }, { status: 400 });
    }

    const updateData: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };

    if (body.name !== undefined) updateData.name = body.name;
    if (body.copy !== undefined) updateData.copy = body.copy;
    if (body.image !== undefined) updateData.image = body.image;
    if (body.count !== undefined) updateData.count = body.count;
    if (body.isDeleted !== undefined) updateData.isDeleted = body.isDeleted ? 1 : 0;

    const [updated] = await db
      .update(destinations)
      .set(updateData)
      .where(condition)
      .returning();

    // Invalidate edge & L1 cache
    await invalidateServerCache("destinations", request);

    return Response.json(
      { success: true, destination: updated, source: "cloudflare-d1" },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to update destination:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const slug = searchParams.get("slug");
    const action = searchParams.get("action");
    const isDeleted = action === "restore" ? 0 : 1;

    const db = getDb();
    let condition;
    if (id) {
      condition = eq(destinations.id, Number(id));
    } else if (slug) {
      condition = eq(destinations.slug, slug);
    } else {
      return Response.json({ error: "Destination ID or slug required." }, { status: 400 });
    }

    const [updated] = await db
      .update(destinations)
      .set({ isDeleted, updatedAt: new Date().toISOString() })
      .where(condition)
      .returning();

    // Invalidate edge & L1 cache
    await invalidateServerCache("destinations", request);

    return Response.json(
      {
        success: true,
        action: action === "restore" ? "restored" : "soft-deleted",
        destination: updated,
        source: "cloudflare-d1",
      },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to delete destination:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
