import { desc } from "drizzle-orm";
import { bookings, getDb, isDbAvailable } from "@/db";
import { bookings as defaultBookings } from "@/lib/data";

function generateBookingReference(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `SJ-${randomNum}`;
}

export async function GET() {
  try {
    if (!isDbAvailable()) {
      return Response.json({
        source: "fallback-mock",
        bookings: defaultBookings,
        notice: "Cloudflare D1 binding is currently unattached. Showing demo bookings.",
      });
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.createdAt), desc(bookings.id))
      .limit(50);

    if (rows.length === 0) {
      return Response.json({
        source: "d1-empty",
        bookings: defaultBookings,
        notice: "Cloudflare D1 is connected, but no bookings exist yet. Showing initial seed data.",
      });
    }

    return Response.json({
      source: "cloudflare-d1",
      bookings: rows,
    });
  } catch (error) {
    console.error("Failed to fetch bookings:", error);
    return Response.json({
      source: "fallback-error",
      bookings: defaultBookings,
      error: error instanceof Error ? error.message : "Database error",
    });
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
        { status: 400 }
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

      return Response.json({
        success: true,
        source: "mock",
        booking: mockBooking,
        reference,
      }, { status: 201 });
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

    return Response.json({
      success: true,
      source: "cloudflare-d1",
      booking: newBooking,
      reference: newBooking.reference,
    }, { status: 201 });
  } catch (error) {
    console.error("Failed to create booking:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to record booking" },
      { status: 500 }
    );
  }
}
