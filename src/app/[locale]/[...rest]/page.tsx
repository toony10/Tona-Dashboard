import { notFound } from "next/navigation";

/**
 * Unknown paths under a locale (`/en/typo`) match no route, so Next would show its own
 * 404. Throwing `notFound()` here renders `[locale]/not-found.tsx` inside the locale layout.
 */
export default function CatchAllPage() {
  notFound();
}
