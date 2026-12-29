import {
  BookingWindow,
  getBookingWindow,
  getPageDates,
  isBookable,
} from "../booking";
import { addDays, timeStr } from "../date";
import { CourtKind, CourtQueryResult, CourtSlot, Venue } from "../types";

/**
 * 네이버 예약 (m.booking.naver.com)
 *
 * 예약 화면이 쓰는 내부 GraphQL을 호출합니다. 공식 공개 API가 아니라서 언제든
 * 바뀌거나 막힐 수 있고, 네이버는 robots.txt로 자동 수집을 원하지 않는다고
 * 밝히고 있습니다. 그래서 다음을 지킵니다.
 * - 사용자가 화면을 열거나 새로고침할 때만 조회 (주기적 호출 금지)
 * - 같은 조회는 잠시 저장해 두고 재사용
 * - 실패하거나 거절당하면 재시도나 우회 없이 오류로 표시
 */
const GRAPHQL_URL = "https://m.booking.naver.com/graphql";
const BUSINESS_TYPE_ID = 10;
const ITEMS_TTL_MS = 10 * 60 * 1000;
const SCHEDULE_TTL_MS = 60 * 1000;

const ITEMS_QUERY = `query bizItems($input: BizItemsParams) {
  bizItems(input: $input) { bizItemId name isClosedBooking bookableSettingJson }
}`;

const SCHEDULE_QUERY = `query hourlySchedule($scheduleParams: ScheduleParams) {
  schedule(input: $scheduleParams) {
    bizItemSchedule {
      hourly {
        unitStartTime duration unitStock unitBookingCount
        isBusinessDay isSaleDay isUnitBusinessDay isUnitSaleDay
      }
    }
  }
}`;

interface BizItem {
  bizItemId: string;
  name: string;
  isClosedBooking: boolean;
  bookableSettingJson: { isPaused?: boolean; isOpened?: boolean } | null;
}

interface HourlyUnit {
  unitStartTime: string; // "2027-01-05 06:00:00"
  duration: number; // 분
  unitStock: number;
  unitBookingCount: number;
  isBusinessDay: boolean;
  isSaleDay: boolean;
  isUnitBusinessDay: boolean;
  isUnitSaleDay: boolean;
}

const cache = new Map<string, { expires: number; value: Promise<unknown> }>();

function cached<T>(key: string, ttl: number, load: () => Promise<T>) {
  const now = Date.now();
  for (const [k, entry] of cache) if (entry.expires <= now) cache.delete(k);
  const hit = cache.get(key);
  if (hit) return hit.value as Promise<T>;
  const value = load();
  cache.set(key, { expires: now + ttl, value });
  value.catch(() => cache.delete(key));
  return value;
}

async function graphql<T>(
  operationName: string,
  query: string,
  variables: object
): Promise<T> {
  const res = await fetch(`${GRAPHQL_URL}?opName=${operationName}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ operationName, query, variables }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`네이버 응답 오류 (HTTP ${res.status})`);
  const json = await res.json();
  if (json.errors || !json.data) throw new Error("네이버 응답 형식 오류");
  return json.data;
}

function fetchItems(businessId: string): Promise<BizItem[]> {
  return cached(`items:${businessId}`, ITEMS_TTL_MS, async () => {
    const data = await graphql<{ bizItems: BizItem[] | null }>(
      "bizItems",
      ITEMS_QUERY,
      { input: { businessId, lang: "ko", projections: "RESOURCE" } }
    );
    if (!data.bizItems) throw new Error("네이버 코트 목록 없음");
    return data.bizItems;
  });
}

function fetchHourly(
  businessId: string,
  bizItemId: string,
  from: string,
  to: string
): Promise<HourlyUnit[]> {
  const key = `schedule:${bizItemId}:${from}:${to}`;
  return cached(key, SCHEDULE_TTL_MS, async () => {
    const data = await graphql<{
      schedule: { bizItemSchedule: { hourly: HourlyUnit[] | null } | null } | null;
    }>("hourlySchedule", SCHEDULE_QUERY, {
      scheduleParams: {
        businessId,
        businessTypeId: BUSINESS_TYPE_ID,
        bizItemId,
        startDateTime: `${from}T00:00:00+09:00`,
        // 마지막 날은 응답에서 빠지므로 하루 뒤까지 요청합니다.
        endDateTime: `${addDays(to, 1)}T00:00:00+09:00`,
      },
    });
    const schedule = data.schedule?.bizItemSchedule;
    if (!schedule) throw new Error("네이버 시간표 없음");
    return schedule.hourly ?? [];
  });
}

// "12월 실내 1층 단독 하드 코트"처럼 달마다 상품이 따로인 곳이 있습니다.
function itemMonth(name: string): number | null {
  const m = name.match(/(\d{1,2})월/);
  return m ? Number(m[1]) : null;
}

// "실내 1층 단독 하드 코트" -> "1층", "1월 야외코트 1번 잔디코트" -> "1",
// "*실외코트 A" -> "A". 실내/야외는 따로 표시하므로 이름에서 뺍니다.
function shortCourtName(name: string): string {
  if (name.includes("루프탑")) return "루프탑";
  const short = name
    .replace(/\d{1,2}월/g, "")
    .replace(
      /테니스(클럽|장|코트)?|코트|실내|실외|야외|단독|하드|잔디|대관|예약/g,
      ""
    )
    .replace(/(\d+)번/g, "$1")
    .replace(/[\s()[\]*]/g, "");
  return short || "1면";
}

function courtKind(itemName: string, courtName: string, venue: Venue): CourtKind {
  if (/야외|실외|루프탑/.test(itemName)) return "outdoor";
  if (itemName.includes("실내")) return "indoor";
  return venue.courtKinds?.[courtName] ?? venue.courtKinds?.["*"] ?? "unknown";
}

function isCourtItem(item: BizItem): boolean {
  return (
    !/레슨|체험|이용권|회원권|볼머신/.test(item.name) &&
    !item.isClosedBooking &&
    !item.bookableSettingJson?.isPaused &&
    item.bookableSettingJson?.isOpened !== false
  );
}

function endTime(start: string, minutes: number): string {
  const [h, m] = start.split(":").map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function toSlot(
  unit: HourlyUnit,
  court: Pick<CourtSlot, "courtName" | "kind" | "itemId">,
  window: BookingWindow,
  now: string
): CourtSlot {
  const date = unit.unitStartTime.slice(0, 10);
  const startTime = unit.unitStartTime.slice(11, 16);
  const started = date === window.first && startTime <= now;
  return {
    ...court,
    date,
    startTime,
    endTime: endTime(startTime, unit.duration),
    available:
      !started &&
      unit.isSaleDay &&
      unit.isUnitSaleDay &&
      unit.unitStock > unit.unitBookingCount,
  };
}

export async function scrapeNaver(
  venue: Venue,
  anchorDate: string
): Promise<CourtQueryResult> {
  try {
    const businessId = venue.naverBusinessId!;
    const now = new Date();
    const window = getBookingWindow(venue, now);
    const dates = getPageDates(venue, anchorDate).filter((d) =>
      isBookable(d, window)
    );
    if (dates.length === 0) return { venue, slots: [], status: "ok" };

    const items = (await fetchItems(businessId)).filter(isCourtItem);
    const perItem = await Promise.all(
      items.map(async (item) => {
        const month = itemMonth(item.name);
        const own = dates.filter(
          (d) => month === null || Number(d.slice(5, 7)) === month
        );
        if (own.length === 0) return [];
        const units = await fetchHourly(
          businessId,
          item.bizItemId,
          own[0],
          own[own.length - 1]
        );
        const courtName = shortCourtName(item.name);
        const court = {
          courtName,
          kind: courtKind(item.name, courtName, venue),
          itemId: item.bizItemId,
        };
        return units
          .filter(
            (u) =>
              u.isBusinessDay &&
              u.isUnitBusinessDay &&
              own.includes(u.unitStartTime.slice(0, 10))
          )
          .map((u) => toSlot(u, court, window, timeStr(now)));
      })
    );
    return { venue, slots: perItem.flat(), status: "ok" };
  } catch (err) {
    console.error(`[naver] ${venue.id}`, err);
    return {
      venue,
      slots: [],
      status: "error",
      message: err instanceof Error ? err.message : "알 수 없는 오류",
    };
  }
}
