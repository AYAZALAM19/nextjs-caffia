import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";
import { checkDevApiUrl } from "./scripts/dev-api-guard.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // The old menu page is gone; the shop lists the same products
      { source: "/menu", destination: "/product", permanent: true },
    ];
  },
    images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      // Product images. Rendered via <AppImage>, which lets Cloudinary resize them
      // (Next's optimizer times out after 7s on large Cloudinary originals).
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
      },
      {
        protocol: "https",
        hostname: "caffia.in",
      }
    ],
  },
};

// Refuses to start `next dev` against anything but a local backend
export default (phase) => {
  checkDevApiUrl(process.env.NEXT_PUBLIC_API_URL, phase === PHASE_DEVELOPMENT_SERVER);
  return nextConfig;
};
