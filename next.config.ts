import type { NextConfig } from "next";
import { buildUploadRemotePatterns } from "./src/lib/config/remote-images";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: 'www.acienciadalua.com.br'
          }
        ],
        destination: "https://acienciadalua.com.br/:path*",
        permanent: true
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  /* config options here */
  allowedDevOrigins: [
    "*.us-east1.run.app",
    "**.run.app",
  ],
  reactCompiler: true,
  output: "standalone",
  images: {
    qualities: [75, 100],
    remotePatterns: buildUploadRemotePatterns(
      process.env.NEXT_PUBLIC_API_URL,
      process.env.NODE_ENV,
    ),
  },
};

export default nextConfig;
