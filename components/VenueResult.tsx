import { CourtKind, CourtSlot, Venue } from "@/lib/types";

const KIND_LABEL: Record<CourtKind, string> = {
  indoor: "실내",
  outdoor: "야외",
  unknown: "구분 미확인",
};
const KINDS: CourtKind[] = ["indoor", "outdoor", "unknown"];

// 고른 날짜와 시각에 남은 코트. 코트를 누르면 그 날짜의 예약 페이지가 열립니다.
export default function VenueResult({
  venue,
  slots,
}: {
  venue: Venue;
  slots: CourtSlot[]; // 예약 가능한 것만
}) {
  return (
    <li className="px-3.5 py-2.5">
      <h3 className="text-sm font-bold">{venue.name}</h3>
      {KINDS.map((kind) => {
        const courts = slots
          .filter((s) => s.kind === kind)
          .sort((a, b) =>
            a.courtName.localeCompare(b.courtName, "en", { numeric: true })
          );
        if (courts.length === 0) return null;
        return (
          <div key={kind} className="mt-1.5 flex items-start gap-2">
            <span className="w-8 shrink-0 pt-2 text-xs leading-tight text-neutral-600">
              {KIND_LABEL[kind]}
            </span>
            <ul className="flex flex-wrap gap-1.5">
              {courts.map((s) => (
                <li key={s.itemId}>
                  <a
                    href={`${venue.reservationUrl}/items/${s.itemId}?startDate=${s.date}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${venue.name} ${KIND_LABEL[kind]} ${s.courtName} 예약 페이지, 새 창`}
                    className={`flex h-9 min-w-[2.5rem] items-center justify-center rounded-lg px-2.5 text-sm font-bold tabular-nums transition-colors ${
                      kind === "indoor"
                        ? "bg-court text-white hover:bg-court-dark active:bg-court-dark"
                        : "bg-court-light text-court-dark hover:bg-neutral-200 active:bg-neutral-200"
                    }`}
                  >
                    {s.courtName}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </li>
  );
}
