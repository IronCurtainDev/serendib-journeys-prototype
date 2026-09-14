import { desc, eq } from "drizzle-orm";
import { bookings, getDb, isDbAvailable } from "@/db";
import { bookings as defaultBookings } from "@/lib/data";
import { CACHE_PRESETS } from "@/lib/server-cache";

function generateBookingReference(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `SJ-${randomNum}`;
}

export async function GET() {
  try {
    if (!isDbAvailable()) {
      return Response.json(
        {
          source: "fallback-mock",
          bookings: defaultBookings,
          notice: "Cloudflare D1 binding is currently unattached. Showing demo bookings.",
        },
        { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.createdAt), desc(bookings.id))
      .limit(250);

    if (rows.length === 0) {
      return Response.json(
        {
          source: "d1-empty",
          bookings: defaultBookings,
          notice: "Cloudflare D1 is connected, but no bookings exist yet. Showing initial seed data.",
        },
        { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    return Response.json(
      {
        source: "cloudflare-d1",
        bookings: rows,
      },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to fetch bookings:", error);
    return Response.json(
      {
        source: "fallback-error",
        bookings: defaultBookings,
        error: error instanceof Error ? error.message : "Database error",
      },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as {
      tourSlug: string;
      tourTitle: string;
      firstName: string;
      lastName: string;
      email: string;
      phone?: string;
      country?: string;
      preferredLanguage?: string;
      startDate: string;
      adults?: number;
      totalPrice?: number;
      notes?: string;
    };

    if (!payload.tourSlug || !payload.firstName || !payload.email || !payload.startDate) {
      return Response.json(
        { error: "Missing required fields (tour, name, email, start date)." },
        { status: 400, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    const reference = generateBookingReference();

    if (!isDbAvailable()) {
      // In-memory / mock creation
      const mockBooking = {
        id: Math.floor(Math.random() * 10000),
        reference,
        tourSlug: payload.tourSlug,
        tourTitle: payload.tourTitle,
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        phone: payload.phone ?? "",
        country: payload.country ?? "United Kingdom",
        preferredLanguage: payload.preferredLanguage ?? "English",
        startDate: payload.startDate,
        adults: payload.adults ?? 2,
        totalPrice: payload.totalPrice ?? 0,
        status: "New request",
        notes: payload.notes ?? null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      return Response.json(
        {
          success: true,
          source: "mock",
          booking: mockBooking,
          reference,
        },
        { status: 201, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    const db = getDb();
    const [newBooking] = await db
      .insert(bookings)
      .values({
        reference,
        tourSlug: payload.tourSlug,
        tourTitle: payload.tourTitle,
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        phone: payload.phone ?? "",
        country: payload.country ?? "United Kingdom",
        preferredLanguage: payload.preferredLanguage ?? "English",
        startDate: payload.startDate,
        adults: payload.adults ?? 2,
        totalPrice: payload.totalPrice ?? 0,
        status: "New request",
        notes: payload.notes ?? null,
      })
      .returning();

    return Response.json(
      {
        success: true,
        source: "cloudflare-d1",
        booking: newBooking,
        reference: newBooking.reference,
      },
      { status: 201, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to create booking:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to record booking" },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json() as { reference?: string; id?: number; status?: string; notes?: string };
    if (!body.reference && !body.id) {
      return Response.json(
        { error: "Booking ID or reference is required." },
        { status: 400, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    const updateData: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };
    if (body.status !== undefined) updateData.status = body.status;
    if (body.notes !== undefined) updateData.notes = body.notes;

    if (!isDbAvailable()) {
      return Response.json(
        {
          success: true,
          source: "mock-fallback",
          booking: { reference: body.reference, id: body.id, ...updateData },
        },
        { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    const db = getDb();
    const condition = body.reference ? eq(bookings.reference, body.reference) : eq(bookings.id, body.id!);

    const [updated] = await db
      .update(bookings)
      .set(updateData)
      .where(condition)
      .returning();

    if (!updated) {
      return Response.json(
        {
          success: true,
          source: "mock-fallback",
          booking: { reference: body.reference, id: body.id, ...updateData },
        },
        { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    return Response.json(
      { success: true, booking: updated, source: "cloudflare-d1" },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to update booking:", error);
    return Response.json(
      { error: String(error) },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function PUT(request: Request) {
  return PATCH(request);
}

export async function DELETE(request: Request) {
  try {
    if (!isDbAvailable()) {
      return Response.json(
        { error: "Database not connected" },
        { status: 503, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    const { searchParams } = new URL(request.url);
    const reference = searchParams.get("reference");
    const id = searchParams.get("id");

    if (!reference && !id) {
      return Response.json(
        { error: "Booking ID or reference is required." },
        { status: 400, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    const db = getDb();
    const condition = reference ? eq(bookings.reference, reference) : eq(bookings.id, Number(id));

    await db.delete(bookings).where(condition);
    return Response.json(
      { success: true, source: "cloudflare-d1" },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to delete booking:", error);
    return Response.json(
      { error: String(error) },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}
