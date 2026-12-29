import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "bincourt",
    short_name: "bincourt",
    description: "광주 양벌테니스돔과 사설 테니스장의 시간대별 빈 코트",
    lang: "ko",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f8f6",
    theme_color: "#f5f8f6",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
