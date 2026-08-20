import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        court: {
          DEFAULT: "#2f6f4f", // 테니스 코트 그린
          light: "#e9f5ee",
          // 주간 표 히트맵용 순차(sequential) 단계 (연함 -> 진함, 빈 코트 수 기준)
          mid: "#bfe0cd",
          dark: "#1f4d37",
        },
      },
    },
  },
  plugins: [],
};
export default config;
