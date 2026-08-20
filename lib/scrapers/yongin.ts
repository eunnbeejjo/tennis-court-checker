import * as cheerio from "cheerio";
import { CourtQueryResult, CourtSlot } from "../types";
import { VENUES } from "../venues";

const venue = VENUES.find((v) => v.id === "yongin")!;

/**
 * 용인시 공공체육시설 통합예약 시스템에서 테니스장 시설 목록/접수 상태를 가져옵니다.
 *
 * 확인된 사실:
 * - 시설 상세 페이지(selectFcltyRceptResveViewU.do)는 로그인 없이도 열림
 * - 페이지에 "접수중" / "접수마감" 같은 뱃지와 접수기간·이용기간이 표시됨
 * - 다만 이건 "이 시설을 이번 접수기간에 신청할 수 있는지"이지,
 *   사용자가 원하는 정확한 "몇 시~몇 시 슬롯이 비어있는지"와는 다를 수 있음
 * - 시간대별 실제 예약 캘린더는 로그인 후 확인이 필요해 보여서, 이 부분은
 *   아직 not-implemented로 남겨둠 (직접 로그인 계정으로 캘린더 페이지 구조를
 *   확인한 뒤 이어서 구현 필요)
 *
 * TODO: 로그인 세션을 통해 실제 캘린더(시간대별 예약가능 여부) HTML/API 확인 후
 *       parseSlotCalendar() 구현
 */
export async function scrapeYongin(date: string): Promise<CourtQueryResult> {
  try {
    const listUrl =
      "https://publicsports.yongin.go.kr/publicsports/sports/selectFcltyRceptResveListU.do?key=4292&searchResveType=GNRLRESVE&";

    const res = await fetch(listUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      // 매번 최신 데이터를 가져오기 위해 캐시하지 않음
      cache: "no-store",
    });

    if (!res.ok) {
      return {
        venue,
        slots: [],
        status: "error",
        message: `용인시 사이트 응답 오류 (HTTP ${res.status})`,
      };
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    // 실제 셀렉터는 배포 전 브라우저 개발자도구로 검증 필요.
    // 여기서는 "테니스"가 포함된 시설 카드만 추려서 접수 상태 텍스트를 읽어옵니다.
    const facilities: { name: string; statusText: string }[] = [];

    $("a, li, div").each((_, el) => {
      const text = $(el).text().trim();
      if (text.includes("테니스") && text.length < 60) {
        const statusText = text.includes("접수마감")
          ? "접수마감"
          : text.includes("접수중")
          ? "접수중"
          : "";
        if (statusText) {
          facilities.push({ name: text, statusText });
        }
      }
    });

    if (facilities.length === 0) {
      return {
        venue,
        slots: [],
        status: "not-implemented",
        message:
          "시설 목록 파싱에 실패했습니다. 사이트 구조가 예상과 다를 수 있어 셀렉터 재확인이 필요합니다.",
      };
    }

    // 지금은 "접수중" = 신청 가능한 시설이 있다 정도의 신호만 제공.
    // 실제 시간대별 슬롯 정보는 아직 없으므로 courtName만 채우고
    // time은 안내 문구로 대체합니다.
    const slots: CourtSlot[] = facilities.map((f) => ({
      venueId: "yongin",
      courtName: f.name,
      date,
      time: "월단위 접수 (상세는 사이트 확인)",
      available: f.statusText === "접수중",
    }));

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
