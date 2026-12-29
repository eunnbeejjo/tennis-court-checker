import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "bincourt | 테니스장 빈 코트 찾기",
  description: "광주 양벌테니스돔과 사설 테니스장의 시간대별 빈 코트를 조회하세요.",
  appleWebApp: {
    capable: true,
    title: "bincourt",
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
        <main className="mx-auto w-full max-w-4xl px-4 pb-4 pt-6 lg:py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
