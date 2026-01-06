import { CacheEntry } from './types';
import { CACHE_DURATION_MS } from './constants';

// In-memory cache with wallet address as key
const cache = new Map<string, CacheEntry<unknown>>();

/**
 * Server-side cache implementation with 1-minute expiration
 * Keyed by wallet public address for proper isolation
 */
export function getCachedData<T>(key: string): T | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;

  if (!entry) {
    return null;
  }

  const now = Date.now();

  if (now > entry.expiresAt) {
    cache.delete(key);
    return null;
  }

  return entry.data;
}

export function setCachedData<T>(key: string, data: T): void {
  const now = Date.now();

  const entry: CacheEntry<T> = {
    data,
    timestamp: now,
    expiresAt: now + CACHE_DURATION_MS,
  };

  cache.set(key, entry as CacheEntry<unknown>);
}

export function invalidateCache(key: string): void {
  cache.delete(key);
}

export function invalidateCacheByPrefix(prefix: string): void {
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
    }
  }
}

export function clearAllCache(): void {
  cache.clear();
}

/**
 * Generate cache key with wallet address prefix
 */
export function generateCacheKey(walletAddress: string, dataType: string, ...params: string[]): string {
  const sanitizedAddress = walletAddress.toLowerCase();
  const paramsString = params.length > 0 ? `:${params.join(':')}` : '';
  return `${sanitizedAddress}:${dataType}${paramsString}`;
}
