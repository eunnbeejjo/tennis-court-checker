const WEEKDAY_KO = ["일", "월", "화", "수", "목", "금", "토"];

function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toDateStr(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// UTC 값이 한국 시각과 같아지도록 9시간 옮긴 Date
function toKst(d: Date): Date {
  return new Date(d.getTime() + 9 * 60 * 60 * 1000);
}

// anchorDate가 속한 주(월요일~일요일)의 날짜 7개를 반환합니다.
export function getWeekDates(anchorDate: string): string[] {
  const anchor = parseDate(anchorDate);
  const day = anchor.getDay(); // 0=일 ... 6=토
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(anchor);
  monday.setDate(anchor.getDate() + diffToMonday);

  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(monday);
    dt.setDate(monday.getDate() + i);
    return toDateStr(dt);
  });
}

// "2026-08-21" -> "8/21(금)"
export function formatDateLabel(dateStr: string): string {
  const d = parseDate(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}(${WEEKDAY_KO[d.getDay()]})`;
}

export function addDays(dateStr: string, days: number): string {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + days);
  return toDateStr(d);
}

// 서버(UTC)와 브라우저 어디서든 한국 시간 기준의 오늘입니다.
export function todayStr(now: Date = new Date()): string {
  return toKst(now).toISOString().slice(0, 10);
}

// 한국 시간 "HH:MM"
export function timeStr(now: Date = new Date()): string {
  return toKst(now).toISOString().slice(11, 16);
}

// "2026-08-21" -> "8/21"
export function shortDate(dateStr: string): string {
  const d = parseDate(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

// "2026-08-21" -> "8월 21일"
export function longDate(dateStr: string): string {
  const d = parseDate(dateStr);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

// "2026-08-21" -> "금"
export function weekdayLabel(dateStr: string): string {
  return WEEKDAY_KO[parseDate(dateStr).getDay()];
}

export function isWeekend(dateStr: string): boolean {
  return [0, 6].includes(parseDate(dateStr).getDay());
}

// 토요일은 파랑, 일요일은 빨강
export function weekdayColor(dateStr: string): string {
  const day = parseDate(dateStr).getDay();
  if (day === 6) return "text-blue-700";
  if (day === 0) return "text-red-600";
  return "text-neutral-900";
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / (24 * 60 * 60 * 1000));
}
