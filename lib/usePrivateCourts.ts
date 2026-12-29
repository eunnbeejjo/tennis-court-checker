"use client";

import { useCallback, useEffect, useState } from "react";
import { CourtQueryResult, VenueId } from "./types";
import { PRIVATE_VENUES } from "./venues";

type Results = Partial<Record<VenueId, CourtQueryResult>>;

// 사설코트 전체를 startDate부터 7일치 조회합니다. 먼저 온 곳부터 보여줍니다.
export function usePrivateCourts(startDate: string | null) {
  const [results, setResults] = useState<Results>({});
  const [loading, setLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!startDate) return;
    const controller = new AbortController();
    const { signal } = controller;
    setResults({});
    setLoading(true);

    Promise.all(
      PRIVATE_VENUES.map(async (venue) => {
        let result: CourtQueryResult = { venue, slots: [], status: "error" };
        try {
          const res = await fetch(
            `/api/courts?date=${startDate}&venue=${venue.id}`,
            { signal }
          );
          if (res.ok) result = (await res.json()).result;
        } catch (e) {
          if (!signal.aborted) console.error(e);
        }
        if (!signal.aborted) setResults((r) => ({ ...r, [venue.id]: result }));
      })
    ).then(() => {
      if (signal.aborted) return;
      setLoading(false);
      setFetchedAt(new Date());
    });

    return () => controller.abort();
  }, [startDate, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  return { results, loading, fetchedAt, reload };
}
