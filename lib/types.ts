export type VenueId =
  | "gwangju-yangbeol"
  | "yongin-best"
  | "pamir"
  | "yongin-flex"
  | "filkins"
  | "bundang-tc"
  | "iam-tennis";

export type CourtKind = "indoor" | "outdoor" | "unknown";

export interface Venue {
  id: VenueId;
  name: string;
  reservationUrl: string;
  closedOnMonday: boolean;
  naverBusinessId?: string; // 네이버 예약으로 운영하는 곳만
  // 상품 이름에 실내/야외가 안 적힌 코트의 구분. 키는 화면에 쓰는 코트 이름, "*"는 전부
  courtKinds?: Record<string, CourtKind>;
}

export interface CourtSlot {
  courtName: string; // 화면에 표시할 짧은 이름. 예: "1", "루프탑"
  date: string; // YYYY-MM-DD
  startTime: string; // 예: "09:00"
  endTime: string; // 예: "11:00"
  available: boolean;
  kind?: CourtKind;
  itemId?: string; // 네이버 예약 상품 번호
}

export interface CourtQueryResult {
  venue: Venue;
  slots: CourtSlot[];
  status: "ok" | "error";
  message?: string;
}
