# Styling and Theming

## Styling system

- Tailwind CSS 4 is the primary styling layer.
- Reusable UI components follow shadcn/ui conventions.
- Theme-aware styles rely on CSS variables and utility classes.

## Palette and tokens

`src/app/globals.css` defines a blue primary, violet secondary and mint accent. Each hue has a strong fill, a soft container and the text color that reads on that container:

- `primary` / `primary-container` / `on-primary-container`
- `secondary` / `secondary-container` / `on-secondary-container`
- `success`, `warning`, `destructive` with matching `-container` / `on-*-container` tokens
- `surface-low` for table headers, dialog and card footers

Depth uses three shadows: `shadow-card` (flat cards), `shadow-overlay` (menus, dialogs, sheets) and `shadow-lift` (only the filled primary button; the auth sign-in button turns it off with `shadow-none`). The `state-layer` utility adds the hover/press tint to buttons.

Density comes from `--radius`, `--control-h` (buttons, inputs, selects), `--row-h` (table rows) and `--page-gap` (`.page-stack` and the main column).

The page background is a faint grid under soft pools of the brand hues (`--canvas-*`). The header illustration uses the `--scene-*` tokens.

Fonts: IBM Plex Sans for English and Cairo for Arabic, IBM Plex Mono for code. They are declared once in `src/config/fonts.ts`; layouts call `getAppFontClassName(locale)`. The locale layout preloads every font declared there in both locales (next/font can't pick by locale), so the declarations keep preloads small: Cairo lists only its `arabic` subset (its Latin file still loads on demand), and Mono has only the 400/500 weights with `preload: false`. Add a weight or subset only when a page needs it.

## Theme management

- `next-themes` controls light/dark mode state.
- Theme toggles are exposed in layout/auth UI.
- `ThemeProvider` wraps the app in `src/app/[locale]/layout.tsx`. On the client it gives next-themes' inline script a JSON `type`, so React 19 doesn't error when that script mounts during client navigations or Fast Refresh; the server-rendered script still runs, so there is no theme flash.
- `src/app/global-error.tsx` renders outside the layout, so it reads the stored theme itself and applies the dark preset.

## Dark appearance presets

The app extends dark mode with configurable background and card presets:

- Presets are defined in `src/config/appearance-settings.ts`: 10 common dark backgrounds, each paired with a slightly lighter card color (Night Indigo, Material, OLED black, Zinc, Charcoal, GitHub dark, Slate, Midnight, Nord, Dracula). The default is `night-indigo`, which matches the palette's dark tokens.
- A stored id that is no longer in the list falls back to the default.
- In `.dark`, surfaces built on the card (`muted`, `accent`, `surface-low`, `border`, `input`, `primary-container`, `secondary-container`) are `color-mix()`es of `--card` and the brand hue, so selected sidebar items, hovers and borders follow the active preset.
- User choices are persisted in `localStorage`.
- CSS variables `--background` and `--card` are updated dynamically.

## Hydration-safe initialization

`getAppearanceInitScript()` injects a `beforeInteractive` script in the root layout, so dark preset colors apply before hydration and reduce theme flash.
