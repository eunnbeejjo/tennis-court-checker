import { BookingWindow, clampDate } from "@/lib/booking";
import { addDays, longDate } from "@/lib/date";

interface Props {
  selectedDate: string;
  weekDates: string[]; // 월~일
  bookingWindow: BookingWindow;
  onDateChange: (date: string) => void;
  onToday: () => void;
}

const BUTTON =
  "h-11 shrink-0 rounded-lg border border-neutral-300 bg-white text-xs font-medium text-neutral-700 transition-colors hover:border-court hover:text-court active:bg-court-light disabled:opacity-40 disabled:pointer-events-none";

export default function WeekNav({
  selectedDate,
  weekDates,
  bookingWindow,
  onDateChange,
  onToday,
}: Props) {
  const { first, last, nextOpening } = bookingWindow;
  const go = (date: string) => onDateChange(clampDate(date, bookingWindow));
  const monday = weekDates[0];
  const sunday = weekDates[6];
  const start = clampDate(monday, bookingWindow);
  const end = clampDate(sunday, bookingWindow);

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => go(addDays(selectedDate, -7))}
        disabled={monday <= first}
        aria-label="이전 주"
        className={`${BUTTON} w-11`}
      >
        ←
      </button>

      {/* 기간 글자 위에 투명한 날짜 입력을 겹쳐서, 누르면 달력이 열립니다. */}
      <div className="relative flex h-11 flex-1 flex-col items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold tabular-nums focus-within:ring-2 focus-within:ring-court">
        <span>
          <span className="mr-1.5 text-xs font-normal text-neutral-600">
            {start.slice(0, 4)}년
          </span>
          {longDate(start)}
          {end !== start &&
            ` – ${
              end.slice(0, 7) === start.slice(0, 7)
                ? `${Number(end.slice(8))}일`
                : longDate(end)
            }`}
        </span>
        {nextOpening && (
          <span className="text-[11px] font-normal text-neutral-600">
            {nextOpening}
          </span>
        )}
        <input
          type="date"
          aria-label="날짜로 이동"
          value={selectedDate}
          min={first}
          max={last}
          onChange={(e) => e.target.value && go(e.target.value)}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker();
            } catch {
              // 지원하지 않는 브라우저는 기본 동작으로 달력을 엽니다.
            }
          }}
          className="absolute inset-0 h-full w-full cursor-pointer text-base opacity-0"
        />
      </div>

      <button
        type="button"
        onClick={() => go(addDays(selectedDate, 7))}
        disabled={sunday >= last}
        aria-label="다음 주"
        className={`${BUTTON} w-11`}
      >
        →
      </button>
      <button
        type="button"
        onClick={onToday}
        className={`${BUTTON} px-3`}
      >
        오늘
      </button>
    </div>
  );
}
