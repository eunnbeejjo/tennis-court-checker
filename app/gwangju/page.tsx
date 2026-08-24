import type { Metadata } from "next";
import VenueSearch from "@/components/VenueSearch";

export const metadata: Metadata = {
  title: "광주 양벌테니스돔 | 빈 코트 찾기",
};

export default function GwangjuPage() {
  return (
    <div>
      <h1 className="text-lg font-semibold text-neutral-800 mb-1">
        광주 양벌테니스돔
      </h1>
      <p className="text-sm text-neutral-500 mb-5">
        화살표로 한 주씩 이동하면서 날짜 x 시간대 표로 조회해요. 비어있는
        코트만 표시돼요.
      </p>
      <VenueSearch region="광주" weekly />
    </div>
  );
}
