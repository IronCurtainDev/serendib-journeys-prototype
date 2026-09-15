import { defaultTravelAgents, type TravelAgent } from "@/lib/data";
import { CACHE_PRESETS } from "@/lib/server-cache";
import { agents, getDb, isDbAvailable } from "@/db";
import { eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");

    // If a specific agentCode was requested
    if (code) {
      if (isDbAvailable()) {
        try {
          const db = getDb();
          const [found] = await db.select().from(agents).where(eq(agents.agentCode, code));
          if (found) {
            return Response.json({ agent: found }, { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } });
          }
        } catch {
          // fallback to memory
        }
      }
      const demoAgent = defaultTravelAgents.find((a) => a.agentCode.toLowerCase() === code.toLowerCase());
      return Response.json(
        { agent: demoAgent ?? defaultTravelAgents[0], demoAgents: defaultTravelAgents },
        { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    // Parse cookie from request header
    const cookieHeader = request.headers.get("cookie") ?? "";
    const sessionMatch = cookieHeader.match(/agent_code=([^;]+)/);
    const activeCode = sessionMatch ? decodeURIComponent(sessionMatch[1]) : null;

    let activeAgent: TravelAgent | null = null;
    if (activeCode) {
      if (isDbAvailable()) {
        try {
          const db = getDb();
          const [found] = await db.select().from(agents).where(eq(agents.agentCode, activeCode));
          if (found) {
            activeAgent = found as unknown as TravelAgent;
          }
        } catch {
          // fallback
        }
      }
      if (!activeAgent) {
        activeAgent = defaultTravelAgents.find((a) => a.agentCode === activeCode) ?? null;
      }
    }

    return Response.json(
      {
        agent: activeAgent,
        demoAgents: defaultTravelAgents,
      },
      { headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  } catch (error) {
    return Response.json(
      { error: "Failed to get auth status", demoAgents: defaultTravelAgents },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as {
      agentCode?: string;
      email?: string;
      demoAgentCode?: string;
    };

    let targetAgent: TravelAgent | undefined;

    // 1. Quick demo login
    if (body.demoAgentCode) {
      targetAgent = defaultTravelAgents.find((a) => a.agentCode === body.demoAgentCode);
    } else if (body.email || body.agentCode) {
      // 2. Form submission
      const query = (body.email || body.agentCode || "").toLowerCase().trim();
      targetAgent = defaultTravelAgents.find(
        (a) => a.email.toLowerCase() === query || a.agentCode.toLowerCase() === query
      );

      // Also check D1 if available
      if (!targetAgent && isDbAvailable()) {
        try {
          const db = getDb();
          const [found] = await db
            .select()
            .from(agents)
            .where(body.email ? eq(agents.email, body.email) : eq(agents.agentCode, body.agentCode!));
          if (found) {
            targetAgent = found as unknown as TravelAgent;
          }
        } catch {
          // continue
        }
      }
    }

    if (!targetAgent) {
      return Response.json(
        { error: "Invalid agent credentials. Please check your Agent Code or Email." },
        { status: 401, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
      );
    }

    // Set cookie header
    const responseHeaders = new Headers();
    responseHeaders.set("Cache-Control", CACHE_PRESETS.NO_STORE);
    responseHeaders.set(
      "Set-Cookie",
      `agent_code=${encodeURIComponent(targetAgent.agentCode)}; Path=/; Max-Age=2592000; SameSite=Lax`
    );

    return Response.json(
      {
        success: true,
        agent: targetAgent,
        message: `Welcome back, ${targetAgent.name}!`,
      },
      { status: 200, headers: responseHeaders }
    );
  } catch (error) {
    return Response.json(
      { error: "Authentication failed." },
      { status: 500, headers: { "Cache-Control": CACHE_PRESETS.NO_STORE } }
    );
  }
}

export async function DELETE() {
  const responseHeaders = new Headers();
  responseHeaders.set("Cache-Control", CACHE_PRESETS.NO_STORE);
  responseHeaders.set("Set-Cookie", `agent_code=; Path=/; Max-Age=0; SameSite=Lax`);

  return Response.json(
    { success: true, message: "Logged out successfully" },
    { status: 200, headers: responseHeaders }
  );
}
