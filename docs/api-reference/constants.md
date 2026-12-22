# API Reference: Constants

## File

- `src/config/constants.ts`

## Exports

- `SEARCH_FILTER_URL_UPDATE_DELAY_MS: number`
  - How long `SearchFilter` waits after typing stops before writing to the URL (debounced in the component).
  - Current value: `500` milliseconds.
- `FILTER_URL_UPDATE_DELAY_MS: number`
  - The throttle for other filter URL updates (select, multi-select, tabs, date, limit, through `filterUpdateOptions()`): at most one URL change per this many milliseconds. `Pagination` still uses it as a debounce.
  - Current value: `100` milliseconds.
- `DEFAULT_PAGE: number`
  - Default page number for list queries.
- `DEFAULT_LIMIT: number`
  - Default page size for list queries.

## Usage guidance

- `SearchFilter` defaults to the `search` query param (`paramKey` overrides it).
- Use `SEARCH_FILTER_URL_UPDATE_DELAY_MS` for text/search filters so typing stays responsive without flooding the server.
- Use `FILTER_URL_UPDATE_DELAY_MS` (through `filterUpdateOptions()`) for discrete filter controls that typically change once per user action.
