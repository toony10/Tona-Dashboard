import "server-only";

import { cookies } from "next/headers";

import { getAuthCookieOptions } from "./auth-cookie-options";
import { REFRESH_TOKEN_COOKIE, REFRESH_TOKEN_FALLBACK_MAX_AGE } from "./constants";
import { refreshTokens } from "./refresh-tokens";
import { setAuthCookies } from "./set-auth-cookies";

type CookieStore = Awaited<ReturnType<typeof cookies>>;

/**
 * Server Actions and Route Handlers can write cookies; a page render cannot (`set` throws).
 * Probes by re-setting the refresh cookie to its current value, which changes nothing where
 * the write is allowed.
 */
function canWriteCookies(cookieStore: CookieStore, refreshToken: string): boolean {
  try {
    cookieStore.set(
      REFRESH_TOKEN_COOKIE,
      refreshToken,
      getAuthCookieOptions(refreshToken, REFRESH_TOKEN_FALLBACK_MAX_AGE),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Where this request can renew the session: `"here"` (Server Action, Route Handler),
 * `"proxy"` (page render, which must go through `/refresh-session`), or `"none"` when there
 * is no refresh cookie.
 */
export async function getSessionRefreshSite(): Promise<"here" | "proxy" | "none"> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
  if (!refreshToken) return "none";

  return canWriteCookies(cookieStore, refreshToken) ? "here" : "proxy";
}

/**
 * Force-refresh using the refresh cookie, ignoring whether the access cookie
 * still looks unexpired. Used after a backend 401 (revocation, clock skew).
 *
 * Returns the new access token, or `null` if refresh is impossible. Returns `null`
 * without calling the backend where cookies cannot be written (a page render):
 * refreshing there would spend the refresh token and lose its replacement.
 */
export async function refreshAndPersist(): Promise<string | null> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
  if (!refreshToken || !canWriteCookies(cookieStore, refreshToken)) return null;

  const tokens = await refreshTokens(refreshToken);
  if (!tokens) return null;

  setAuthCookies(cookieStore, tokens.accessToken, tokens.refreshToken);
  return tokens.accessToken;
}
