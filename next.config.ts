import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["mathjax", "@mathjax/mathjax-newcm-font"],
};

export default nextConfig;
