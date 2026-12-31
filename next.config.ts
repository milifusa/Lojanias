import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.lojanias.com" }],
        destination: "https://lojanias.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
