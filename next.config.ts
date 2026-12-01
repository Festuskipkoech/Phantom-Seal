import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: ["192.168.1.170"],
  cacheComponents: false,
  partialPrefetching: false,
  experimental: {
    // Lets us write: import { ShieldCheckIcon } from "@phosphor-icons/react"
    // without pulling in the whole icon set.
    optimizePackageImports: ["@phosphor-icons/react"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;