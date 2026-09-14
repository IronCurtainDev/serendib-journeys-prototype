"use client";

import { useEffect, useState, useCallback, useRef } from "react";

/**
 * Structure of a cached response in the client store
 */
interface CacheEntry<T> {
  data: T;
  etag?: string;
  timestamp: number;
}

// In-memory cache across component mounts during the application session
const memoryCache = new Map<string, CacheEntry<any>>();

// In-flight request deduplication map
const inFlightRequests = new Map<string, Promise<any>>();

// Active subscribers for real-time cross-component updates
const subscribers = new Map<string, Set<(data: any) => void>>();

const SESSION_STORAGE_PREFIX = "sj_cache_v1:";
const BROADCAST_CHANNEL_NAME = "sj_cache_channel";
const LOCAL_STORAGE_SYNC_KEY = "sj_cache_invalidation_sync";

// Cross-tab broadcast channel for immediate multi-tab synchronization
let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
  try {
    broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    broadcastChannel.onmessage = (event) => {
      if (event?.data?.type === "invalidate") {
        purgeClientCache(event.data.pattern, false);
      }
    };
  } catch {
    // BroadcastChannel unsupported or restricted in environment
  }
}

// Fallback multi-tab invalidation listener via storage event
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === LOCAL_STORAGE_SYNC_KEY && event.newValue) {
      try {
        const payload = JSON.parse(event.newValue);
        purgeClientCache(payload.pattern, false);
      } catch {
        // ignore malformed payloads
      }
    }
  });
}

function getSessionItem<T>(key: string): CacheEntry<T> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setSessionItem<T>(key: string, entry: CacheEntry<T>): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Storage full or quota exceeded
  }
}

/**
 * Manually update or seed the client cache for a given URL/key
 */
export function mutateClientCache<T>(key: string, dataOrUpdater: T | ((prev: T | undefined) => T)): void {
  const current = memoryCache.get(key) || getSessionItem<T>(key);
  const nextData =
    typeof dataOrUpdater === "function"
      ? (dataOrUpdater as (prev: T | undefined) => T)(current?.data)
      : dataOrUpdater;

  const entry: CacheEntry<T> = {
    data: nextData,
    etag: current?.etag,
    timestamp: Date.now(),
  };

  memoryCache.set(key, entry);
  setSessionItem(key, entry);

  // Notify all subscribed components
  const subs = subscribers.get(key);
  if (subs) {
    subs.forEach((cb) => cb(nextData));
  }
}

/**
 * Internal cache purging logic: sweeps memory cache, sessionStorage, and notifies subscribers.
 */
function purgeClientCache(pattern?: string | RegExp, shouldBroadcast = true): void {
  const matches = (key: string) => {
    if (!pattern) return true;
    if (typeof pattern === "string") {
      return key === pattern || key.startsWith(pattern) || key.includes(pattern);
    }
    return pattern.test(key);
  };

  // 1. Sweep memory cache
  for (const key of Array.from(memoryCache.keys())) {
    if (matches(key)) {
      memoryCache.delete(key);
    }
  }

  // 2. Sweep window.sessionStorage directly (catches keys from other routes)
  if (typeof window !== "undefined") {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const fullKey = window.sessionStorage.key(i);
        if (fullKey && fullKey.startsWith(SESSION_STORAGE_PREFIX)) {
          const relativeKey = fullKey.slice(SESSION_STORAGE_PREFIX.length);
          if (matches(relativeKey)) {
            keysToRemove.push(fullKey);
          }
        }
      }
      for (const k of keysToRemove) {
        window.sessionStorage.removeItem(k);
      }
    } catch {
      // ignore storage access errors
    }
  }

  // 3. Trigger immediate fresh background revalidation for active subscribers
  subscribers.forEach((subs, subKey) => {
    if (matches(subKey)) {
      fetchClientData(subKey, true)
        .then((fresh) => {
          subs.forEach((cb) => cb(fresh));
        })
        .catch(() => {});
    }
  });

  // 4. Synchronize across tabs if requested
  if (shouldBroadcast) {
    const patternStr = typeof pattern === "string" ? pattern : pattern?.source;

    if (broadcastChannel) {
      try {
        broadcastChannel.postMessage({ type: "invalidate", pattern: patternStr });
      } catch {
        // ignore broadcast error
      }
    }

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          LOCAL_STORAGE_SYNC_KEY,
          JSON.stringify({ pattern: patternStr, timestamp: Date.now() })
        );
      } catch {
        // ignore storage error
      }
    }
  }
}

/**
 * Invalidate client-side cache by exact key, prefix, or regex.
 * Sweeps memory, sessionStorage, triggers immediate revalidation for subscribers,
 * and broadcasts across open tabs.
 */
export function invalidateClientCache(pattern?: string | RegExp): void {
  purgeClientCache(pattern, true);
}

/**
 * Internal deduplicated fetcher with ETag conditional header support
 */
async function fetchClientData<T>(url: string, bypassEtag = false): Promise<T> {
  // If request with same URL is already in flight, reuse its promise
  if (inFlightRequests.has(url)) {
    return inFlightRequests.get(url)!;
  }

  const cached = memoryCache.get(url) || getSessionItem<T>(url);
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (!bypassEtag && cached?.etag) {
    headers["If-None-Match"] = cached.etag;
  } else if (bypassEtag) {
    headers["Cache-Control"] = "no-cache";
  }

  const promise = (async () => {
    try {
      const res = await fetch(url, { headers });

      // HTTP 304 Not Modified: Cached data is still 100% fresh!
      if (res.status === 304 && cached) {
        cached.timestamp = Date.now();
        memoryCache.set(url, cached);
        setSessionItem(url, cached);
        return cached.data;
      }

      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }

      const etag = res.headers.get("ETag") || undefined;
      const data = await res.json();

      const newEntry: CacheEntry<T> = {
        data,
        etag,
        timestamp: Date.now(),
      };

      memoryCache.set(url, newEntry);
      setSessionItem(url, newEntry);

      return data;
    } finally {
      inFlightRequests.delete(url);
    }
  })();

  inFlightRequests.set(url, promise);
  return promise;
}

export interface UseCachedDataOptions<T> {
  /**
   * Fallback initial data if no cache exists yet
   */
  fallbackData?: T;

  /**
   * Milliseconds after which cached data is considered stale and revalidated in background.
   * Default: 30,000 ms (30 seconds). Set to 0 to always revalidate on mount.
   */
  staleTime?: number;

  /**
   * Whether to automatically fetch on mount. Default: true
   */
  enabled?: boolean;

  /**
   * Automatically revalidate when window gains focus or tab becomes visible. Default: true
   */
  revalidateOnFocus?: boolean;
}

export interface UseCachedDataResult<T> {
  data: T | undefined;
  isLoading: boolean;
  isValidating: boolean;
  error: Error | null;
  mutate: (dataOrUpdater: T | ((prev: T | undefined) => T)) => void;
  revalidate: (bypassEtag?: boolean) => Promise<T | undefined>;
}

/**
 * Modern Stale-While-Revalidate (SWR) hook with instant navigation caching,
 * cross-tab invalidation, and focus revalidation.
 *
 * If data is already in memory or session storage, it renders immediately with zero layout shift
 * or skeleton flashes, while quietly validating in the background if stale or mutated.
 */
export function useCachedData<T>(
  url: string | null | undefined,
  options: UseCachedDataOptions<T> = {}
): UseCachedDataResult<T> {
  const { fallbackData, staleTime = 30_000, enabled = true, revalidateOnFocus = true } = options;

  // 1. Check existing cache synchronously during initial state creation
  const getCached = (): CacheEntry<T> | null => {
    if (!url) return null;
    return memoryCache.get(url) || getSessionItem<T>(url);
  };

  const initialEntry = getCached();

  const [data, setData] = useState<T | undefined>(() => {
    return initialEntry ? initialEntry.data : fallbackData;
  });

  const [isLoading, setIsLoading] = useState<boolean>(() => {
    if (!enabled || !url) return false;
    return !initialEntry && fallbackData === undefined;
  });

  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Subscribe to external cache mutations (from admin actions or another tab)
  useEffect(() => {
    if (!url) return;

    if (!subscribers.has(url)) {
      subscribers.set(url, new Set());
    }
    const set = subscribers.get(url)!;
    const subscriber = (newData: T) => {
      if (mountedRef.current) {
        setData(newData);
        setIsLoading(false);
      }
    };
    set.add(subscriber);

    return () => {
      set.delete(subscriber);
      if (set.size === 0) {
        subscribers.delete(url);
      }
    };
  }, [url]);

  const revalidate = useCallback(
    async (bypassEtag = false): Promise<T | undefined> => {
      if (!url || !enabled) return undefined;

      setIsValidating(true);
      try {
        const freshData = await fetchClientData<T>(url, bypassEtag);
        if (mountedRef.current) {
          setData(freshData);
          setError(null);
          setIsLoading(false);
        }
        return freshData;
      } catch (err) {
        if (mountedRef.current) {
          setError(err instanceof Error ? err : new Error(String(err)));
          setIsLoading(false);
        }
        return undefined;
      } finally {
        if (mountedRef.current) {
          setIsValidating(false);
        }
      }
    },
    [url, enabled]
  );

  // Main fetch / mount revalidation effect
  useEffect(() => {
    if (!url || !enabled) return;

    const cached = getCached();
    const isStale = !cached || Date.now() - cached.timestamp > staleTime;

    if (cached) {
      setData(cached.data);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    // Revalidate if no cache or cache is stale
    if (isStale) {
      revalidate();
    }
  }, [url, enabled, staleTime, revalidate]);

  // Window focus and visibility revalidation
  useEffect(() => {
    if (!url || !enabled || !revalidateOnFocus || typeof window === "undefined") return;

    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        const cached = getCached();
        const isStale = !cached || Date.now() - cached.timestamp > Math.min(staleTime, 10_000);
        if (isStale) {
          revalidate();
        }
      }
    };

    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [url, enabled, revalidateOnFocus, staleTime, revalidate]);

  const mutate = useCallback(
    (dataOrUpdater: T | ((prev: T | undefined) => T)) => {
      if (!url) return;
      mutateClientCache(url, dataOrUpdater);
    },
    [url]
  );

  return {
    data,
    isLoading,
    isValidating,
    error,
    mutate,
    revalidate,
  };
}
