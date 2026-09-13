import { desc, eq } from "drizzle-orm";
import { getDb, isDbAvailable, tours, type Tour } from "@/db";
import { tours as defaultTours } from "@/lib/data";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Parse a JSON string field safely, returning a default if invalid */
function parseJson<T>(val: unknown, fallback: T): T {
  if (Array.isArray(val)) return val as T;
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

    if (!isDbAvailable()) {
      let result = defaultTours;
      if (slug) {
        const found = result.find((t) => t.slug === slug);
        return Response.json({ tour: found || null, source: "mock" });
      }
      return Response.json({ tours: result, source: "mock" });
    }

    const db = getDb();

    if (slug) {
      const [tour] = await db
        .select()
        .from(tours)
        .where(eq(tours.slug, slug))
        .limit(1);

      if (!tour) return Response.json({ tour: null, source: "cloudflare-d1" });
      if (!includeDeleted && tour.isDeleted === 1) {
        return Response.json({ tour: null, source: "cloudflare-d1", softDeleted: true });
      }
      return Response.json({ tour, source: "cloudflare-d1" });
    }

    const query = db
      .select()
      .from(tours)
      .orderBy(desc(tours.id));

    const rows = await query;
    const filtered = includeDeleted ? rows : rows.filter((r) => r.isDeleted === 0);

    return Response.json({
      tours: rows.length > 0 ? filtered : defaultTours,
      source: "cloudflare-d1",
      total: filtered.length,
    });
  } catch (error) {
    console.error("Failed to fetch tours:", error);
    return Response.json(
      { tours: defaultTours, source: "fallback-error", error: String(error) },
      { status: 200 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }

    const body = await request.json() as Partial<Tour> & { gallery?: string[]; destinationSlugs?: string[] };
    if (!body.title || !body.destination || !body.price) {
      return Response.json({ error: "Title, destination, and price are required." }, { status: 400 });
    }

    const slug = body.slug ? slugify(body.slug) : slugify(body.title) + "-" + Math.floor(100 + Math.random() * 900);
    const db = getDb();

    const galleryArr = parseJson<string[]>(body.gallery, []);
    const destSlugsArr = parseJson<string[]>(body.destinationSlugs, []);

    const [inserted] = await db
      .insert(tours)
      .values({
        slug,
        title: body.title,
        eyebrow: body.eyebrow || `${body.destination} · Private Tour`,
        image: body.image || "https://images.unsplash.com/photo-1612862862126-865765df2ded?w=1200&q=80",
        gallery: JSON.stringify(galleryArr),
        destination: body.destination,
        destinationSlugs: JSON.stringify(destSlugsArr),
        duration: Number(body.duration) || 3,
        rating: Number(body.rating) || 4.9,
        reviews: Number(body.reviews) || 12,
        price: Number(body.price),
        style: body.style || "Culture",
        groupType: body.groupType || "Private",
        badge: body.badge || null,
        blurb: body.blurb || "Experience an extraordinary journey designed by local specialists.",
        isDeleted: 0,
      })
      .returning();

    return Response.json({ success: true, tour: inserted, source: "cloudflare-d1" }, { status: 201 });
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

    const body = await request.json() as { id?: number; slug?: string } & Partial<Tour> & {
      gallery?: string[];
      destinationSlugs?: string[];
    };
    const db = getDb();

    let condition;
    if (body.id) {
      condition = eq(tours.id, body.id);
    } else if (body.slug) {
      condition = eq(tours.slug, body.slug);
    } else {
      return Response.json({ error: "Tour ID or slug is required for update." }, { status: 400 });
    }

    const updateData: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };

    if (body.title !== undefined) updateData.title = body.title;
    if (body.eyebrow !== undefined) updateData.eyebrow = body.eyebrow;
    if (body.image !== undefined) updateData.image = body.image;
    if (body.gallery !== undefined) updateData.gallery = JSON.stringify(parseJson<string[]>(body.gallery, []));
    if (body.destination !== undefined) updateData.destination = body.destination;
    if (body.destinationSlugs !== undefined) updateData.destinationSlugs = JSON.stringify(parseJson<string[]>(body.destinationSlugs, []));
    if (body.duration !== undefined) updateData.duration = Number(body.duration);
    if (body.price !== undefined) updateData.price = Number(body.price);
    if (body.style !== undefined) updateData.style = body.style;
    if (body.groupType !== undefined) updateData.groupType = body.groupType;
    if (body.badge !== undefined) updateData.badge = body.badge;
    if (body.blurb !== undefined) updateData.blurb = body.blurb;
    if (body.rating !== undefined) updateData.rating = Number(body.rating);
    if (body.reviews !== undefined) updateData.reviews = Number(body.reviews);
    if (body.isDeleted !== undefined) updateData.isDeleted = body.isDeleted ? 1 : 0;

    const [updated] = await db
      .update(tours)
      .set(updateData)
      .where(condition)
      .returning();

    return Response.json({ success: true, tour: updated, source: "cloudflare-d1" });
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
    const action = searchParams.get("action"); // 'restore' or 'delete'
    const isDeleted = action === "restore" ? 0 : 1; // Soft delete by default

    const db = getDb();
    let condition;
    if (id) {
      condition = eq(tours.id, Number(id));
    } else if (slug) {
      condition = eq(tours.slug, slug);
    } else {
      return Response.json({ error: "Tour ID or slug required." }, { status: 400 });
    }

    const [updated] = await db
      .update(tours)
      .set({ isDeleted, updatedAt: new Date().toISOString() })
      .where(condition)
      .returning();

    return Response.json({
      success: true,
      action: action === "restore" ? "restored" : "soft-deleted",
      tour: updated,
      source: "cloudflare-d1",
    });
  } catch (error) {
    console.error("Failed to delete tour:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
