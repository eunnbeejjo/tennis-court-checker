import { getWeekDates, formatDateLabel } from "@/lib/date";

interface Props {
  anchorDate: string;
  loading: boolean;
  onPrev: () => void;
  onNext: () => void;
  onDateChange: (date: string) => void;
}

export default function WeekNav({
  anchorDate,
  loading,
  onPrev,
  onNext,
  onDateChange,
}: Props) {
  const week = getWeekDates(anchorDate);
  const rangeLabel = `${formatDateLabel(week[0])} - ${formatDateLabel(week[6])}`;

  return (
    <div className="bg-white rounded-xl border p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={loading}
          aria-label="이전 주"
          className="w-9 h-9 shrink-0 rounded-lg border text-neutral-500 hover:border-court hover:text-court disabled:opacity-50 flex items-center justify-center"
        >
          ←
        </button>
        <div className="text-sm font-medium text-neutral-700 text-center min-w-0">
          {loading ? "조회 중..." : rangeLabel}
        </div>
        <button
          type="button"
          onClick={onNext}
          disabled={loading}
          aria-label="다음 주"
          className="w-9 h-9 shrink-0 rounded-lg border text-neutral-500 hover:border-court hover:text-court disabled:opacity-50 flex items-center justify-center"
        >
          →
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-neutral-400">
        <label htmlFor="week-date-picker">날짜로 이동</label>
        <input
          id="week-date-picker"
          type="date"
          value={anchorDate}
          onChange={(e) => e.target.value && onDateChange(e.target.value)}
          disabled={loading}
          className="border rounded-lg px-2 py-1 text-xs text-neutral-600 focus:outline-none focus:ring-2 focus:ring-court disabled:opacity-50"
        />
      </div>
    </div>
  );
}
