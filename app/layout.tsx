import type { Metadata } from "next";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: "빈 코트 찾기 | 테니스장 실시간 조회",
  description: "용인·광주 테니스장의 빈 코트를 한 번에 조회하세요.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="border-b bg-white">
            <div className="px-4 py-4 flex items-center gap-2">
              <Link href="/" className="flex items-center gap-2">
                <span className="text-2xl">🎾</span>
                <span className="text-lg font-semibold text-court">
                  빈 코트 찾기
                </span>
              </Link>
            </div>
          </header>

          <div className="flex-1 flex flex-col md:flex-row">
            <aside className="border-b md:border-b-0 md:border-r bg-white md:w-60 md:shrink-0">
              <div className="px-2 py-3 md:py-4">
                <Sidebar />
              </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0">
              <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-8">
                {children}
              </main>
              <footer className="border-t py-6 text-center text-xs text-neutral-400">
                각 테니스장 예약 사이트의 정보를 재가공하여 제공합니다. 예약은
                반드시 각 사이트에서 진행해주세요.
              </footer>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
