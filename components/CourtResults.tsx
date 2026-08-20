import { CourtQueryResult } from "@/lib/types";
import WeeklyCourtGrid from "./WeeklyCourtGrid";

function StatusBadge({ status }: { status: CourtQueryResult["status"] }) {
  if (status === "ok")
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-court-light text-court font-medium">
        조회됨
      </span>
    );
  if (status === "not-implemented")
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 font-medium">
        연동 준비중
      </span>
    );
  if (status === "no-scraping")
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500 font-medium">
        직접 확인 필요
      </span>
    );
  return (
    <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-600 font-medium">
      오류
    </span>
  );
}

export default function CourtResults({
  results,
}: {
  results: CourtQueryResult[];
}) {
  if (results.length === 0) return null;

  return (
    <div className="mt-6 flex flex-col gap-4">
      {results.map((r) => (
        <div key={r.venue.id} className="bg-white rounded-xl border p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-neutral-800">{r.venue.name}</h2>
            <StatusBadge status={r.status} />
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">{r.venue.address}</p>

          {r.status !== "ok" && (
            <p className="text-sm text-neutral-500 mt-3">
              {r.message ?? "이 테니스장은 아직 실시간 조회가 준비되지 않았어요."}
              {"  "}
              <a
                href={r.venue.reservationUrl}
                target="_blank"
                rel="noreferrer"
                className="text-court underline"
              >
                예약 사이트에서 직접 확인하기 →
              </a>
            </p>
          )}

          {r.status === "ok" &&
            r.slots.length > 0 &&
            (r.venue.id === "gwangju-yangbeol" ? (
              <WeeklyCourtGrid result={r} />
            ) : (
              <ul className="mt-3 divide-y">
                {[...r.slots]
                  .sort((a, b) => Number(b.available) - Number(a.available))
                  .map((slot, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <span className="text-neutral-700">
                        {slot.courtName}
                      </span>
                      <span className="text-neutral-400">{slot.time}</span>
                      <span
                        className={
                          slot.available
                            ? "text-court font-medium"
                            : "text-neutral-400"
                        }
                      >
                        {slot.available ? "예약 가능" : "마감"}
                      </span>
                    </li>
                  ))}
              </ul>
            ))}
        </div>
      ))}
    </div>
  );
}
