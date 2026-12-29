import { Venue, VenueId } from "./types";

// 성남시립테니스장(res.isdc.co.kr)은 WAF가 계정/세션을 반복 차단해서 제외했습니다.
export const DOME: Venue = {
  id: "gwangju-yangbeol",
  name: "광주 양벌테니스돔",
  reservationUrl: "https://www.gjcs.or.kr/Yangbeol/facilities",
  closedOnMonday: true,
};

export const PRIVATE_VENUES: Venue[] = [
  naverVenue("yongin-best", "용인베스트", "1128841"),
  naverVenue("pamir", "파미르", "1376902", { "*": "indoor" }),
  naverVenue("yongin-flex", "용인플렉스", "1595608"),
  naverVenue("filkins", "필킨스", "1020094"),
  naverVenue("bundang-tc", "분당테니스클럽", "1766942", { 분당: "indoor" }),
  naverVenue("iam-tennis", "아이엠테니스", "1666657"),
];

// businessId는 예약 페이지 주소(m.booking.naver.com/booking/10/bizes/숫자)의 숫자입니다.
function naverVenue(
  id: VenueId,
  name: string,
  businessId: string,
  courtKinds?: Venue["courtKinds"]
): Venue {
  return {
    id,
    name,
    reservationUrl: `https://m.booking.naver.com/booking/10/bizes/${businessId}`,
    closedOnMonday: false,
    naverBusinessId: businessId,
    courtKinds,
  };
}

export function getVenue(id: string): Venue | undefined {
  return [DOME, ...PRIVATE_VENUES].find((v) => v.id === id);
}
