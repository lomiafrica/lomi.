import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  transpilePackages: ["@lomi./ui", "@lomi./shared"],
};

export default nextConfig;
