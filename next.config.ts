import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Low-bandwidth optimisations for basic Android phones
  compress: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ['@google/generative-ai'],
  },
};

export default nextConfig;
