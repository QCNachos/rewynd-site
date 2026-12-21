import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the standalone practice game out of the marketing page's JS bundle.
  async rewrites() {
    return [{ source: "/play", destination: "/training/index.html" }];
  },
};

export default nextConfig;
