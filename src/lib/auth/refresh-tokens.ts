import { getApiBaseUrl, getRefreshPath } from "@/lib/api/config";
import type { ApiResponse, AuthTokens } from "@/lib/api/types";

/**
 * How long a successful refresh is handed to later callers holding the same refresh token.
 * Covers requests the browser sent before it stored the new cookies.
 */
const SHARE_WINDOW_MS = 30_000;

type SharedRefresh = {
  promise: Promise<AuthTokens | null>;
  expiresAt: number;
};

/**
 * Kept on `globalThis` so the proxy and the app's route handlers, which Next bundles
 * separately, share one map when they run in the same process.
 */
const SHARED_REFRESHES_KEY = Symbol.for("tona-dashboard/shared-refreshes");

function getSharedRefreshes(): Map<string, SharedRefresh> {
  const scope = globalThis as typeof globalThis & {
    [SHARED_REFRESHES_KEY]?: Map<string, SharedRefresh>;
  };
  scope[SHARED_REFRESHES_KEY] ??= new Map();
  return scope[SHARED_REFRESHES_KEY];
}

/** Map key for a refresh token, so the raw token is never kept in memory. */
async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function requestRefresh(refreshToken: string): Promise<AuthTokens | null> {
  const response = await fetch(`${getApiBaseUrl()}/${getRefreshPath()}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${refreshToken}`,
    },
    cache: "no-store",
  });

  if (!response.ok) return null;

  const body = (await response.json().catch(() => null)) as ApiResponse<AuthTokens> | null;
  const accessToken = body?.data?.accessToken;
  const newRefreshToken = body?.data?.refreshToken;

  if (!accessToken || !newRefreshToken) return null;

  return { accessToken, refreshToken: newRefreshToken };
}

/**
 * Calls `auth/token/refresh` with no body. The refresh token is sent only as
 * `Authorization: Bearer {refreshToken}`. Does not read or write cookies —
 * the caller persists the returned tokens.
 *
 * A backend that rotates refresh tokens accepts each one once, so callers with the same
 * token share one call: concurrent callers wait for it, and later callers get its tokens for
 * `SHARE_WINDOW_MS`. A failed refresh is not kept, so the next caller tries again.
 *
 * Uses plain `fetch`, never `apiClient`, so it cannot recurse.
 */
export async function refreshTokens(refreshToken: string): Promise<AuthTokens | null> {
  const key = await hashToken(refreshToken);
  const refreshes = getSharedRefreshes();
  const now = Date.now();

  for (const [entryKey, entry] of refreshes) {
    if (entry.expiresAt <= now) refreshes.delete(entryKey);
  }

  const shared = refreshes.get(key);
  if (shared) return shared.promise;

  const promise = requestRefresh(refreshToken);
  refreshes.set(key, { promise, expiresAt: now + SHARE_WINDOW_MS });

  const forget = () => {
    if (refreshes.get(key)?.promise === promise) refreshes.delete(key);
  };
  promise.then((tokens) => {
    if (!tokens) forget();
  }, forget);

  return promise;
}
