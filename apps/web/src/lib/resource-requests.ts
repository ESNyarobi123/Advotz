const CATALOG_TTL_MS = 20_000;
const MAX_CATALOG_ENTRIES = 32;
const catalogPaths = new Set(["/reseller/site-options", "/reseller/packages"]);

const pending = new Map<string, Promise<unknown>>();
const catalog = new Map<string, { data: unknown; expiresAt: number }>();

export function clearResourceRequests() {
  catalog.clear();
  pending.clear();
}

export function readCachedResource<T>(path: string | null): T | undefined {
  if (!path) return undefined;
  const cached = catalog.get(path);
  if (cached && cached.expiresAt > Date.now()) return cached.data as T;
  return undefined;
}

export function requestResource<T>(path: string, fetchData: () => Promise<T>, force = false): Promise<T> {
  const current = pending.get(path);
  if (current) return current as Promise<T>;

  if (!force) {
    const cached = readCachedResource<T>(path);
    if (cached !== undefined) return Promise.resolve(cached);
  }

  const cacheable = catalogPaths.has(path.split("?", 1)[0] ?? "");
  if (force) catalog.delete(path);

  const promise = fetchData().then((data) => {
    // A mutation, sign-out, or newer request can retire an in-flight response.
    if (cacheable && pending.get(path) === promise) {
      if (catalog.size >= MAX_CATALOG_ENTRIES) {
        const oldest = catalog.keys().next().value;
        if (oldest !== undefined) catalog.delete(oldest);
      }
      catalog.set(path, { data, expiresAt: Date.now() + CATALOG_TTL_MS });
    }
    return data;
  }).finally(() => {
    if (pending.get(path) === promise) pending.delete(path);
  });

  pending.set(path, promise);
  return promise;
}
