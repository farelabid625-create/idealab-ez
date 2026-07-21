import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Files that need to be available on the server (Prisma client, etc.)
  outputFileTracingIncludes: {
    "**/*": ["./node_modules/@prisma/client/**/*", "./prisma/**/*"],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  reactStrictMode: false,
  // Allow WebSocket upgrade for chat-service proxying (if needed)
  async rewrites() {
    return []
  },
};

export default nextConfig;
