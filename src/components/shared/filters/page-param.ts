import { useCallback, type TransitionStartFunction } from "react"
import { parseAsInteger, throttle, useQueryState, type Options } from "nuqs"

import { FILTER_URL_UPDATE_DELAY_MS } from "@/config/constants"

/** The URL param `Pagination` reads by default. */
export const PAGE_PARAM = "page"

/**
 * Options for a filter's URL update. Throttled, not debounced: nuqs writes every throttled
 * update made in the same tick as one URL change, so a filter value and its page reset land
 * together and the page renders on the server once. Debounced keys each get their own timer
 * and usually land as two updates.
 */
export function filterUpdateOptions(startTransition?: TransitionStartFunction): Options {
  return { limitUrlUpdates: throttle(FILTER_URL_UPDATE_DELAY_MS), startTransition }
}

/**
 * Drops `?page=` so a changed filter starts again from page 1. Call it in the same handler
 * as the filter update, with the same `filterUpdateOptions()`, so both land in one URL update.
 * Use the `paramKey` the page's `Pagination` uses.
 */
export function useResetPage(paramKey: string = PAGE_PARAM) {
  const [, setPage] = useQueryState(paramKey, parseAsInteger)

  return useCallback((options: Options) => setPage(null, options), [setPage])
}
