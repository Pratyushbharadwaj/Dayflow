import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/dashboard/:path*",
        destination: "/:path*",
      },
    ];
  },
};

export default nextConfig;
