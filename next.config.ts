import type { NextConfig } from "next";

const appVersion =
  process.env.VERCEL_DEPLOYMENT_ID ||
  process.env.NEXT_DEPLOYMENT_ID ||
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.NEXT_PUBLIC_APP_VERSION ||
  `build-${Date.now()}`;

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: appVersion,
  },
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
