/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,

  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    // Ưu tiên AVIF (nhỏ hơn ~50% WebP) → fallback WebP
    formats: ["image/avif", "image/webp"],
    // Cache CDN ảnh 30 ngày để giảm bandwidth + tăng tốc lần truy cập sau
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1440, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 200, 256, 320, 384],
  },

  experimental: {
    typedRoutes: false,
    optimizePackageImports: ["lucide-react"],
  },

  async headers() {
    const baseSecurityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(self), interest-cohort=()",
      },
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
    ];

    return [
      {
        // Mọi route public
        source: "/((?!api|_next).*)",
        headers: baseSecurityHeaders,
      },
      {
        // Static assets cache lâu
        source: "/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico|woff2?|ttf|otf)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        // Sitemap & robots — refresh hourly
        source: "/(sitemap.xml|robots.txt)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, s-maxage=3600, must-revalidate" },
        ],
      },
    ];
  },

  async redirects() {
    return [
      // Đảm bảo trailing slash off (canonical) — tuỳ chỉnh theo hosting
      // Next mặc định đã không có trailing slash, không cần redirect
    ];
  },
};

export default nextConfig;
