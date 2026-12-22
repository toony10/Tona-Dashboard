export { apiClient } from "./client";
export { getApiBaseUrl, getRefreshPath } from "./config";
export { getRequestLocale, type ApiLocale } from "./get-request-locale";
export { clearAuthCookiesFromStore } from "@/lib/auth/clear-auth-cookies-from-store";
export { getAuthToken } from "@/lib/auth/get-auth-token";
export {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_FALLBACK_MAX_AGE,
  ACCESS_TOKEN_HEADER,
  ACCESS_TOKEN_REFRESH_MARGIN,
  LOGOUT_PATH,
  PAGE_URL_HEADER,
  REFRESH_SESSION_NEXT_PARAM,
  REFRESH_SESSION_PATH,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_FALLBACK_MAX_AGE,
  clearAuthCookies,
  getAuthCookieOptions,
  getJwtAgeSeconds,
  getJwtMaxAgeSeconds,
  getSameOriginUrl,
  isLogoutPath,
  isRefreshSessionPath,
  isValidAccessToken,
  refreshTokens,
  setAuthCookies,
  withForwardedHeaders,
  withoutClientProxyHeaders,
} from "@/lib/auth";
export type { ApiResponse, AuthTokens, HttpMethod, RequestOptions } from "./types";
