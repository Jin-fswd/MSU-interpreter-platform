import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    domains: [
      "i.ytimg.com",
      "img.youtube.com",
      "i1.ytimg.com",
      "i2.ytimg.com",
      "i3.ytimg.com",
      "i4.ytimg.com",
      "lh3.googleusercontent.com",
      "gravatar.com",
      "media.licdn.com",
      "static.licdn.com",
      "media-exp1.licdn.com",
      "media-exp2.licdn.com",
      "cdn.lynda.com",
      "storage.googleapis.com",
    ],
  },
  // 환경 변수 설정
  env: {
    YOUTUBE_API_KEY: process.env.YOUTUBE_API_KEY,
    YOUTUBE_CHANNEL_ID: process.env.YOUTUBE_CHANNEL_ID,
    DB_FILE_NAME: process.env.DB_FILE_NAME || "./utip.db",
  },
  // 정적 파일 서빙을 위한 설정
  async rewrites() {
    return [
      {
        source: "/certificates/:path*",
        destination: "/api/certificates/serve/:path*",
      },
    ];
  },
  // Kinde 인증 쿠키 문제 해결을 위한 설정 추가
  // cookies: {
  //   sameSite: "lax",
  // },
};

export default nextConfig;
