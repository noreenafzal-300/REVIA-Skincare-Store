import type { NextConfig } from "next";

const securityHeaders = [
  // Other websites may not show REVIA inside their own pages.
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value:
      "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  // The browser must not guess file types.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other websites see only the REVIA address, not the full page path.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // REVIA does not use these device features.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  /* config options here */
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
