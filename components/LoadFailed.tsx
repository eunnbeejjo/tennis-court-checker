export default function LoadFailed({
  title = "현황을 불러오지 못했어요",
  description = "잠시 후 다시 조회하거나, 예약 사이트에서 직접 확인해주세요.",
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className="px-4 py-12 text-center">
      <p className="font-semibold text-neutral-800">{title}</p>
      <p className="mt-1 text-sm text-neutral-600">{description}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-court hover:text-court"
      >
        다시 조회
      </button>
    </div>
  );
}
