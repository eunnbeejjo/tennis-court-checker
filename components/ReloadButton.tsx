export default function ReloadButton({
  loading,
  onClick,
}: {
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-label="새로고침"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-neutral-700 transition-colors hover:text-court active:bg-court-light"
    >
      <svg
        viewBox="0 0 24 24"
        className={`h-5 w-5 ${loading ? "animate-spin" : ""}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7" />
      </svg>
    </button>
  );
}
