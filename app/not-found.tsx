import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-white rounded-xl border p-8 text-center">
      <div className="text-4xl mb-3">🎾</div>
      <h1 className="text-lg font-semibold text-neutral-800 mb-1">
        페이지를 찾을 수 없어요
      </h1>
      <p className="text-sm text-neutral-500 mb-5">
        주소가 잘못됐거나 더 이상 없는 페이지예요.
      </p>
      <Link
        href="/"
        className="inline-block bg-court text-white rounded-lg px-4 py-2 text-sm font-medium hover:opacity-90"
      >
        홈으로 돌아가기
      </Link>
    </div>
  );
}
