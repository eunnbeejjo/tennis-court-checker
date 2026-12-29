"use client";

import { useCallback, useEffect, useState } from "react";
import { CourtQueryResult } from "./types";

// 한 테니스장의 현황을 조회합니다. date가 바뀔 때만 자동으로 다시 조회하고,
// date가 null이면(아직 날짜를 모르면) 조회하지 않아요.
export function useCourts(region: string, date: string | null) {
  const [result, setResult] = useState<CourtQueryResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchedAt, setFetchedAt] = useState<Date | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!date) return;
    const controller = new AbortController();
    setLoading(true);
    // 이전 주의 결과가 새 날짜 아래에 남아 보이지 않도록 비웁니다.
    setResult(null);

    (async () => {
      try {
        const res = await fetch(
          `/api/courts?date=${date}&region=${encodeURIComponent(region)}`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: { results: CourtQueryResult[] } = await res.json();
        if (controller.signal.aborted) return;
        setResult(data.results[0] ?? null);
        setFetchedAt(new Date());
      } catch (e) {
        if (controller.signal.aborted) return;
        console.error(e);
      }
      setLoading(false);
    })();

    return () => controller.abort();
  }, [region, date, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // 조회가 끝났는데 result가 null이면 조회 실패입니다.
  return { result, loading, fetchedAt, reload };
}
