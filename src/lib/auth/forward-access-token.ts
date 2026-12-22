import { NextRequest } from "next/server";

import { ACCESS_TOKEN_HEADER, PAGE_URL_HEADER } from "./constants";

const PROXY_HEADERS = [ACCESS_TOKEN_HEADER, PAGE_URL_HEADER] as const;

/**
 * Drop client-supplied `x-access-token` / `x-page-url` so the render only trusts
 * values the proxy set.
 *
 * Clones the request only when one is present, so Server Action bodies are not
 * rewritten on the common path.
 */
export function withoutClientProxyHeaders(request: NextRequest): NextRequest {
  if (!PROXY_HEADERS.some((name) => request.headers.has(name))) {
    return request;
  }

  const headers = new Headers(request.headers);
  for (const name of PROXY_HEADERS) headers.delete(name);
  return new NextRequest(request, { headers });
}

/**
 * Headers the proxy forwards to the render: the page URL (path + search, without
 * Next's `_rsc` cache key) so a render that meets a 401 can return to it, and,
 * after a silent refresh, the new access token (Set-Cookie is next-request only).
 */
export function withForwardedHeaders(request: NextRequest, accessToken?: string): NextRequest {
  const headers = new Headers(request.headers);
  const pageUrl = request.nextUrl.clone();
  pageUrl.searchParams.delete("_rsc");
  headers.set(PAGE_URL_HEADER, `${pageUrl.pathname}${pageUrl.search}`);
  headers.delete(ACCESS_TOKEN_HEADER);
  if (accessToken) headers.set(ACCESS_TOKEN_HEADER, accessToken);
  return new NextRequest(request, { headers });
}
