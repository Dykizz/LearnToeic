import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "s4-media1.study4.com",
      },
      {
        protocol: "https",
        hostname: "zenlishtoeic.vn",
      },
    ],
  },
};

export default nextConfig;
