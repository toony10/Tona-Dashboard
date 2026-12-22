export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";

/** Forwarded by proxy after a silent refresh so the current request can use the new token. */
export const ACCESS_TOKEN_HEADER = "x-access-token";

/** Forwarded by proxy: the page path + search, so a render that meets a 401 can come back to it. */
export const PAGE_URL_HEADER = "x-page-url";

/**
 * The proxy refreshes once fewer seconds than this are left on the access token, so a render
 * never sends a token that expires on its way to the API.
 */
export const ACCESS_TOKEN_REFRESH_MARGIN = 60;

/** Proxy-only path that clears auth cookies then redirects to login. */
export const LOGOUT_PATH = "/logout";

/** Proxy-only path that refreshes, saves the new cookies and redirects to `?next=`. */
export const REFRESH_SESSION_PATH = "/refresh-session";
export const REFRESH_SESSION_NEXT_PARAM = "next";

/** Used only when the JWT `exp` claim cannot be decoded. */
export const ACCESS_TOKEN_FALLBACK_MAX_AGE = 60 * 15;
export const REFRESH_TOKEN_FALLBACK_MAX_AGE = 60 * 60 * 24 * 7;

export function isLogoutPath(pathname: string) {
  return pathname === LOGOUT_PATH || pathname.startsWith(`${LOGOUT_PATH}/`);
}

export function isRefreshSessionPath(pathname: string) {
  return pathname === REFRESH_SESSION_PATH;
}
