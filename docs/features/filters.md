# Filters Feature

## Purpose

The filters module demonstrates composable controls that synchronize state with URL query parameters, making views shareable and navigable.

## Routes

- `/filters`
- `/filters/pagination`
- `/filters/select`
- `/filters/multiple-select`
- `/filters/tabs`
- `/filters/date`
- `/filters/search`
- `/filters/limit`
- `/filters/reset`

## Included capabilities

- Search query synchronization.
- Single and multi-select filtering.
- Tab-based segmentation.
- Date-based filtering.
- Page-size limiting and pagination controls.
- One-click reset for selected params.
- Back to page 1 whenever a filter changes or is reset.
- Automatic table loading feedback during server-side filter updates.

## Primary building blocks

- `SearchFilter`
- `SelectFilter`
- `MultipleSelectFilter`
- `TabsFilter`
- `DateFilter`
- `LimitFilter`
- `Pagination`
- `ResetFilters`

## Technical notes

Filter updates are URL-driven to support refresh-safe state and deep-linking behavior. Search writes to the URL once typing pauses for `500ms` (`SEARCH_FILTER_URL_UPDATE_DELAY_MS`) and defaults to the `search` query param (`paramKey` overrides it). Other filters write right away, throttled to at most one URL change per `100ms` (`FILTER_URL_UPDATE_DELAY_MS`, through `filterUpdateOptions()`).

Changing any filter (search, select, multi-select, tabs, date, limit) or pressing Reset also clears the `page` param, so the list starts again from page 1 instead of asking for a page that may no longer exist. The value and the page reset land in one URL update, so the page renders on the server once (Reset clears everything in one update too). This works because nuqs batches throttled updates made in the same tick; debounced keys each get their own timer and usually land as two updates, so don't add a nuqs `debounce` to a filter setter. `SearchFilter` waits in the component instead, then sends both together. If a page's `Pagination` uses another `paramKey`, pass the same name to the filters and `ResetFilters` as `pageKey`. The helper behind it is `useResetPage()` in `src/components/shared/filters/page-param.ts`. `Pagination` marks a disabled Previous/Next with `aria-disabled` and takes it out of the tab order.

Dashboard filters pass a shared React transition to `nuqs`. While a
non-shallow query update is waiting for its Server Component response,
filterable tables display skeleton rows and pagination is temporarily disabled.
See `guides/state-and-url-filters.md` for the lifecycle and extension pattern.
