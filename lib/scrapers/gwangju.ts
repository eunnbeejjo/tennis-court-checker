import { CourtQueryResult, CourtSlot } from "../types";
import { VENUES } from "../venues";
import { getBookingWindow, isBookable } from "../booking";
import { getWeekDates, timeStr } from "../date";

const venue = VENUES.find((v) => v.id === "gwangju-yangbeol")!;

/**
 * 광주시체육회 종합체육정보시스템 - 양벌테니스돔.
 *
 * 실제 예약 캘린더가 호출하는 JSON API를 직접 사용합니다.
 * (브라우저 Network 탭에서 확인됨, 로그인 없이도 응답이 옴)
 *
 *   GET https://gjcenter.gjcs.or.kr/rest/facilities/place_time_state_list
 *   쿼리 파라미터:
 *     company_code = GJCS03   (시민체육관 & 양벌테니스돔, 고정값)
 *     part_code    = 10       (양벌 테니스 돔 대관, 고정값)
 *     place_code   = 25~36    (코트별 코드, 1번 코트=25로 추정)
 *     base_date    = YYYYMMDD
 *     rent_type    = 1001
 *     mem_no       = (비워도 됨 - 비로그인 조회 가능)
 *     _            = 캐시버스터용 타임스탬프 (아무 숫자나 가능)
 *
 * 주의:
 * - place_code 25~36이 정말 1~12번 코트에 순서대로 대응하는지는
 *   1번 코트(25)만 확인된 상태입니다. 다른 코트 클릭 시 뜨는
 *   place_code를 확인해서 COURT_PLACE_CODES를 보정하세요.
 * - 개인적으로, 낮은 빈도로 사용하는 용도로만 씁니다. 서버에서 주기적으로
 *   자동 폴링하거나 짧은 간격으로 반복 호출하지 않도록 주의하세요.
 * - 휴관일(예: 매주 월요일)에는 시간대 목록 대신 use_yn:"E" 단일 항목만
 *   내려옵니다 (start_time/end_time 없음) -> 이런 항목은 무시합니다.
 *
 * 이 스크레이퍼는 date를 "기준일"로 받아서, 그 날이 속한 주(월~일)에서 지금
 * 예약할 수 있는 날짜만 조회합니다. 지난 날짜와 아직 열리지 않은 달은 뺍니다.
 */

const BASE_URL =
  "https://gjcenter.gjcs.or.kr/rest/facilities/place_time_state_list";

// 1번 코트 = 25 로 확인됨. 2~12번 코트는 순차적이라고 가정.
// 실제 코드가 다르면 이 배열만 고치면 됩니다.
const COURT_PLACE_CODES: { court: string; placeCode: string }[] = Array.from(
  { length: 12 },
  (_, i) => ({
    court: `${i + 1}번 코트`,
    placeCode: String(25 + i),
  })
);

function toApiDate(date: string): string {
  // "2026-09-04" -> "20260904"
  return date.replaceAll("-", "");
}

interface RawSlot {
  place_nm: string;
  time_nm?: string;
  start_time?: string;
  end_time?: string;
  // "Y" = 예약됨(마감), "N" = 예약 가능, "E" = 휴관일 등 (이 경우 시간 필드가 없음)
  use_yn: "Y" | "N" | "E";
  detail?: string;
}

async function fetchCourtSlots(
  date: string,
  placeCode: string
): Promise<CourtSlot[] | null> {
  const url = new URL(BASE_URL);
  url.searchParams.set("company_code", "GJCS03");
  url.searchParams.set("part_code", "10");
  url.searchParams.set("place_code", placeCode);
  url.searchParams.set("base_date", toApiDate(date));
  url.searchParams.set("rent_type", "1001");
  url.searchParams.set("mem_no", "");
  url.searchParams.set("_", String(Date.now()));

  const res = await fetch(url.toString(), {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) return null;

  const raw: RawSlot[] = await res.json();

  return raw
    .filter((r) => r.start_time && r.end_time) // 휴관일(use_yn:"E") 등 시간 정보 없는 항목 제외
    .map((r) => ({
      venueId: "gwangju-yangbeol",
      courtName: r.place_nm,
      date,
      time: `${r.start_time}-${r.end_time} (${r.time_nm})`,
      startTime: r.start_time,
      endTime: r.end_time,
      available: r.use_yn === "N",
    }));
}

export async function scrapeGwangjuYangbeol(
  anchorDate: string
): Promise<CourtQueryResult> {
  try {
    const now = new Date();
    const bookingWindow = getBookingWindow(now);
    const dates = getWeekDates(anchorDate).filter((d) =>
      isBookable(d, bookingWindow)
    );

    const perDay = await Promise.all(
      dates.map((date) =>
        Promise.all(
          COURT_PLACE_CODES.map((c) => fetchCourtSlots(date, c.placeCode))
        )
      )
    );
    const responses = perDay.flat();

    // 응답은 왔는데 시간대가 없으면 휴무이므로 오류가 아닙니다.
    if (responses.length > 0 && responses.every((r) => r === null)) {
      return {
        venue,
        slots: [],
        status: "error",
        message:
          "코트 데이터를 가져오지 못했어요. place_code 매핑이 잘못됐을 수 있어요.",
      };
    }

    // 오늘 이미 시작한 시간대는 예약할 수 없는 것으로 봅니다.
    const slots = responses.flatMap((r) => r ?? []).map((s) =>
      s.date === bookingWindow.first && s.startTime! <= timeStr(now)
        ? { ...s, available: false }
        : s
    );

    return { venue, slots, status: "ok" };
  } catch (err) {
    return {
      venue,
      slots: [],
      status: "error",
      message: err instanceof Error ? err.message : "알 수 없는 오류",
    };
  }
}
