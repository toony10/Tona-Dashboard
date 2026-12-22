/**
 * Resolve a `?next=` path against `base`, or `null` unless it stays on the same origin.
 *
 * Checks the resolved origin rather than the raw string: the URL parser drops tabs and
 * newlines, so a value like `/\t/evil.com` becomes `//evil.com`.
 */
export function getSameOriginUrl(path: string | null | undefined, base: string | URL): URL | null {
  if (!path?.startsWith("/")) return null;

  try {
    const baseUrl = new URL(base);
    const url = new URL(path, baseUrl);
    return url.origin === baseUrl.origin ? url : null;
  } catch {
    return null;
  }
}
