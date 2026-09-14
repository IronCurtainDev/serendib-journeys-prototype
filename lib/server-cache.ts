/**
 * Server-Side Multi-Tier Caching Engine for Cloudflare Workers & HTTP
 * 
 * Features:
 * 1. Cloudflare Workers Edge Cache (caches.default) integration
 * 2. Worker L1 In-Memory Cache (micro-caching for hot isolates)
 * 3. Deterministic ETag generation & HTTP 304 Not Modified conditional responses
 * 4. RFC-compliant Cache-Control header presets (s-maxage, stale-while-revalidate)
 * 5. Tag & prefix-based cache invalidation upon mutations (POST/PUT/DELETE)
 */

export const CACHE_PRESETS = {
  /**
   * Public catalog endpoints (tours, destinations, guides).
   * - max-age=0, must-revalidate: Browser ALWAYS validates with ETag, getting instant updates on mutations
   * - s-maxage=60: Cloudflare Edge caches for 60 seconds, protecting D1 from high concurrency
   * - stale-while-revalidate=300: Edge serves cached copy for up to 5 minutes while asynchronously revalidating
   */
  PUBLIC_CATALOG: "public, max-age=0, s-maxage=60, stale-while-revalidate=300, must-revalidate",

  /**
   * Immutable static assets & media files in R2 storage
   */
  STATIC_ASSET: "public, max-age=31536000, immutable",

  /**
   * Sensitive / real-time / authenticated / admin data (bookings, status, includeDeleted)
   */
  NO_STORE: "private, no-cache, no-store, must-revalidate",
} as const;

interface L1CacheEntry {
  data: any;
  etag: string;
  tag: string;
  expiresAt: number;
}

// L1 memory cache across requests within the same worker isolate
const l1Cache = new Map<string, L1CacheEntry>();
const MAX_L1_ENTRIES = 250;

/**
 * Fast synchronous weak ETag computation using FNV-1a 32-bit hash + length
 */
export function computeEtag(data: unknown): string {
  const str = typeof data === "string" ? data : JSON.stringify(data);
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `W/"${(hash >>> 0).toString(16)}-${str.length.toString(16)}"`;
}

/**
 * Access Cloudflare Worker edge cache safely
 */
function getEdgeCache(): Cache | null {
  try {
    if (typeof globalThis.caches !== "undefined" && globalThis.caches?.default) {
      return globalThis.caches.default;
    }
  } catch {
    // Edge cache not supported in local Node environment
  }
  return null;
}

/**
 * Look up in L1 memory cache
 */
export function getFromL1Cache(key: string): { data: any; etag: string } | null {
  const entry = l1Cache.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    l1Cache.delete(key);
    return null;
  }

  return { data: entry.data, etag: entry.etag };
}

/**
 * Store into L1 memory cache
 */
export function setInL1Cache(key: string, data: any, etag: string, tag: string, ttlMs = 60_000): void {
  // Simple LRU purge if capacity exceeded
  if (l1Cache.size >= MAX_L1_ENTRIES) {
    const oldestKey = l1Cache.keys().next().value;
    if (oldestKey) l1Cache.delete(oldestKey);
  }

  l1Cache.set(key, {
    data,
    etag,
    tag,
    expiresAt: Date.now() + ttlMs,
  });
}

/**
 * Invalidate server-side cache for a given tag/prefix (e.g. "tours", "destinations", "guides").
 * Clears L1 memory entries and purges Cloudflare Edge Cache for matching endpoint URLs.
 */
export async function invalidateServerCache(
  tag: string,
  requestOrOrigin?: Request | string,
  additionalUrls: string[] = []
): Promise<void> {
  // 1. Purge matching L1 entries
  for (const [key, entry] of l1Cache.entries()) {
    const matchesTag = entry.tag === tag || key.includes(`api/${tag}`);
    const matchesLinked =
      (tag === "guides" && (entry.tag === "tours" || key.includes("api/tours"))) ||
      (tag === "destinations" && (entry.tag === "tours" || key.includes("api/tours")));
    if (matchesTag || matchesLinked) {
      l1Cache.delete(key);
    }
  }

  // 2. Purge Cloudflare Edge Cache for matching URLs if available
  const edge = getEdgeCache();
  if (edge) {
    const urlsToPurge: string[] = [...additionalUrls];
    let origin: string | null = null;

    if (requestOrOrigin) {
      try {
        origin =
          typeof requestOrOrigin === "string"
            ? requestOrOrigin
            : new URL(requestOrOrigin.url).origin;
      } catch {
        // ignore invalid URL
      }
    }

    if (!origin && typeof process !== "undefined" && process.env) {
      origin =
        process.env.NEXT_PUBLIC_APP_URL ||
        process.env.APP_URL ||
        (process.env.CF_PAGES_URL ? `https://${process.env.CF_PAGES_URL}` : null);
    }

    if (origin) {
      urlsToPurge.push(`${origin}/api/${tag}`);
      if (tag === "testimonials") {
        urlsToPurge.push(`${origin}/api/testimonials?featured=true`);
        urlsToPurge.push(`${origin}/api/testimonials?includeDeleted=true`);
      }
      if (tag === "guides") {
        urlsToPurge.push(`${origin}/api/tours`);
      }
      if (tag === "destinations") {
        urlsToPurge.push(`${origin}/api/tours`);
      }
    }

    if (urlsToPurge.length > 0) {
      await Promise.allSettled(
        urlsToPurge.map((url) => edge.delete(new Request(url, { method: "GET" })))
      );
    }
  }
}

export interface CachedResponseOptions {
  tag: string;
  cacheControl?: string;
  ttlSeconds?: number;
  status?: number;
}

/**
 * Builds a cached HTTP Response with full ETag, 304 Not Modified, Edge Cache, and L1 caching.
 */
export async function createCachedJsonResponse(
  request: Request,
  data: any,
  options: CachedResponseOptions
): Promise<Response> {
  const cacheControl = options.cacheControl || CACHE_PRESETS.PUBLIC_CATALOG;
  const status = options.status || 200;
  const tag = options.tag;
  const ttlMs = (options.ttlSeconds || 60) * 1000;
  const url = request.url;

  // Compute ETag
  const etag = computeEtag(data);

  // Store in L1 memory cache
  setInL1Cache(url, data, etag, tag, ttlMs);

  // Check HTTP conditional request (If-None-Match)
  const clientEtag = request.headers.get("if-none-match");
  if (clientEtag && (clientEtag === etag || clientEtag === `W/${etag}` || clientEtag.includes(etag))) {
    return new Response(null, {
      status: 304,
      statusText: "Not Modified",
      headers: {
        "ETag": etag,
        "Cache-Control": cacheControl,
        "Vary": "Accept-Encoding",
        "X-Cache-Status": "HIT-304",
      },
    });
  }

  const responseHeaders = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": cacheControl,
    "ETag": etag,
    "Vary": "Accept-Encoding",
    "X-Cache-Status": "MISS",
  });

  const response = new Response(JSON.stringify(data), {
    status,
    headers: responseHeaders,
  });

  // Asynchronously populate Cloudflare Edge Cache if available
  const edge = getEdgeCache();
  if (edge && request.method === "GET") {
    try {
      await edge.put(new Request(url), response.clone());
    } catch (e) {
      console.warn("Could not cache to Cloudflare edge cache:", e);
    }
  }

  return response;
}

/**
 * Handle fast edge/L1 cache lookup for a GET request.
 * Returns a Response if found in L1 or Edge cache, or null if miss.
 */
export async function checkServerCache(request: Request): Promise<Response | null> {
  if (request.method !== "GET") return null;

  const url = request.url;
  const clientEtag = request.headers.get("if-none-match");

  // 1. Check L1 Memory Cache
  const l1 = getFromL1Cache(url);
  if (l1) {
    if (clientEtag && (clientEtag === l1.etag || clientEtag === `W/${l1.etag}` || clientEtag.includes(l1.etag))) {
      return new Response(null, {
        status: 304,
        statusText: "Not Modified",
        headers: {
          "ETag": l1.etag,
          "Cache-Control": CACHE_PRESETS.PUBLIC_CATALOG,
          "Vary": "Accept-Encoding",
          "X-Cache-Status": "HIT-L1-304",
        },
      });
    }

    return new Response(JSON.stringify(l1.data), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": CACHE_PRESETS.PUBLIC_CATALOG,
        "ETag": l1.etag,
        "Vary": "Accept-Encoding",
        "X-Cache-Status": "HIT-L1",
      },
    });
  }

  // 2. Check Cloudflare Edge Cache
  const edge = getEdgeCache();
  if (edge) {
    try {
      const cached = await edge.match(new Request(url));
      if (cached) {
        const cachedEtag = cached.headers.get("ETag");
        if (clientEtag && cachedEtag && (clientEtag === cachedEtag || clientEtag.includes(cachedEtag))) {
          return new Response(null, {
            status: 304,
            statusText: "Not Modified",
            headers: {
              "ETag": cachedEtag,
              "Cache-Control": CACHE_PRESETS.PUBLIC_CATALOG,
              "Vary": "Accept-Encoding",
              "X-Cache-Status": "HIT-EDGE-304",
            },
          });
        }
        const cloned = new Response(cached.body, cached);
        cloned.headers.set("X-Cache-Status", "HIT-EDGE");
        return cloned;
      }
    } catch {
      // Fall through on edge cache error
    }
  }

  return null;
}
