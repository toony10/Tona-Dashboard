import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";

import { isAppLocale } from "@/i18n/config";
import { routing } from "@/i18n/routing";
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_REFRESH_MARGIN,
  REFRESH_SESSION_NEXT_PARAM,
  REFRESH_TOKEN_COOKIE,
  clearAuthCookies,
  getSameOriginUrl,
  isLogoutPath,
  isRefreshSessionPath,
  isValidAccessToken,
  refreshTokens,
  setAuthCookies,
  withForwardedHeaders,
  withoutClientProxyHeaders,
} from "@/lib/auth";

const intlMiddleware = createMiddleware(routing);

const AUTH_ROUTES = ["/login"] as const;
const PUBLIC_ROUTES = ["/login", "/forget-password", "/reset-password"] as const;

function getLocale(pathname: string) {
  const maybeLocale = pathname.split("/")[1];
  if (maybeLocale && isAppLocale(maybeLocale)) return maybeLocale;
  return routing.defaultLocale;
}

function stripLocale(pathname: string) {
  const locale = getLocale(pathname);
  const prefix = `/${locale}`;

  if (pathname === prefix) return "/";
  if (pathname.startsWith(`${prefix}/`)) return pathname.slice(prefix.length);
  return pathname;
}

function matchesRoute(pathname: string, routes: readonly string[]) {
  const path = stripLocale(pathname);
  return routes.some((route) => path === route || path.startsWith(`${route}/`));
}

function isAuthRoute(pathname: string) {
  return matchesRoute(pathname, AUTH_ROUTES);
}

function isProtectedRoute(pathname: string) {
  return !matchesRoute(pathname, PUBLIC_ROUTES);
}

function localizedPath(request: NextRequest, path: string) {
  const url = request.nextUrl.clone();
  url.pathname = `/${getLocale(request.nextUrl.pathname)}${path === "/" ? "" : path}`;
  return url;
}

function continueRequest(request: NextRequest, accessToken?: string) {
  return intlMiddleware(withForwardedHeaders(request, accessToken));
}

/** Refresh even if the access cookie looks valid (a render met a 401), then return to `?next=`. */
async function refreshSession(request: NextRequest, refreshToken: string | undefined) {
  const tokens = refreshToken ? await refreshTokens(refreshToken) : null;

  if (!tokens) {
    const response = NextResponse.redirect(localizedPath(request, "/login"));
    clearAuthCookies(response.cookies);
    return response;
  }

  const next = getSameOriginUrl(
    request.nextUrl.searchParams.get(REFRESH_SESSION_NEXT_PARAM),
    request.nextUrl.href,
  );
  const response = NextResponse.redirect(next ?? localizedPath(request, "/"));
  setAuthCookies(response.cookies, tokens.accessToken, tokens.refreshToken);
  return response;
}

export default async function proxy(request: NextRequest) {
  request = withoutClientProxyHeaders(request);

  const { pathname } = request.nextUrl;

  if (isLogoutPath(stripLocale(pathname))) {
    const response = NextResponse.redirect(localizedPath(request, "/login"));
    clearAuthCookies(response.cookies);
    return response;
  }

  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;

  if (isRefreshSessionPath(stripLocale(pathname))) {
    return refreshSession(request, refreshToken);
  }

  // Refresh a little before expiry so a render never sends a token that expires on the way.
  const isAuthenticated = isValidAccessToken(accessToken, ACCESS_TOKEN_REFRESH_MARGIN);

  if (isAuthenticated) {
    if (isAuthRoute(pathname)) {
      return NextResponse.redirect(localizedPath(request, "/"));
    }

    return continueRequest(request);
  }

  if (refreshToken) {
    const tokens = await refreshTokens(refreshToken);

    if (tokens) {
      const response = isAuthRoute(pathname)
        ? NextResponse.redirect(localizedPath(request, "/"))
        : continueRequest(request, tokens.accessToken);

      setAuthCookies(response.cookies, tokens.accessToken, tokens.refreshToken);
      return response;
    }

    const response = isProtectedRoute(pathname)
      ? NextResponse.redirect(localizedPath(request, "/login"))
      : intlMiddleware(request);

    clearAuthCookies(response.cookies);
    return response;
  }

  // TODO: uncomment when the auth system / backend is ready
  // if (isProtectedRoute(pathname)) {
  //   return NextResponse.redirect(localizedPath(request, "/login"));
  // }

  return intlMiddleware(request);
}

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
