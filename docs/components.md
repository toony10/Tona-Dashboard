# Components

## Component layers

- `src/components/ui`: foundational, reusable UI primitives (including breadcrumb, label, input-otp).
- `src/components/layout`: app shell pieces. The sidebar holds a full-width logo (it shrinks to the mark when collapsed), `GlobalSearch` (⌘K), `NavMain` with a sliding active pill (`SidebarMenuIndicator`) and `NavUser` (shows `SidebarUserMenu_SK` until the stored user is read; its Log out item opens `Logout_DL`). The header is a tinted `HeaderBand` (sidebar trigger, greeting, date, `HeaderScene` illustration) followed by locale, theme and notification buttons.
- `src/components/shared`: feature-specific reusable components.
- `src/components/forms/auth`: login form (`Login_FR`).
- `src/components/dialogs/auth`: logout confirm dialog (`Logout_DL`, wraps `ConfirmDialog`, calls `logoutAction`, clears the stored user, then goes to `/login`).
- `src/components/providers`: app-level context providers (`ThemeProvider`, `QueryNavigationProvider`, `TopLoader`, appearance).

## Key shared modules

- Auth: `AuthShell` (split card: form on one side, `AuthIllustration` panel on the other) in `shared/auth`. Kept flat on purpose: `rounded-xl`, one `border` and `shadow-card`, no glow, blur or decorative shapes in the panel, and the sign-in button without the lift shadow or an arrow.
- Charts: `MetricCard` (tonal icon tile via `tone`: `primary` | `violet` | `mint` | `amber`; KPI demo wraps it) and Recharts-based visualizations.
- Filters: URL-synced controls (search default param is `search`, select, date, tabs, reset).
- Forms: rich text, image/file uploaders, date inputs.
- Table: reusable data table with optional per-row selection, plus a product table example.
- Text: `MainH` / `SectionH`, `BilingualName`, `HtmlContent` (cleans `RichTextEditor` HTML with DOMPurify before rendering, keeping only the tags, attributes and inline styles the editor writes; renders with `dir="auto"` so the text picks its own direction). Never render editor HTML with `dangerouslySetInnerHTML` directly.
- Status: `StatusIndicator` + `statusTone()` (pill chip on the tone's container color).
- Navigation: `AppLink`, `BreadCrumb`.
- Sidebar motion: `sidebar-label` (fade out on collapse, fade in once expanded) and `sidebar-reveal` utilities in `globals.css` keep text from being cut by the animating edge.
- Brand: `Logo` (mark + wordmark; the wordmark uses the text color, so one logo serves light and dark), `LogoMin` (mark only, for tight spots), built from `LogoMark` / `LogoWordmark`. Static copies live in `public/assets/images/logo/` and the favicon set in `src/app/` (`favicon.ico`, `icon.svg`, `apple-icon.png`).
- Feedback: `ErrorPage` / `ErrorBar` / `ErrorHandler`, `ForbiddenPage` / `ForbiddenBar`, `NotFoundPage`.
- Skeletons: `ListPage_SK`, `DetailsPage_SK`, `HubPage_SK`, `SelectFilter_SK`, `SidebarUserMenu_SK`.
- Actions: `actionButtonVariant` (`primary` | `secondary` | `destroy`).

## Best practices

- Keep domain logic in `shared` components and pages thin.
- Prefer extending existing `ui` components before adding new primitives.
- Reuse heading, breadcrumb, skeleton, and card patterns for visual consistency.
- Entity CRUD uses `src/lib/forms` (`FormDialog` / `ConfirmDialog` / `useCrudForm`), not a second dialog API.
