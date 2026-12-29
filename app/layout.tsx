import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "빈 코트 찾기 | 광주 양벌테니스돔",
  description: "광주 양벌테니스돔의 시간대별 빈 코트 번호를 조회하세요.",
  appleWebApp: {
    capable: true,
    title: "빈 코트",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f5f8f6",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-2 lg:py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
