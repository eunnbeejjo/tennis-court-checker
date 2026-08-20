import { Venue } from "./types";

// 지금은 2곳만 실서비스 대상. 나중에 테니스장이 늘어나면
// 이 배열을 DB(Supabase 등)로 옮기면 됩니다.
//
// 성남시립테니스장(res.isdc.co.kr)은 제외했습니다:
// WAF가 비정상 접근으로 판단해 계정/세션을 반복적으로 차단해서
// 안정적인 실시간 조회가 어렵다고 판단, 사용자 결정으로 지원 중단.
// 필요하면 lib/venues-disabled.ts 참고해서 다시 살릴 수 있어요.
export const VENUES: Venue[] = [
  {
    id: "yongin",
    name: "용인시립테니스장",
    region: "용인",
    address: "경기도 용인시 처인구 명지로 116 (남동)",
    lat: 37.2019,
    lng: 127.1917,
    reservationUrl: "https://publicsports.yongin.go.kr",
    // 확인 결과: 접수기간/이용기간 단위로 시설이 열리고, 그 안에서
    // 선착순으로 신청하는 방식에 가까워 보임. 실시간 "시간대별 슬롯"인지는
    // 로그인 후 캘린더를 봐야 확정 가능 -> 우선 monthly-application으로 표시
    bookingType: "monthly-application",
  },
  {
    id: "gwangju-yangbeol",
    name: "광주 양벌테니스돔",
    region: "광주",
    address: "경기도 광주시 양벌동",
    lat: 37.4098,
    lng: 127.2947,
    reservationUrl: "https://www.gjcs.or.kr/Yangbeol/facilities",
    // gjcenter.gjcs.or.kr의 캘린더 JSON API를 직접 호출해서
    // 코트/시간대별 예약 가능 여부를 그대로 가져옵니다.
    bookingType: "slot",
  },
];
