import { defaultPotentialGuests, defaultTravelAgents, type PotentialGuestItem } from "@/lib/data";
import { CACHE_PRESETS } from "@/lib/server-cache";
import { getDb, isDbAvailable, potentialGuests } from "@/db";
import { desc, eq } from "drizzle-orm";

// In-memory store for fallback mode
let memoryGuests: PotentialGuestItem[] = [...defaultPotentialGuests];

function generateGuestReference(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `SJ-AGT-${randomNum}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get("agentId");
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.toLowerCase().trim();

    if (isDbAvailable()) {
      try {
        const db = getDb();
        const rows = await db
          .select()
          .from(potentialGuests)
          .orderBy(desc(potentialGuests.createdAt), desc(potentialGuests.id));

        let filtered = rows.map((r) => ({
          ...r,
          packageCustomizations: typeof r.packageCustomizations === "string" 
            ? JSON.parse(r.packageCustomizations || "{}") 
            : r.packageCustomizations,
          specialInterests: typeof r.specialInterests === "string" 
            ? JSON.parse(r.specialInterests || "[]") 
            : r.specialInterests,
        })) as unknown as PotentialGuestItem[];

        if (agentId && agentId !== "all") {
          filtered = filtered.filter((g) => g.agentId.toLowerCase() === agentId.toLowerCase());
        }
        if (status && status !== "all") {
          filtered = filtered.filter((g) => g.status.toLowerCase() === status.toLowerCase());
        }
        if (search) {
          filtered = filtered.filter(
            (g) =>
              g.guestName.toLowerCase().includes(search) ||
              g.guestEmail.toLowerCase().includes(search) ||
              g.reference.toLowerCase().includes(search) ||
              g.packageTitle.toLowerCase().includes(search) ||
              g.guestCountry.toLowerCase().includes(search)
          );
        }

        return Response.json(
          { source: "cloudflare-d1", guests: filtered },
          { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
        );
      } catch (dbErr) {
        console.warn("D1 query failed, using in-memory store:", dbErr);
      }
    }

    // Fallback in-memory
    let result = [...memoryGuests];
    if (agentId && agentId !== "all") {
      result = result.filter((g) => g.agentId.toLowerCase() === agentId.toLowerCase());
    }
    if (status && status !== "all") {
      result = result.filter((g) => g.status.toLowerCase() === status.toLowerCase());
    }
    if (search) {
      result = result.filter(
        (g) =>
          g.guestName.toLowerCase().includes(search) ||
          g.guestEmail.toLowerCase().includes(search) ||
          g.reference.toLowerCase().includes(search) ||
          g.packageTitle.toLowerCase().includes(search) ||
          g.guestCountry.toLowerCase().includes(search)
      );
    }

    return Response.json(
      { source: "in-memory", guests: result },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    return Response.json(
      { error: "Failed to fetch potential guests" },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function POST(request: Request) {
  try {
    const payload = await request.json() as {
      agentId?: string;
      agentName?: string;
      agencyName?: string;
      guestName: string;
      guestEmail: string;
      guestPhone?: string;
      guestCountry?: string;
      travelersCount?: number;
      adults?: number;
      children?: number;
      startDate: string;
      durationDays?: number;
      packageSlug: string;
      packageTitle: string;
      packageCustomizations?: Record<string, any>;
      accommodationTier?: string;
      specialInterests?: string[];
      potentialBudgetLimit: number;
      currency?: string;
      budgetFlexibility?: "Strict" | "Moderate" | "Flexible";
      priority?: "Low" | "Medium" | "High" | "VIP";
      status?: "New Prospect" | "Proposal Sent" | "Under Review" | "Confirmed" | "On Hold";
      notes?: string;
    };

    if (!payload.guestName || !payload.guestName.trim()) {
      return Response.json(
        { error: "Guest / Client name is required." },
        { status: 400, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    // Resolve agent details
    const agentCode = payload.agentId || "AGT-701";
    const foundAgent = defaultTravelAgents.find((a) => a.agentCode === agentCode) || defaultTravelAgents[0];
    const agentName = payload.agentName || foundAgent.name;
    const agencyName = payload.agencyName || foundAgent.agencyName;
    const commissionRate = foundAgent.commissionRate || 12.0;

    const reference = generateGuestReference();
    const budgetLimit = payload.potentialBudgetLimit ? Math.max(0, Number(payload.potentialBudgetLimit)) : 0;
    const estimatedCommission = budgetLimit > 0 ? Math.round(budgetLimit * (commissionRate / 100)) : 0;

    const packageSlug = payload.packageSlug?.trim() || "";
    const packageTitle = payload.packageTitle?.trim() || (packageSlug ? "Custom Itinerary" : "Open Inquiry (No package selected)");

    const newGuestRecord: PotentialGuestItem = {
      id: Date.now(),
      reference,
      agentId: agentCode,
      agentName,
      agencyName,
      guestName: payload.guestName.trim(),
      guestEmail: (payload.guestEmail || "").trim(),
      guestPhone: payload.guestPhone || "",
      guestCountry: payload.guestCountry || "United Kingdom",
      travelersCount: Number(payload.travelersCount) || (Number(payload.adults || 2) + Number(payload.children || 0)),
      adults: Number(payload.adults) || 2,
      children: Number(payload.children) || 0,
      startDate: payload.startDate || "Flexible / TBD",
      durationDays: Number(payload.durationDays) || (packageSlug ? 7 : 0),
      packageSlug,
      packageTitle,
      packageCustomizations: payload.packageCustomizations || {},
      accommodationTier: payload.accommodationTier || "Not specified",
      specialInterests: payload.specialInterests || [],
      potentialBudgetLimit: budgetLimit,
      currency: payload.currency || "USD",
      budgetFlexibility: payload.budgetFlexibility || "Moderate",
      estimatedCommission,
      status: payload.status || "New Prospect",
      priority: payload.priority || "Medium",
      notes: payload.notes || "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isDbAvailable()) {
      try {
        const db = getDb();
        const [inserted] = await db
          .insert(potentialGuests)
          .values({
            reference: newGuestRecord.reference,
            agentId: newGuestRecord.agentId,
            agentName: newGuestRecord.agentName,
            agencyName: newGuestRecord.agencyName,
            guestName: newGuestRecord.guestName,
            guestEmail: newGuestRecord.guestEmail,
            guestPhone: newGuestRecord.guestPhone,
            guestCountry: newGuestRecord.guestCountry,
            travelersCount: newGuestRecord.travelersCount,
            adults: newGuestRecord.adults,
            children: newGuestRecord.children,
            startDate: newGuestRecord.startDate,
            durationDays: newGuestRecord.durationDays,
            packageSlug: newGuestRecord.packageSlug,
            packageTitle: newGuestRecord.packageTitle,
            packageCustomizations: JSON.stringify(newGuestRecord.packageCustomizations),
            accommodationTier: newGuestRecord.accommodationTier,
            specialInterests: JSON.stringify(newGuestRecord.specialInterests),
            potentialBudgetLimit: newGuestRecord.potentialBudgetLimit,
            currency: newGuestRecord.currency,
            budgetFlexibility: newGuestRecord.budgetFlexibility,
            estimatedCommission: newGuestRecord.estimatedCommission,
            status: newGuestRecord.status,
            priority: newGuestRecord.priority,
            notes: newGuestRecord.notes,
          })
          .returning();

        return Response.json(
          { success: true, guest: inserted, reference: inserted.reference, source: "cloudflare-d1" },
          { status: 201, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
        );
      } catch (dbErr) {
        console.warn("D1 insert failed, adding to memory fallback:", dbErr);
      }
    }

    // Add to in-memory fallback
    memoryGuests.unshift(newGuestRecord);

    return Response.json(
      { success: true, guest: newGuestRecord, reference: newGuestRecord.reference, source: "in-memory" },
      { status: 201, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    console.error("Failed to register potential guest:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to register potential guest" },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json() as {
      reference?: string;
      id?: number;
      status?: "New Prospect" | "Proposal Sent" | "Under Review" | "Confirmed" | "On Hold" | "Lost";
      potentialBudgetLimit?: number;
      notes?: string;
      priority?: "Low" | "Medium" | "High" | "VIP";
      accommodationTier?: string;
    };

    if (!body.reference && !body.id) {
      return Response.json(
        { error: "Guest reference or ID is required" },
        { status: 400, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    const updateFields: Record<string, any> = {
      updatedAt: new Date().toISOString(),
    };
    if (body.status !== undefined) updateFields.status = body.status;
    if (body.potentialBudgetLimit !== undefined) updateFields.potentialBudgetLimit = Number(body.potentialBudgetLimit);
    if (body.notes !== undefined) updateFields.notes = body.notes;
    if (body.priority !== undefined) updateFields.priority = body.priority;
    if (body.accommodationTier !== undefined) updateFields.accommodationTier = body.accommodationTier;

    if (isDbAvailable()) {
      try {
        const db = getDb();
        const condition = body.reference
          ? eq(potentialGuests.reference, body.reference)
          : eq(potentialGuests.id, Number(body.id));

        const [updated] = await db.update(potentialGuests).set(updateFields).where(condition).returning();
        if (updated) {
          return Response.json(
            { success: true, guest: updated, source: "cloudflare-d1" },
            { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
          );
        }
      } catch (dbErr) {
        console.warn("D1 update failed, updating memory:", dbErr);
      }
    }

    // In-memory update
    const index = memoryGuests.findIndex((g) => (body.reference ? g.reference === body.reference : g.id === body.id));
    if (index !== -1) {
      memoryGuests[index] = {
        ...memoryGuests[index],
        ...updateFields,
      };
      return Response.json(
        { success: true, guest: memoryGuests[index], source: "in-memory" },
        { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    return Response.json(
      { error: "Potential guest not found" },
      { status: 404, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    return Response.json(
      { error: "Failed to update potential guest" },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const reference = searchParams.get("reference");

    if (!reference) {
      return Response.json(
        { error: "Reference required" },
        { status: 400, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    if (isDbAvailable()) {
      try {
        const db = getDb();
        await db.delete(potentialGuests).where(eq(potentialGuests.reference, reference));
        return Response.json({ success: true }, { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } });
      } catch {
        // continue to memory
      }
    }

    memoryGuests = memoryGuests.filter((g) => g.reference !== reference);
    return Response.json({ success: true }, { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } });
  } catch (error) {
    return Response.json(
      { error: "Failed to delete potential guest" },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}
