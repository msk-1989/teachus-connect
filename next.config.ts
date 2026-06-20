import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel handles output automatically - no "output" setting needed
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Allow cross-origin requests in dev (for Caddy proxy)
  allowedDevOrigins: ['http://0.0.0.0:3000', 'http://localhost:81'],
};

export default nextConfig;
