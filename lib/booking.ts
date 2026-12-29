import { Venue } from "./types";
import { addDays, getWeekDates, longDate, todayStr, weekdayLabel } from "./date";

// 네이버 예약은 코트마다 열린 상품만 조회하므로 기간은 넉넉하게 둡니다.
const NAVER_DAYS = 60;

// 양벌테니스돔은 매월 18일 오전 9시(한국 시간)에 다음 달 예약이 한꺼번에 열립니다.
// 사이트 API는 아직 열리지 않은 날짜도 "예약 가능"으로 응답하므로 직접 걸러야 해요.
const OPEN_DAY = 18;
const OPEN_HOUR_UTC = 0; // 한국 시간 09시

function utcDateStr(y: number, monthIndex: number, d: number): string {
  return new Date(Date.UTC(y, monthIndex, d)).toISOString().slice(0, 10);
}

export interface BookingWindow {
  first: string; // 오늘
  last: string; // 지금 예약할 수 있는 마지막 날
  nextOpening: string | null; // 안내 문구. 예: "2월 예약은 1월 18일 9시 오픈"
}

export function getBookingWindow(
  venue: Venue,
  now: Date = new Date()
): BookingWindow {
  const first = todayStr(now);
  if (venue.naverBusinessId) {
    return { first, last: addDays(first, NAVER_DAYS), nextOpening: null };
  }

  const [y, m] = first.split("-").map(Number);
  const month = m - 1;
  const opened =
    now.getTime() >= Date.UTC(y, month, OPEN_DAY, OPEN_HOUR_UTC);
  const lastMonth = opened ? month + 1 : month;
  const openingDate = utcDateStr(y, lastMonth, OPEN_DAY);
  const nextMonth = ((lastMonth + 1) % 12) + 1;

  return {
    first,
    last: utcDateStr(y, lastMonth + 1, 0),
    nextOpening: `${nextMonth}월 예약은 ${longDate(openingDate)} 9시 오픈`,
  };
}

// 한 화면에 보여줄 7일. 광주돔은 월~일 한 주, 사설코트는 고른 날부터 7일이라
// 지난 요일로 빈칸이 생기지 않고 모든 요일이 항상 나옵니다.
export function getPageDates(venue: Venue, date: string): string[] {
  return venue.naverBusinessId
    ? Array.from({ length: 7 }, (_, i) => addDays(date, i))
    : getWeekDates(date);
}

export function clampDate(date: string, { first, last }: BookingWindow) {
  if (date < first) return first;
  return date > last ? last : date;
}

export function isBookable(date: string, { first, last }: BookingWindow) {
  return date >= first && date <= last;
}

// 조회 화면의 기본 날짜. 월요일이 정기 휴무면 화요일부터 보여줍니다.
export function defaultDate(venue: Venue, window: BookingWindow): string {
  return venue.closedOnMonday && weekdayLabel(window.first) === "월"
    ? clampDate(addDays(window.first, 1), window)
    : window.first;
}
