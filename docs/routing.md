# Routing

## Route groups

- `src/app/[locale]/(auth)`: authentication routes.
- `src/app/[locale]/(main)`: dashboard and feature routes.

Locales are `en` and `ar` (`localePrefix: "always"`). `src/proxy.ts` composes next-intl with session refresh: it strips client `x-access-token` / `x-page-url`, clears cookies on `/{locale}/logout`, renews the session on `/{locale}/refresh-session`, and redirects authenticated users away from `/{locale}/login`. See `docs/api-reference/api-client.md`.

## Core routes

- `/{locale}` dashboard overview
- `/{locale}/login` sign-in page
- `/{locale}/logout` session-end (proxy clears cookies, redirects to `/{locale}/login`; no page)
- `/{locale}/refresh-session?next=` session renew after a 401 during a page render (proxy refreshes, saves cookies, returns to `next`; no page)
- `/{locale}/forms` forms module index
- `/{locale}/filters` filters module index
- `/{locale}/charts` charts module index
- `/{locale}/table` table demo
- `/{locale}/settings` settings module index
- `src/app/[locale]/error.tsx` unexpected render errors (`ErrorPage`)
- `src/app/global-error.tsx` errors in the locale layout itself. It replaces the layout, so it renders its own `<html>`, fonts (`src/config/fonts.ts`), `globals.css`, theme (read from next-themes' storage) and `ErrorPage`. It loads only the current locale's catalog with a dynamic import, so no route ships the catalogs for it.
- `src/app/[locale]/not-found.tsx` unknown routes (`NotFoundPage`), also shown for any unmatched path under a locale (`/en/typo`) through the catch-all `src/app/[locale]/[...rest]/page.tsx`, which just calls `notFound()`. Without it, Next shows its own unstyled 404, because the root layout sits under `[locale]`.

Feature sub-routes below are relative to `/{locale}`.

## Feature sub-routes

### Forms

- `/forms/rich-text`
- `/forms/image-uploader`
- `/forms/file-uploader`
- `/forms/date-input`

### Filters

- `/filters/pagination`
- `/filters/select`
- `/filters/multiple-select`
- `/filters/tabs`
- `/filters/date`
- `/filters/search`
- `/filters/limit`
- `/filters/reset`

### Charts

- `/charts/analytics`

### Settings

- `/settings/dark-theme`

## Navigation source

Sidebar navigation is defined in `src/config/navigation.ts` and should stay aligned with this route map.
