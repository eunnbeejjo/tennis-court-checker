import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.ts",
  ],
  // 터치 기기에서 탭한 뒤 hover 스타일이 남지 않게 합니다.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "Apple SD Gothic Neo",
          "Noto Sans KR",
          "Malgun Gothic",
          "sans-serif",
        ],
      },
      colors: {
        ball: "#d9ec4a", // 테니스공 노랑, 강조용
        surface: "#f5f8f6", // 페이지 배경
        court: {
          DEFAULT: "#2f6f4f", // 테니스 코트 그린
          light: "#e9f5ee",
          dark: "#1f4d37",
        },
      },
    },
  },
  plugins: [],
};
export default config;
