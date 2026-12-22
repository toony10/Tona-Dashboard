"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"

// Non-executable on the client so React 19 does not treat it as a live script.
const clientScriptProps = { type: "application/json" } as const

export function ThemeProvider({
    children,
    scriptProps,
    ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
    // next-themes injects an inline <script> so the theme is set before paint.
    // React 19 errors when that script mounts on the client (Fast Refresh, client
    // navigations). A non-JS type skips the check. The server render stays a real
    // script so the browser still runs it and there is no theme flash.
    const resolvedScriptProps =
        typeof window === "undefined"
            ? scriptProps
            : scriptProps
                ? { ...scriptProps, ...clientScriptProps }
                : clientScriptProps

    return (
        <NextThemesProvider { ...props } scriptProps={ resolvedScriptProps }>
            { children }
        </NextThemesProvider>
    )
}
