/** Decode a numeric claim from the JWT payload (no signature check). */
function readJwtNumericClaim(token: string | undefined, claim: "exp" | "iat") {
  if (!token) return undefined;

  const segments = token.split(".");
  if (segments.length < 2) return undefined;

  try {
    const normalized = segments[1]!.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );
    const payload = JSON.parse(Buffer.from(padded, "base64").toString("utf-8")) as Record<
      string,
      unknown
    >;
    const value = payload[claim];

    return typeof value === "number" ? value : undefined;
  } catch {
    return undefined;
  }
}

export function getJwtMaxAgeSeconds(token: string | undefined) {
  const exp = readJwtNumericClaim(token, "exp");
  if (exp === undefined) return undefined;

  const secondsUntilExpiry = Math.floor(exp - Date.now() / 1000);
  if (secondsUntilExpiry <= 0) return undefined;

  return secondsUntilExpiry;
}

/** Seconds since the JWT `iat`, or `undefined` when the claim is missing. */
export function getJwtAgeSeconds(token: string | undefined) {
  const iat = readJwtNumericClaim(token, "iat");
  if (iat === undefined) return undefined;

  return Math.floor(Date.now() / 1000 - iat);
}
