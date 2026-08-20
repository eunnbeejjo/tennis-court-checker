import Link from "next/link";

const DESTINATIONS = [
  {
    href: "/yongin",
    title: "용인시립테니스장",
    description: "시설별 월단위 접수중 / 접수마감 현황을 조회해요.",
  },
  {
    href: "/gwangju",
    title: "광주 양벌테니스돔",
    description:
      "선택한 날짜가 속한 한 주(월~일)를 날짜 x 시간대 표로, 비어있는 코트만 보여줘요.",
  },
];

export default function Home() {
  return (
    <div>
      <p className="text-sm text-neutral-500 mb-5">
        왼쪽 메뉴 또는 아래에서 조회할 테니스장을 선택하세요.
      </p>
      <div className="flex flex-col gap-3">
        {DESTINATIONS.map((d) => (
          <Link
            key={d.href}
            href={d.href}
            className="group bg-white rounded-xl border p-5 flex items-center justify-between hover:border-court transition"
          >
            <div>
              <h2 className="font-semibold text-neutral-800 group-hover:text-court">
                {d.title}
              </h2>
              <p className="text-sm text-neutral-400 mt-0.5">
                {d.description}
              </p>
            </div>
            <span className="text-neutral-300 group-hover:text-court">
              →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
