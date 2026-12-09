import { readFileSync } from "node:fs";
import path from "node:path";

import type { NextConfig } from "next";

const { version } = JSON.parse(readFileSync(path.join(process.cwd(), "package.json"), "utf8")) as { version: string };

// RAINBOW_BUNDLE=1 builds the copy that runs on your Mac: a standalone server
// in its own folder, so it doesn't clash with the normal build Vercel deploys.
const macBundle = process.env.RAINBOW_BUNDLE === "1";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Shown in the footer, so you can tell which version is installed.
  env: { RAINBOW_VERSION: version },
  images: { unoptimized: true },
  outputFileTracingIncludes: {
    "/install.sh": ["./mac/install.sh"],
  },
  // Images aren't optimised (there's nothing to optimise), so the
  // platform-specific image libraries never load: keep them out of the bundle.
  outputFileTracingExcludes: {
    "*": ["node_modules/@img/**", "node_modules/sharp/**"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(macBundle ? { output: "standalone" as const, distDir: ".next-mac" } : {}),
};

export default nextConfig;
