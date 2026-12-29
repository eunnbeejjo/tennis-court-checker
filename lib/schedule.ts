import { CourtSlot } from "./types";

export interface TimeRow {
  start: string;
  end: string;
  open: string[]; // 예약 가능한 코트 번호
}

export interface DaySchedule {
  date: string;
  rows: TimeRow[]; // 비어 있으면 휴무
  openCount: number;
}

function courtNumber(courtName: string): string {
  return courtName.match(/\d+/)?.[0] ?? courtName;
}

function byNumber(a: string, b: string): number {
  return a.localeCompare(b, "ko", { numeric: true });
}

// 평일/주말/공휴일마다 운영 시간대가 달라서, 날짜별로 그날의 시간대만 묶습니다.
export function buildWeekSchedule(
  slots: CourtSlot[],
  weekDates: string[]
): { days: DaySchedule[]; courts: string[] } {
  const courts = Array.from(
    new Set(slots.map((s) => courtNumber(s.courtName)))
  ).sort(byNumber);

  const days = weekDates.map((date) => {
    const rows = new Map<string, TimeRow>();
    for (const s of slots) {
      if (s.date !== date || !s.startTime || !s.endTime) continue;
      const key = `${s.startTime}-${s.endTime}`;
      const row = rows.get(key) ?? {
        start: s.startTime,
        end: s.endTime,
        open: [],
      };
      if (s.available) row.open.push(courtNumber(s.courtName));
      rows.set(key, row);
    }
    const sorted = Array.from(rows.values()).sort((a, b) =>
      a.start.localeCompare(b.start)
    );
    for (const row of sorted) row.open.sort(byNumber);
    return {
      date,
      rows: sorted,
      openCount: sorted.reduce((n, row) => n + row.open.length, 0),
    };
  });

  return { days, courts };
}
