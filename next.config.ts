import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      { hostname: "brilliant-panda-531.convex.cloud", protocol: "https" },
      { hostname: "lovable-rat-865.convex.cloud", protocol: "https" },
      { hostname: "img.icons8.com", protocol: "https" },
    ],
  },
};

export default nextConfig;
