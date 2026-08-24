"use client";

import { useCallback, useEffect, useState } from "react";
import SearchForm from "./SearchForm";
import WeekNav from "./WeekNav";
import CourtResults from "./CourtResults";
import { CourtQueryResult } from "@/lib/types";
import { addDays, todayStr } from "@/lib/date";

interface Props {
  region: string; // venues.ts의 Venue.region 값 (예: "용인", "광주")
  dateLabel?: string;
  submitLabel?: string;
  // true면 날짜 입력 대신 이전/다음 주 화살표로 이동하고, 이동할 때마다 자동 조회해요.
  weekly?: boolean;
}

export default function VenueSearch({
  region,
  dateLabel,
  submitLabel,
  weekly = false,
}: Props) {
  const [results, setResults] = useState<CourtQueryResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [anchorDate, setAnchorDate] = useState(todayStr());

  const fetchDate = useCallback(
    async (date: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/courts?date=${date}&region=${encodeURIComponent(region)}`
        );
        if (!res.ok) throw new Error("조회에 실패했습니다.");
        const data = await res.json();
        setResults(data.results);
      } catch (e) {
        setError(e instanceof Error ? e.message : "알 수 없는 오류");
      } finally {
        setLoading(false);
      }
    },
    [region]
  );

  useEffect(() => {
    if (weekly) fetchDate(anchorDate);
    // anchorDate가 바뀔 때(주 이동)마다 자동 조회 — weekly/fetchDate는 이 컴포넌트
    // 인스턴스 안에서 바뀌지 않으므로 의존성에서 뺐어요.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchorDate]);

  if (weekly) {
    return (
      <>
        <WeekNav
          anchorDate={anchorDate}
          loading={loading}
          onPrev={() => setAnchorDate((d) => addDays(d, -7))}
          onNext={() => setAnchorDate((d) => addDays(d, 7))}
          onDateChange={setAnchorDate}
        />
        {error && <p className="text-sm text-red-500 mt-4">{error}</p>}
        <CourtResults results={results} />
      </>
    );
  }

  return (
    <>
      <SearchForm
        onSearch={({ date }) => fetchDate(date)}
        loading={loading}
        dateLabel={dateLabel}
        submitLabel={submitLabel}
      />
      {error && <p className="text-sm text-red-500 mt-4">{error}</p>}
      <CourtResults results={results} />
    </>
  );
}
