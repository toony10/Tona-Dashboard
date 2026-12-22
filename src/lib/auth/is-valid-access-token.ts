import { getJwtMaxAgeSeconds } from "./get-jwt-max-age";

/**
 * True while the JWT has more than `minSecondsLeft` seconds before `exp`.
 *
 * The proxy passes `ACCESS_TOKEN_REFRESH_MARGIN` to decide when to refresh; everything else
 * uses the default and keeps sending the token until it actually expires.
 */
export function isValidAccessToken(token: string | undefined, minSecondsLeft = 0) {
  if (!token) return false;

  const maxAge = getJwtMaxAgeSeconds(token);
  return !!maxAge && maxAge > minSecondsLeft;
}
