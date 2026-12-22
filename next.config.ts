import type { NextConfig } from "next";
import { BASE_PATH } from "./src/config/base-path";

const nextConfig: NextConfig = {
  ...(BASE_PATH ? { basePath: BASE_PATH } : {}),
  reactStrictMode: true,
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  images: {
    unoptimized: true,
  },
  // ເຂົ້າທີ່ຮາກ (ເຊັ່ນ http://localhost:3001/ ຫຼື http://<IP>:3022/) → ສົ່ງໄປ /hrms ອັດຕະໂນມັດ
  async redirects() {
    if (!BASE_PATH) return [];
    return [{ source: "/", destination: BASE_PATH, basePath: false, permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Service-Worker-Allowed",
            value: BASE_PATH ? `${BASE_PATH}/` : "/",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
