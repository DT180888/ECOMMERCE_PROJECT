import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["@phosphor-icons/react"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "5152",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "qr.sepay.vn",
        pathname: "/img/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/payment/result",
        destination: "/payment-result",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
