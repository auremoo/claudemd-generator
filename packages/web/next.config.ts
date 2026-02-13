import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@claudemd-gen/core", "better-sqlite3"],
  devIndicators: false,
};

export default nextConfig;
