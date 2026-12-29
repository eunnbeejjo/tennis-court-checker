export type VenueId =
  | "gwangju-yangbeol"
  | "yongin-best"
  | "pamir"
  | "yongin-flex"
  | "filkins"
  | "bundang-tc";

export interface Venue {
  id: VenueId;
  name: string;
  shortName: string; // 상단 탭에 쓰는 이름
  reservationUrl: string;
  naverBusinessId?: string; // 네이버 예약으로 운영하는 곳만
  closedOnMonday: boolean;
  courtNote?: string; // 코트 이름만으로 알기 어려울 때 하단에 덧붙이는 설명
}

export interface CourtSlot {
  courtName: string; // 화면에 표시할 짧은 이름. 예: "1", "루프탑"
  date: string; // YYYY-MM-DD
  startTime: string; // 예: "09:00"
  endTime: string; // 예: "11:00"
  available: boolean;
}

export interface CourtQueryResult {
  venue: Venue;
  slots: CourtSlot[];
  status: "ok" | "error";
  message?: string;
}
