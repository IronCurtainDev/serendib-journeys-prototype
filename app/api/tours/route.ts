import { desc, eq } from "drizzle-orm";
import { getDb, isDbAvailable, tours, guides, type Tour } from "@/db";
import { tours as defaultTours } from "@/lib/data";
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

function parseJsonArr(val: unknown): string[] {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string") {
    try { return (JSON.parse(val) as string[]).filter(Boolean); } catch { return []; }
  }
  return [];
}

function parseJsonAny(val: unknown, fallback: any = []): any {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try { return JSON.parse(val); } catch { return fallback; }
  }
  return fallback;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const includeDeleted = searchParams.get("includeDeleted") === "true";

    // Admin queries must always bypass cache and return fresh, un-cached data
    if (includeDeleted) {
      if (!isDbAvailable()) {
        return Response.json(
          { tours: defaultTours, source: "mock", total: defaultTours.length },
          { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
        );
      }
      const db = getDb();
      const rows = await db.select().from(tours).orderBy(desc(tours.id));
      return Response.json(
        { tours: rows, source: "cloudflare-d1", total: rows.length },
        { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    // Public traffic: check Edge and L1 memory cache first
    const cachedResponse = await checkServerCache(request);
    if (cachedResponse) {
      return cachedResponse;
    }

    if (!isDbAvailable()) {
      let result = defaultTours;
      if (slug) {
        const found = result.find((t) => t.slug === slug);
        return createCachedJsonResponse(request, { tour: found || null, source: "mock" }, { tag: "tours" });
      }
      return createCachedJsonResponse(request, { tours: result, source: "mock" }, { tag: "tours" });
    }

    const db = getDb();

    if (slug) {
      const [tour] = await db.select().from(tours).where(eq(tours.slug, slug)).limit(1);
      if (!tour) {
        return createCachedJsonResponse(request, { tour: null, source: "cloudflare-d1" }, { tag: "tours" });
      }
      if (tour.isDeleted === 1) {
        return createCachedJsonResponse(request, { tour: null, source: "cloudflare-d1", softDeleted: true }, { tag: "tours" });
      }

      // If the tour has an assigned guide, verify the guide is active
      if (tour.guideSlug) {
        const [assignedGuide] = await db
          .select({ isDeleted: guides.isDeleted })
          .from(guides)
          .where(eq(guides.slug, tour.guideSlug))
          .limit(1);
        if (assignedGuide && assignedGuide.isDeleted === 1) {
          // Tour's guide is soft-deleted — hide the tour from public view
          return createCachedJsonResponse(request, { tour: null, source: "cloudflare-d1", guideDeleted: true }, { tag: "tours" });
        }
      }

      return createCachedJsonResponse(request, { tour, source: "cloudflare-d1" }, { tag: "tours" });
    }

    const rows = await db.select().from(tours).orderBy(desc(tours.id));

    // For public listing: filter out soft-deleted tours and tours with soft-deleted guides
    const activeTours = rows.filter((r) => r.isDeleted === 0);

    // Fetch all active guide slugs for the guide-activity filter
    const activeGuideRows = await db
      .select({ slug: guides.slug })
      .from(guides)
      .where(eq(guides.isDeleted, 0));
    const activeGuideSlugs = new Set(activeGuideRows.map((g) => g.slug));

    const filtered = activeTours.filter(
      (t) => !t.guideSlug || activeGuideSlugs.has(t.guideSlug)
    );

    const payload = {
      tours: filtered.length > 0 ? filtered : (rows.length === 0 ? defaultTours : []),
      source: "cloudflare-d1",
      total: filtered.length,
    };

    return createCachedJsonResponse(request, payload, { tag: "tours" });
  } catch (error) {
    console.error("Failed to fetch tours:", error);
    return Response.json(
      { tours: defaultTours, source: "fallback-error", error: String(error) },
      { status: 200, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }
    const body = await request.json() as any;
    if (!body.title || !body.destination || !body.price) {
      return Response.json({ error: "Title, destination, and price are required." }, { status: 400 });
    }

    const slug = body.slug ? slugify(body.slug) : slugify(body.title) + "-" + Math.floor(100 + Math.random() * 900);
    const db = getDb();

    const [inserted] = await db.insert(tours).values({
      slug,
      title: body.title,
      eyebrow: body.eyebrow || `${body.destination} · Private Tour`,
      image: body.image || "https://images.unsplash.com/photo-1612862862126-865765df2ded?w=1200&q=80",
      gallery: JSON.stringify(parseJsonArr(body.gallery)),
      destination: body.destination,
      destinationSlugs: JSON.stringify(parseJsonArr(body.destinationSlugs)),
      duration: Number(body.duration) || 3,
      rating: Number(body.rating) || 4.9,
      reviews: Number(body.reviews) || 12,
      price: Number(body.price),
      style: body.style || "Culture",
      groupType: body.groupType || "Private",
      badge: body.badge || null,
      blurb: body.blurb || "Experience an extraordinary journey designed by local specialists.",
      highlights: JSON.stringify(parseJsonArr(body.highlights)),
      itineraryDays: JSON.stringify(parseJsonAny(body.itineraryDays, [])),
      included: JSON.stringify(parseJsonArr(body.included)),
      excludes: JSON.stringify(parseJsonArr(body.excludes)),
      maxGuests: Number(body.maxGuests) || 6,
      pace: body.pace || "Easy-moderate",
      guideSlug: body.guideSlug || null,
      isDeleted: 0,
    }).returning();

    // Invalidate edge & L1 cache for tours
    await invalidateServerCache("tours", request);

    return Response.json(
      { success: true, tour: inserted, source: "cloudflare-d1" },
      { status: 201, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to create tour:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }
    const body = await request.json() as any;
    const db = getDb();

    let condition;
    if (body.id) condition = eq(tours.id, body.id);
    else if (body.slug) condition = eq(tours.slug, body.slug);
    else return Response.json({ error: "Tour ID or slug is required for update." }, { status: 400 });

    const u: Record<string, any> = { updatedAt: new Date().toISOString() };

    if (body.title !== undefined) u.title = body.title;
    if (body.eyebrow !== undefined) u.eyebrow = body.eyebrow;
    if (body.image !== undefined) u.image = body.image;
    if (body.gallery !== undefined) u.gallery = JSON.stringify(parseJsonArr(body.gallery));
    if (body.destination !== undefined) u.destination = body.destination;
    if (body.destinationSlugs !== undefined) u.destinationSlugs = JSON.stringify(parseJsonArr(body.destinationSlugs));
    if (body.duration !== undefined) u.duration = Number(body.duration);
    if (body.price !== undefined) u.price = Number(body.price);
    if (body.style !== undefined) u.style = body.style;
    if (body.groupType !== undefined) u.groupType = body.groupType;
    if (body.badge !== undefined) u.badge = body.badge;
    if (body.blurb !== undefined) u.blurb = body.blurb;
    if (body.rating !== undefined) u.rating = Number(body.rating);
    if (body.reviews !== undefined) u.reviews = Number(body.reviews);
    if (body.highlights !== undefined) u.highlights = JSON.stringify(parseJsonArr(body.highlights));
    if (body.itineraryDays !== undefined) u.itineraryDays = JSON.stringify(parseJsonAny(body.itineraryDays, []));
    if (body.included !== undefined) u.included = JSON.stringify(parseJsonArr(body.included));
    if (body.excludes !== undefined) u.excludes = JSON.stringify(parseJsonArr(body.excludes));
    if (body.maxGuests !== undefined) u.maxGuests = Number(body.maxGuests);
    if (body.pace !== undefined) u.pace = body.pace;
    if ("guideSlug" in body) u.guideSlug = body.guideSlug || null;
    if (body.isDeleted !== undefined) u.isDeleted = body.isDeleted ? 1 : 0;

    const [updated] = await db.update(tours).set(u).where(condition).returning();

    // Invalidate edge & L1 cache for tours
    await invalidateServerCache("tours", request);

    return Response.json(
      { success: true, tour: updated, source: "cloudflare-d1" },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to update tour:", error);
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
    if (id) condition = eq(tours.id, Number(id));
    else if (slug) condition = eq(tours.slug, slug);
    else return Response.json({ error: "Tour ID or slug required." }, { status: 400 });

    const [updated] = await db.update(tours).set({ isDeleted, updatedAt: new Date().toISOString() }).where(condition).returning();

    // Invalidate edge & L1 cache for tours
    await invalidateServerCache("tours", request);

    return Response.json(
      { success: true, action: action === "restore" ? "restored" : "soft-deleted", tour: updated, source: "cloudflare-d1" },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to delete tour:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
