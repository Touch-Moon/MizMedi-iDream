import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // 개발 모드 좌측 하단 Dev Indicator 숨김 (에러 오버레이는 그대로 표시됨)
  devIndicators: false,
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
