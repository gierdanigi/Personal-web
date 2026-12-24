import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    // 공개 콘텐츠: 하루마다 백그라운드 갱신. DB가 멈춰 갱신에 실패해도 마지막 페이지를 계속 보여주도록 만료는 1년
    content: { stale: 300, revalidate: 60 * 60 * 24, expire: 60 * 60 * 24 * 365 },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // 예전 주소로 들어와도 새 페이지로 이동
  async redirects() {
    return [
      { source: "/about", destination: "/", permanent: true },
      { source: "/commission", destination: "/#contact", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      ...(supabaseHost
        ? [{ protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
        : []),
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
};

export default nextConfig;
