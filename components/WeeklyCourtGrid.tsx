import { CourtQueryResult } from "@/lib/types";
import { getWeekDates, formatDateLabel } from "@/lib/date";

// 빈 코트 개수 -> 순차(sequential) 색상 단계 (연함 -> 진함)
function bucketStyle(count: number): { bg: string; text: string } {
  if (count === 0) return { bg: "bg-neutral-50", text: "text-neutral-300" };
  if (count <= 3) return { bg: "bg-court-light", text: "text-court" };
  if (count <= 6) return { bg: "bg-court-mid", text: "text-court-dark" };
  return { bg: "bg-court-dark", text: "text-white" };
}

function courtNumber(courtName: string): string {
  const m = courtName.match(/\d+/);
  return m ? m[0] : courtName;
}

export default function WeeklyCourtGrid({
  result,
}: {
  result: CourtQueryResult;
}) {
  const { slots } = result;

  if (slots.length === 0) {
    return (
      <p className="text-sm text-neutral-500 mt-3">
        이번 주 코트 데이터를 가져오지 못했어요.
      </p>
    );
  }

  // 응답에 포함된 아무 날짜나 기준으로 삼아도 같은 주(월~일) 7일이 나옵니다.
  const weekDates = getWeekDates(slots[0].date);

  const slotsByDate = new Map<string, typeof slots>();
  for (const date of weekDates) slotsByDate.set(date, []);
  for (const s of slots) slotsByDate.get(s.date)?.push(s);

  const closedDates = new Set(
    weekDates.filter((d) => (slotsByDate.get(d)?.length ?? 0) === 0)
  );

  // y축: 이번 주에 등장한 모든 시간대(시작~종료)를 모아 정렬
  const timeRows = Array.from(
    new Map(
      slots
        .filter((s) => s.startTime && s.endTime)
        .map((s) => [`${s.startTime}-${s.endTime}`, { start: s.startTime!, end: s.endTime! }])
    ).values()
  ).sort((a, b) => a.start.localeCompare(b.start));

  // (날짜, 시간대) -> 예약 가능한 코트 번호 목록
  const availableByCell = new Map<string, string[]>();
  for (const s of slots) {
    if (!s.available || !s.startTime || !s.endTime) continue;
    const key = `${s.date}|${s.startTime}-${s.endTime}`;
    const list = availableByCell.get(key) ?? [];
    list.push(courtNumber(s.courtName));
    availableByCell.set(key, list);
  }
  for (const list of availableByCell.values()) {
    list.sort((a, b) => Number(a) - Number(b));
  }

  return (
    <div className="mt-3">
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-1 text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 bg-white px-2 py-1 text-left font-medium text-neutral-400">
                시간
              </th>
              {weekDates.map((date) => (
                <th
                  key={date}
                  className="px-2 py-1 text-center font-medium text-neutral-700 whitespace-nowrap"
                >
                  {formatDateLabel(date)}
                  {closedDates.has(date) && (
                    <div className="mt-0.5 text-[10px] font-normal text-neutral-400">
                      휴무
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeRows.map((row) => (
              <tr key={`${row.start}-${row.end}`}>
                <td className="sticky left-0 bg-white px-2 py-1 text-neutral-500 whitespace-nowrap">
                  {row.start}-{row.end}
                </td>
                {weekDates.map((date) => {
                  const courts =
                    availableByCell.get(`${date}|${row.start}-${row.end}`) ??
                    [];
                  const { bg, text } = bucketStyle(courts.length);
                  const title =
                    courts.length > 0
                      ? `${formatDateLabel(date)} ${row.start}-${row.end} · 예약 가능: ${courts.join(", ")}번 코트`
                      : undefined;

                  return (
                    <td
                      key={date}
                      title={title}
                      className={`rounded-md px-2 py-1.5 text-center align-middle ${bg} ${text}`}
                    >
                      {courts.length > 0 ? courts.join(",") : "-"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center gap-3 text-[11px] text-neutral-400">
        <span>빈 코트</span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded bg-neutral-50 border" /> 없음
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded bg-court-light" /> 1-3
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded bg-court-mid" /> 4-6
        </span>
        <span className="flex items-center gap-1">
          <span className="h-3 w-3 rounded bg-court-dark" /> 7+
        </span>
      </div>
    </div>
  );
}
