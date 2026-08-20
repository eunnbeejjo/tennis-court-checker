"use client";

import { useState } from "react";
import SearchForm from "./SearchForm";
import CourtResults from "./CourtResults";
import { CourtQueryResult } from "@/lib/types";

interface Props {
  region: string; // venues.ts의 Venue.region 값 (예: "용인", "광주")
  dateLabel?: string;
  submitLabel?: string;
}

export default function VenueSearch({ region, dateLabel, submitLabel }: Props) {
  const [results, setResults] = useState<CourtQueryResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch({ date }: { date: string }) {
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
  }

  return (
    <>
      <SearchForm
        onSearch={handleSearch}
        loading={loading}
        dateLabel={dateLabel}
        submitLabel={submitLabel}
      />
      {error && <p className="text-sm text-red-500 mt-4">{error}</p>}
      <CourtResults results={results} />
    </>
  );
}
