import { Venue, VenueId } from "./types";

// 성남시립테니스장(res.isdc.co.kr)은 WAF가 계정/세션을 반복 차단해서 제외했습니다.
export const VENUES: Venue[] = [
  {
    id: "gwangju-yangbeol",
    name: "광주 양벌테니스돔",
    shortName: "광주돔",
    reservationUrl: "https://www.gjcs.or.kr/Yangbeol/facilities",
    closedOnMonday: true,
  },
  {
    ...naverVenue("yongin-best", "용인베스트테니스", "용인베스트", "1128841"),
    courtNote: "1~4 실내, A~D 실외",
  },
  naverVenue("pamir", "파미르 테니스장", "파미르", "1376902"),
  naverVenue("yongin-flex", "용인플렉스테니스", "용인플렉스", "1595608"),
  naverVenue("filkins", "필킨스 테니스장", "필킨스", "1020094"),
  naverVenue("bundang-tc", "분당테니스클럽", "분당TC", "1766942"),
];

// businessId는 예약 페이지 주소(m.booking.naver.com/booking/10/bizes/숫자)의 숫자입니다.
function naverVenue(
  id: VenueId,
  name: string,
  shortName: string,
  businessId: string
): Venue {
  return {
    id,
    name,
    shortName,
    reservationUrl: `https://m.booking.naver.com/booking/10/bizes/${businessId}`,
    naverBusinessId: businessId,
    closedOnMonday: false,
  };
}

export function getVenue(id: string): Venue | undefined {
  return VENUES.find((v) => v.id === id);
}
