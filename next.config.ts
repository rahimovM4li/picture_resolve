import type { NextConfig } from "next";
import serviceAliases from "./content/service-aliases.json";

const config: NextConfig = {
  skipTrailingSlashRedirect: true,
  htmlLimitedBots: /.*/,
  serverExternalPackages: ["sharp", "nodemailer", "@vercel/functions"],
  trailingSlash: true,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async rewrites() {
    return Object.entries(serviceAliases).map(([source, destination]) => ({
      source: source + "/", destination: destination + "/",
    }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          ...(process.env.ENABLE_INDEXING === "true" && process.env.PICTURE_RESOLVE_DEMO !== "1" && process.env.VERCEL_ENV !== "preview"
            ? []
            : [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }]),
        ],
      },
    ];
  },
  images: { unoptimized: true },
  devIndicators: false,
  experimental: { inlineCss: true },
  poweredByHeader: false,
};
export default config;
