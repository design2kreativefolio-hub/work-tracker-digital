import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces a plain static site in out/ — no Node.js server needed to host it.
  // Safe here because every page is a client component that fetches data
  // from the Django API at runtime; there are no API routes or SSR.
  output: "export",
  images: { unoptimized: true },
  // Ensures /tasks resolves to /tasks/index.html on static file servers
  // (Apache, etc.) that don't have Next's rewrite rules.
  trailingSlash: true,
};

export default nextConfig;
