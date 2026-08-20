"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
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
    <div className="bg-white rounded-xl border p-8 text-center">
      <div className="text-4xl mb-3">⚠️</div>
      <h1 className="text-lg font-semibold text-neutral-800 mb-1">
        문제가 발생했어요
      </h1>
      <p className="text-sm text-neutral-500 mb-5">
        일시적인 오류일 수 있어요. 다시 시도해보세요.
      </p>
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => reset()}
          className="bg-court text-white rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
        >
          다시 시도
        </button>
        <Link
          href="/"
          className="border rounded-lg px-4 py-2 text-sm font-medium text-neutral-600 hover:border-court"
        >
          홈으로
        </Link>
      </div>
    </div>
  );
}
