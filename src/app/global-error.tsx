"use client";

import { NextIntlClientProvider, type AbstractIntlMessages } from "next-intl";
import { useEffect, useState } from "react";

import { ErrorPage } from "@/components/shared/error";
import { applyDarkAppearance } from "@/config/appearance-settings";
import { getAppFontClassName } from "@/config/fonts";
import { defaultLocale, getDirection, isAppLocale } from "@/i18n/config";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

import "./globals.css";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

type Catalog = typeof import("../../messages/en.json");

type LoadedPage = {
  locale: AppLocale;
  messages: AbstractIntlMessages;
  dark: boolean;
};

/** next-themes' default storage key, as used by the locale layout's `ThemeProvider`. */
const THEME_STORAGE_KEY = "theme";

/** Only what `ErrorPage` reads (its own copy, `Logo`'s alt text and the app name for the tab title). */
function pickErrorMessages(catalog: Catalog): AbstractIntlMessages {
  return {
    Metadata: { appName: catalog.Metadata.appName },
    Common: { error: catalog.Common.error, logoAlt: catalog.Common.logoAlt },
  };
}

/**
 * Loads the current locale's catalog only when this page shows. A static import would put
 * both catalogs in every route's first load, since every route ships the global error chunk.
 */
async function loadErrorMessages(locale: AppLocale): Promise<AbstractIntlMessages> {
  const catalog = ((await import(`../../messages/${locale}.json`)) as { default: Catalog }).default;
  return pickErrorMessages(catalog);
}

function readLocale(): AppLocale {
  const segment = window.location.pathname.split("/")[1];
  return segment && isAppLocale(segment) ? segment : defaultLocale;
}

/** The theme the locale layout would have applied (its `ThemeProvider` isn't mounted here). */
function readDarkTheme(): boolean {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === "dark") return true;
  if (stored === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/**
 * Replaces the locale layout when it fails, so it brings its own document, styles, fonts,
 * translations and theme. Renders an empty page for the moment the catalog takes to load.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const [page, setPage] = useState<LoadedPage | null>(null);

  useEffect(() => {
    let cancelled = false;
    const locale = readLocale();
    const dark = readDarkTheme();

    applyDarkAppearance({ theme: dark ? "dark" : "light" });

    loadErrorMessages(locale)
      // If even the catalog can't load, next-intl falls back to the message keys.
      .catch((): AbstractIntlMessages => ({}))
      .then((messages) => {
        if (!cancelled) setPage({ locale, messages, dark });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const locale = page?.locale ?? defaultLocale;

  return (
    <html
      lang={locale}
      dir={getDirection(locale)}
      className={cn(getAppFontClassName(locale), "h-full antialiased", page?.dark && "dark")}
    >
      <body className="flex min-h-full flex-col">
        {page ? (
          <NextIntlClientProvider locale={page.locale} messages={page.messages}>
            <ErrorPage error={error} reset={reset} />
          </NextIntlClientProvider>
        ) : null}
      </body>
    </html>
  );
}
