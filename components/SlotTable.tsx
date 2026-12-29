import { DaySchedule } from "@/lib/schedule";
import { formatDateLabel, shortDate, weekdayLabel } from "@/lib/date";
import CourtNumbers from "./CourtNumbers";

interface Props {
  title: string;
  dates: string[];
  days: DaySchedule[] | null; // dates와 같은 순서. null이면 조회 중
  courtCount: number;
  excludeTime?: string;
  large?: boolean;
}

function dayColor(date: string): string {
  const weekday = weekdayLabel(date);
  if (weekday === "토") return "text-blue-700";
  if (weekday === "일") return "text-red-600";
  return "text-neutral-900";
}

// 왼쪽에 시각, 오른쪽에 요일별 남은 코트 번호를 놓은 표입니다.
export default function SlotTable({
  title,
  dates,
  days,
  courtCount,
  excludeTime,
  large = false,
}: Props) {
  // 공휴일은 시간대가 달라서, 남은 코트가 있는 날의 시각만 줄로 만듭니다.
  const times = Array.from(
    new Set(
      (days ?? [])
        .filter((d) => d.openCount > 0)
        .flatMap((d) => d.rows.map((r) => r.start))
    )
  )
    .filter((t) => t !== excludeTime)
    .sort();

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white px-3.5 pb-1 pt-2">
      <table className="w-full table-fixed text-left tabular-nums">
        <thead>
          <tr className="align-baseline">
            {/* 제목이 시각 열의 머리글을 겸합니다. */}
            <th
              scope="col"
              className={`pb-1 text-xs font-bold ${large ? "w-[4.25rem]" : "w-12"}`}
            >
              {title}
            </th>
            {dates.map((date) => (
              <th
                key={date}
                scope="col"
                aria-label={formatDateLabel(date)}
                className={`whitespace-nowrap pb-1 font-bold ${dayColor(date)} ${large ? "text-sm" : "text-xs"}`}
              >
                {weekdayLabel(date)}
                <span className="ml-1 text-[11px] font-medium text-neutral-600">
                  {shortDate(date)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {!days &&
            Array.from({ length: 6 }, (_, i) => (
              <tr key={i} className="border-t border-neutral-200">
                <td colSpan={dates.length + 1} className="py-2">
                  <div className="h-4 animate-pulse rounded bg-neutral-100" />
                </td>
              </tr>
            ))}
          {days && times.length === 0 && (
            <tr className="border-t border-neutral-200">
              <td
                colSpan={dates.length + 1}
                className="py-3 text-xs text-neutral-600"
              >
                남은 코트가 없어요.
              </td>
            </tr>
          )}
          {days &&
            times.map((time) => (
              <tr key={time} className="border-t border-neutral-200">
                <th
                  scope="row"
                  className="py-1 text-xs font-medium text-neutral-600"
                >
                  {time}
                </th>
                {dates.map((date, i) => {
                  const row = days[i].rows.find((r) => r.start === time);
                  return (
                    <td key={date} className="py-1 pr-1 text-xs">
                      {row && row.open.length > 0 ? (
                        <CourtNumbers
                          open={row.open}
                          courtCount={courtCount}
                          className={`font-bold ${dayColor(date)} ${
                            large
                              ? "gap-x-2.5 text-sm leading-5"
                              : "gap-x-1.5 text-xs leading-[1.125rem]"
                          }`}
                        />
                      ) : (
                        <span className="text-neutral-400">
                          <span aria-hidden>–</span>
                          <span className="sr-only">
                            {row ? "마감" : "운영 안 함"}
                          </span>
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
        </tbody>
      </table>
    </section>
  );
}
