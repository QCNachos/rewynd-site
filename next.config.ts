import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the standalone demo and protocol guide out of the marketing page's JS bundle.
  async rewrites() {
    return [
      { source: "/play", destination: "/training/index.html" },
      { source: "/protocol", destination: "/protocol/index.html" },
    ];
  },
};

export default nextConfig;
