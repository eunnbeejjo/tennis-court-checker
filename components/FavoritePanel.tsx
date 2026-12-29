import { DaySchedule } from "@/lib/schedule";
import { formatDateLabel, shortDate, weekdayLabel } from "@/lib/date";
import { toRanges } from "./CourtNumbers";

interface Props {
  time: string;
  dates: string[];
  days: DaySchedule[] | null; // dates와 같은 순서. null이면 조회 중
  courtCount: number;
  today: string;
}

// 가장 자주 보는 시간대를 달력처럼 요일별 칸으로 보여줍니다.
export default function FavoritePanel({
  time,
  dates,
  days,
  courtCount,
  today,
}: Props) {
  return (
    <section className="rounded-2xl bg-court-dark px-3.5 pb-1 pt-2.5 text-white">
      <h2 className="text-sm font-bold">평일 {Number(time.slice(0, 2))}시</h2>
      <ul
        className="mt-1.5 grid divide-x divide-white/15 text-center tabular-nums"
        style={{ gridTemplateColumns: `repeat(${dates.length}, minmax(0, 1fr))` }}
      >
        {dates.map((date, i) => {
          const row = days?.[i].rows.find((r) => r.start === time);
          const labels = !row
            ? []
            : row.open.length > 0 && row.open.length === courtCount
              ? ["전체"]
              : toRanges(row.open);
          return (
            <li key={date} className="px-1 pb-1.5">
              <p aria-label={`${formatDateLabel(date)}${date === today ? " 오늘" : ""}`}>
                <span className="block text-xs text-white/75">
                  {weekdayLabel(date)}
                </span>
                <span
                  className={`mx-auto mt-0.5 flex h-6 w-fit items-center justify-center rounded-full px-2 text-sm font-bold ${
                    date === today ? "bg-white text-court-dark" : ""
                  }`}
                >
                  {shortDate(date)}
                </span>
              </p>
              {!days ? (
                <span className="mx-auto mt-2 block h-5 w-8 animate-pulse rounded bg-white/15" />
              ) : labels.length > 0 ? (
                // 번호가 많은 날은 두 줄로 나눠 칸이 너무 길어지지 않게 합니다.
                <ul
                  aria-label="남은 코트"
                  className={`mx-auto mt-1 grid w-fit font-bold text-ball ${
                    // "루프탑"처럼 이름이 긴 코트는 작게 써야 칸에 들어갑니다.
                    labels.some((label) => label.length > 2 && /[^\d~]/.test(label))
                      ? "whitespace-nowrap text-[13px] leading-5"
                      : `gap-x-3 text-lg leading-6 ${labels.length > 3 ? "grid-cols-2" : ""}`
                  }`}
                >
                  {labels.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-white/75">
                  {row ? "마감" : "운영 안 함"}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
