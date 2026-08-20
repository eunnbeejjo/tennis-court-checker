"use client";

import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="ko">
      <body>
        <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
          <div className="bg-white rounded-xl border p-8 text-center max-w-sm w-full">
            <div className="text-4xl mb-3">⚠️</div>
            <h1 className="text-lg font-semibold text-neutral-800 mb-1">
              문제가 발생했어요
            </h1>
            <p className="text-sm text-neutral-500 mb-5">
              페이지를 불러오는 중 오류가 발생했어요. 다시 시도해보세요.
            </p>
            <button
              onClick={() => reset()}
              className="bg-court text-white rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
            >
              다시 시도
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
