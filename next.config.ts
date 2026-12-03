import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  async headers() {
    return [
      {
        source: "/:path*.jfif",
        headers: [
          {
            key: "Content-Type",
            value: "image/jpeg",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
