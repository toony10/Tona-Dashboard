import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getRequestLocale } from "@/lib/api/get-request-locale";

import { PAGE_URL_HEADER, REFRESH_SESSION_NEXT_PARAM, REFRESH_SESSION_PATH } from "./constants";
import { getJwtAgeSeconds } from "./get-jwt-max-age";

/** A token this young was just refreshed; renewing it again would loop. */
const RECENTLY_ISSUED_SECONDS = 60;

/**
 * Renew the session from a page render after the API rejected `rejectedToken`.
 *
 * A render cannot write cookies, so it redirects to `/{locale}/refresh-session`, where the
 * proxy refreshes, saves both cookies on its redirect and returns to the page from
 * `x-page-url`.
 *
 * Returns without redirecting when that cannot help: the proxy did not forward the page URL,
 * or the rejected token was issued moments ago (it came from a refresh), so the caller
 * ends the session instead.
 */
export async function refreshThroughProxy(rejectedToken: string): Promise<void> {
  const pageUrl = (await headers()).get(PAGE_URL_HEADER);
  const age = getJwtAgeSeconds(rejectedToken);

  if (!pageUrl || age === undefined || age < RECENTLY_ISSUED_SECONDS) return;

  const locale = await getRequestLocale();
  redirect(
    `/${locale}${REFRESH_SESSION_PATH}?${REFRESH_SESSION_NEXT_PARAM}=${encodeURIComponent(pageUrl)}`,
  );
}
