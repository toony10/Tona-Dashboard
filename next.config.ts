import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // The default is 1 MB. Image and file uploads go through Server Actions (and are
      // optimized there with sharp), so leave room for real photos and documents.
      bodySizeLimit: "10mb",
    },
  },
};

export default withNextIntl(nextConfig);
