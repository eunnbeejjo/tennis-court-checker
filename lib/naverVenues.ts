// 아직 네이버 예약 ID(businessId)를 몰라서 빈 시간을 못 보여주는 테니스장.
// 예약 페이지 주소(m.booking.naver.com/booking/10/bizes/숫자)를 알게 되면
// lib/venues.ts로 옮기세요.
export const LINK_ONLY_VENUES: { label: string; url: string }[] = [
  {
    label: "테니스센트럴",
    url: "https://m.place.naver.com/place/1568312713",
  },
  { label: "무릉도원", url: mapSearch("무릉도원테니스장 용인") },
];

function mapSearch(query: string): string {
  return `https://map.naver.com/p/search/${encodeURIComponent(query)}`;
}
