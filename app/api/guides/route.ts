import { desc, eq } from "drizzle-orm";
import { getDb, guides, isDbAvailable, type Guide } from "@/db";
import { guides as defaultGuides } from "@/lib/data";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseLanguages(val: any): string[] {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return val.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return ["English", "Sinhala"];
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const includeDeleted = searchParams.get("includeDeleted") === "true";

    if (!isDbAvailable()) {
      if (slug) {
        const found = defaultGuides.find((g) => g.slug === slug);
        return Response.json({ guide: found || null, source: "mock" });
      }
      return Response.json({ guides: defaultGuides, source: "mock" });
    }

    const db = getDb();

    if (slug) {
      const [guide] = await db
        .select()
        .from(guides)
        .where(eq(guides.slug, slug))
        .limit(1);

      if (!guide) return Response.json({ guide: null, source: "cloudflare-d1" });
      if (!includeDeleted && guide.isDeleted === 1) {
        return Response.json({ guide: null, source: "cloudflare-d1", softDeleted: true });
      }

      return Response.json({
        guide: { ...guide, languages: parseLanguages(guide.languages) },
        source: "cloudflare-d1",
      });
    }

    const rows = await db
      .select()
      .from(guides)
      .orderBy(desc(guides.id));

    const filtered = includeDeleted ? rows : rows.filter((r) => r.isDeleted === 0);
    const mapped = filtered.map((g) => ({
      ...g,
      languages: parseLanguages(g.languages),
    }));

    return Response.json({
      guides: rows.length > 0 ? mapped : defaultGuides,
      source: "cloudflare-d1",
      total: mapped.length,
    });
  } catch (error) {
    console.error("Failed to fetch guides:", error);
    return Response.json(
      { guides: defaultGuides, source: "fallback-error", error: String(error) },
      { status: 200 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }

    const body = await request.json() as Partial<Guide> & { languages?: string[] | string };
    if (!body.name || !body.role || !body.base) {
      return Response.json({ error: "Name, role, and base location are required." }, { status: 400 });
    }

    const slug = body.slug ? slugify(body.slug) : slugify(body.name);
    const db = getDb();

    const nameParts = body.name.trim().split(" ");
    const initials = (nameParts[0]?.[0] || "") + (nameParts[1]?.[0] || "");

    const colors = ["#e2a66f", "#d6bb75", "#7ca28d", "#8fb3a8", "#c9a27a", "#9a8f6e", "#b7a08c", "#6f8f86", "#a3b58d"];
    const color = body.color || colors[Math.floor(Math.random() * colors.length)];

    const languagesArray = parseLanguages(body.languages);

    const [inserted] = await db
      .insert(guides)
      .values({
        slug,
        name: body.name,
        role: body.role,
        base: body.base,
        rating: Number(body.rating) || 4.9,
        reviews: Number(body.reviews) || 24,
        years: Number(body.years) || 6,
        languages: JSON.stringify(languagesArray),
        initials: body.initials || initials.toUpperCase() || "SP",
        color,
        bio: body.bio || "Dedicated local specialist passionate about connecting travelers with Sri Lanka.",
        isDeleted: 0,
      })
      .returning();

    return Response.json({
      success: true,
      guide: { ...inserted, languages: languagesArray },
      source: "cloudflare-d1",
    }, { status: 201 });
  } catch (error) {
    console.error("Failed to create guide:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json({ error: "Database not connected" }, { status: 503 });
    }

    const body = await request.json() as { id?: number; slug?: string } & Partial<Guide> & { languages?: string[] | string };
    const db = getDb();

    let condition;
    if (body.id) {
      condition = eq(guides.id, body.id);
    } else if (body.slug) {
      condition = eq(guides.slug, body.slug);
    } else {
      return Response.json({ error: "Guide ID or slug is required for update." }, { status: 400 });
    }

    const updateData: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };

    if (body.name !== undefined) updateData.name = body.name;
    if (body.role !== undefined) updateData.role = body.role;
    if (body.base !== undefined) updateData.base = body.base;
    if (body.rating !== undefined) updateData.rating = Number(body.rating);
    if (body.reviews !== undefined) updateData.reviews = Number(body.reviews);
    if (body.years !== undefined) updateData.years = Number(body.years);
    if (body.languages !== undefined) updateData.languages = JSON.stringify(parseLanguages(body.languages));
    if (body.initials !== undefined) updateData.initials = body.initials;
    if (body.color !== undefined) updateData.color = body.color;
    if (body.bio !== undefined) updateData.bio = body.bio;
    if (body.isDeleted !== undefined) updateData.isDeleted = body.isDeleted ? 1 : 0;

    const [updated] = await db
      .update(guides)
      .set(updateData)
      .where(condition)
      .returning();

    return Response.json({
      success: true,
      guide: { ...updated, languages: parseLanguages(updated.languages) },
      source: "cloudflare-d1",
    });
  } catch (error) {
    console.error("Failed to update guide:", error);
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
      condition = eq(guides.id, Number(id));
    } else if (slug) {
      condition = eq(guides.slug, slug);
    } else {
      return Response.json({ error: "Guide ID or slug required." }, { status: 400 });
    }

    const [updated] = await db
      .update(guides)
      .set({ isDeleted, updatedAt: new Date().toISOString() })
      .where(condition)
      .returning();

    return Response.json({
      success: true,
      action: action === "restore" ? "restored" : "soft-deleted",
      guide: updated,
      source: "cloudflare-d1",
    });
  } catch (error) {
    console.error("Failed to delete guide:", error);
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
