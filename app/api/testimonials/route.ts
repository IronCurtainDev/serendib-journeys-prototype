import { and, asc, desc, eq } from "drizzle-orm";
import { getDb, isDbAvailable, testimonials, type Testimonial } from "@/db";
import { testimonials as defaultTestimonials } from "@/lib/data";
import {
  checkServerCache,
  createCachedJsonResponse,
  invalidateServerCache,
  CACHE_PRESETS,
} from "@/lib/server-cache";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const includeDeleted = searchParams.get("includeDeleted") === "true";
    const featuredOnly = searchParams.get("featured") === "true";
    const tourSlug = searchParams.get("tour");
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? parseInt(limitParam, 10) : undefined;

    // 1. Admin requests with includeDeleted bypass edge and L1 cache
    if (includeDeleted) {
      if (!isDbAvailable()) {
        return Response.json(
          { testimonials: defaultTestimonials, source: "mock", total: defaultTestimonials.length },
          { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
        );
      }
      const db = getDb();
      const rows = await db
        .select()
        .from(testimonials)
        .orderBy(asc(testimonials.sortOrder), desc(testimonials.id));

      return Response.json(
        { testimonials: rows, source: "cloudflare-d1", total: rows.length },
        { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    // 2. Public traffic: check Edge and L1 memory cache first (returns 304 if ETag matches)
    const cached = await checkServerCache(request);
    if (cached) {
      return cached;
    }

    // 3. Fallback when Cloudflare D1 is unavailable
    if (!isDbAvailable()) {
      let list = defaultTestimonials.filter((t) => t.isDeleted === 0);
      if (id) {
        const found = defaultTestimonials.find((t) => t.id === Number(id));
        return createCachedJsonResponse(
          request,
          { testimonial: found || null, source: "mock" },
          { tag: "testimonials" }
        );
      }
      if (featuredOnly) {
        list = list.filter((t) => t.isFeatured === 1);
      }
      if (tourSlug) {
        list = list.filter((t) => t.tourSlug === tourSlug);
      }
      if (limit && limit > 0) {
        list = list.slice(0, limit);
      }

      return createCachedJsonResponse(
        request,
        { testimonials: list, source: "mock", total: list.length },
        { tag: "testimonials" }
      );
    }

    // 4. Query live Cloudflare D1 database
    const db = getDb();

    if (id) {
      const [item] = await db
        .select()
        .from(testimonials)
        .where(eq(testimonials.id, Number(id)))
        .limit(1);

      if (!item || item.isDeleted === 1) {
        return createCachedJsonResponse(
          request,
          { testimonial: null, source: "cloudflare-d1" },
          { tag: "testimonials", status: 404 }
        );
      }

      return createCachedJsonResponse(
        request,
        { testimonial: item, source: "cloudflare-d1" },
        { tag: "testimonials" }
      );
    }

    const conditions = [eq(testimonials.isDeleted, 0)];
    if (featuredOnly) {
      conditions.push(eq(testimonials.isFeatured, 1));
    }
    if (tourSlug) {
      conditions.push(eq(testimonials.tourSlug, tourSlug));
    }

    let query = db
      .select()
      .from(testimonials)
      .where(and(...conditions))
      .orderBy(asc(testimonials.sortOrder), desc(testimonials.id));

    const rows = limit ? await query.limit(limit) : await query;

    return createCachedJsonResponse(
      request,
      {
        testimonials: rows,
        source: "cloudflare-d1",
        total: rows.length,
      },
      { tag: "testimonials" }
    );
  } catch (error) {
    console.error("Failed to fetch testimonials:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }

    const body = (await request.json()) as Partial<Testimonial>;

    if (!body.name || !body.title || !body.content) {
      return Response.json(
        { error: "Reviewer name, title, and review content are required." },
        { status: 400 }
      );
    }

    const db = getDb();

    const [inserted] = await db
      .insert(testimonials)
      .values({
        name: body.name.trim(),
        country: body.country?.trim() || "United Kingdom",
        avatar: body.avatar?.trim() || null,
        tourSlug: body.tourSlug?.trim() || null,
        tourTitle: body.tourTitle?.trim() || null,
        guideName: body.guideName?.trim() || null,
        rating: Number(body.rating) || 5.0,
        title: body.title.trim(),
        content: body.content.trim(),
        travelDate: body.travelDate?.trim() || "",
        isFeatured: body.isFeatured ? 1 : 0,
        sortOrder: Number(body.sortOrder) || 0,
        isDeleted: 0,
      })
      .returning();

    // Invalidate both L1 in-memory micro-cache and Cloudflare Edge Cache
    await invalidateServerCache("testimonials", request);

    return Response.json(
      {
        success: true,
        testimonial: inserted,
        source: "cloudflare-d1",
      },
      { status: 201, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to create testimonial:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }

    const body = (await request.json()) as { id?: number } & Partial<Testimonial>;

    if (!body.id) {
      return Response.json({ error: "Testimonial ID is required for update." }, { status: 400 });
    }

    const db = getDb();
    const updateData: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };

    if (body.name !== undefined) updateData.name = body.name.trim();
    if (body.country !== undefined) updateData.country = body.country.trim();
    if (body.avatar !== undefined) updateData.avatar = body.avatar ? body.avatar.trim() : null;
    if (body.tourSlug !== undefined) updateData.tourSlug = body.tourSlug ? body.tourSlug.trim() : null;
    if (body.tourTitle !== undefined) updateData.tourTitle = body.tourTitle ? body.tourTitle.trim() : null;
    if (body.guideName !== undefined) updateData.guideName = body.guideName ? body.guideName.trim() : null;
    if (body.rating !== undefined) updateData.rating = Number(body.rating);
    if (body.title !== undefined) updateData.title = body.title.trim();
    if (body.content !== undefined) updateData.content = body.content.trim();
    if (body.travelDate !== undefined) updateData.travelDate = body.travelDate.trim();
    if (body.isFeatured !== undefined) updateData.isFeatured = body.isFeatured ? 1 : 0;
    if (body.sortOrder !== undefined) updateData.sortOrder = Number(body.sortOrder);
    if (body.isDeleted !== undefined) updateData.isDeleted = body.isDeleted ? 1 : 0;

    const [updated] = await db
      .update(testimonials)
      .set(updateData)
      .where(eq(testimonials.id, body.id))
      .returning();

    // Invalidate caches
    await invalidateServerCache("testimonials", request);

    return Response.json(
      {
        success: true,
        testimonial: updated,
        source: "cloudflare-d1",
      },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to update testimonial:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }

    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("id");
    const action = searchParams.get("action"); // 'soft', 'restore', 'permanent'

    if (!idParam) {
      return Response.json({ error: "Testimonial ID is required for deletion." }, { status: 400 });
    }

    const id = parseInt(idParam, 10);
    const db = getDb();

    if (action === "permanent") {
      await db.delete(testimonials).where(eq(testimonials.id, id));
    } else if (action === "restore") {
      await db
        .update(testimonials)
        .set({ isDeleted: 0, updatedAt: new Date().toISOString() })
        .where(eq(testimonials.id, id));
    } else {
      // Soft-delete
      await db
        .update(testimonials)
        .set({ isDeleted: 1, updatedAt: new Date().toISOString() })
        .where(eq(testimonials.id, id));
    }

    // Invalidate caches
    await invalidateServerCache("testimonials", request);

    return Response.json(
      {
        success: true,
        id,
        action: action || "soft-delete",
        source: "cloudflare-d1",
      },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to delete testimonial:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
