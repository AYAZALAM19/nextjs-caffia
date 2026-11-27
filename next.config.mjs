/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        // Bundle slug was 80+ chars; product renamed in admin to the short slug
        source: "/product/og-bundle-turkish-hazelnut-50gms-french-vanilla-50gms-original-classic-50-gms",
        destination: "/product/instant-coffee-combo-pack-of-3",
        permanent: true,
      },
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

export default nextConfig;
