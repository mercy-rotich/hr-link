import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page shows signed-in, per-user HR data, so pages render at request time (no prerender cache).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
