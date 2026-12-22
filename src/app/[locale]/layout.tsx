import type { Metadata } from "next";
import Script from "next/script";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { NuqsAdapter } from "nuqs/adapters/next/app";

import { AppearanceProvider } from "@/components/providers/appearance-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { TopLoader } from "@/components/providers/top-loader";
import { Toaster } from "@/components/ui/sonner";
import { getAppearanceInitScript } from "@/config/appearance-settings";
import { getAppFontClassName } from "@/config/fonts";
import { getDirection, isAppLocale } from "@/i18n/config";
import { routing } from "@/i18n/routing";

import "../globals.css";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const appName = t("appName");

  return {
    title: {
      default: appName,
      template: `${appName} - %s`,
    },
    description: t("description"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale) || !isAppLocale(locale)) {
    notFound();
  }

  const messages = await getMessages();
  const direction = getDirection(locale);

  return (
    <html
      lang={locale}
      dir={direction}
      suppressHydrationWarning
      className={`${getAppFontClassName(locale)} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Script
          id="appearance-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: getAppearanceInitScript() }}
        />
        <NextIntlClientProvider messages={messages}>
          <NuqsAdapter defaultOptions={{ shallow: false }}>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <AppearanceProvider>
                <TopLoader />
                {children}
                <Toaster position="top-center" duration={3000} />
              </AppearanceProvider>
            </ThemeProvider>
          </NuqsAdapter>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
