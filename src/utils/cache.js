// Simple in-memory cache for API responses
class DataCache {
  constructor() {
    this.cache = new Map();
    this.defaultTTL = 5 * 60 * 1000; // 5 minutes
  }

  set(key, value, ttl = this.defaultTTL) {
    this.cache.set(key, {
      value,
      expires: Date.now() + ttl
    });
  }

  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() > item.expires) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  clear() {
    this.cache.clear();
  }

  // Get cache size
  get size() {
    return this.cache.size;
  }
}

export const dataCache = new DataCache();

// Cached fetch wrapper
export async function cachedFetch(url, options = {}, ttl = 5 * 60 * 1000) {
  const cacheKey = `${options.method || 'GET'}:${url}`;

  // Check cache for GET requests
  if (!options.method || options.method === 'GET') {
    const cached = dataCache.get(cacheKey);
    if (cached) {
      return cached;
    }
  }

  // Make the request
  const response = await fetch(url, options);
  const data = await response.json();

  // Cache successful GET requests
  if (response.ok && (!options.method || options.method === 'GET')) {
    dataCache.set(cacheKey, data, ttl);
  }

  return data;
}
