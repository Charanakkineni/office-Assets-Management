import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enables the experimental React compiler (React Forget)
  reactCompiler: true,

  // ✅ Ignore TypeScript build errors
  typescript: {
    ignoreBuildErrors: true,
  },

  // ✅ Ignore ESLint build errors
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
