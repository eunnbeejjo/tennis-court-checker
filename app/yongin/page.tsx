import type { Metadata } from "next";
import VenueSearch from "@/components/VenueSearch";

export const metadata: Metadata = {
  title: "용인시립테니스장 | 빈 코트 찾기",
};

export default function YonginPage() {
  return (
    <div>
      <h1 className="text-lg font-semibold text-neutral-800 mb-1">
        용인시립테니스장
      </h1>
      <p className="text-sm text-neutral-500 mb-5">
        월단위 선착순 접수 방식이라 시간대별 빈 코트가 아닌, 시설별
        접수중/접수마감 상태를 보여줘요.
      </p>
      <VenueSearch
        region="용인"
        dateLabel="날짜"
        submitLabel="접수 현황 조회"
      />
    </div>
  );
}
