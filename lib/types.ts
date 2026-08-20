export type VenueId = "yongin" | "gwangju-yangbeol";

export interface Venue {
  id: VenueId;
  name: string;
  region: string; // 지역 필터용 (예: "용인", "성남", "광주")
  address: string;
  lat: number;
  lng: number;
  reservationUrl: string;
  // 이 테니스장이 실제로 "시간대별 슬롯 예약"인지, "월단위 선착순 접수"인지
  // -> UI에 안내 문구를 다르게 보여주기 위함
  bookingType:
    | "slot"
    | "monthly-application"
    | "unknown"
    | "no-scraping-robots-disallowed";
}

export interface CourtSlot {
  venueId: VenueId;
  courtName: string; // 예: "1코트", "A코트"
  date: string; // YYYY-MM-DD
  time: string; // 예: "09:00-11:00"
  startTime?: string; // 예: "09:00" (주간 표 렌더링용, 있으면 사용)
  endTime?: string; // 예: "11:00"
  available: boolean;
}

export interface CourtQueryResult {
  venue: Venue;
  slots: CourtSlot[];
  // 스크래핑이 아직 미구현/실패한 경우, 혹은 정책상 스크래핑을 하지 않는
  // 경우(robots.txt 등)를 명시적으로 표시
  status: "ok" | "not-implemented" | "no-scraping" | "error";
  message?: string;
}
