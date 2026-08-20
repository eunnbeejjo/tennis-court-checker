"use client";

import { useState } from "react";

interface Props {
  onSearch: (params: { date: string }) => void;
  loading: boolean;
  dateLabel?: string;
  submitLabel?: string;
}

function todayStr() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function SearchForm({
  onSearch,
  loading,
  dateLabel = "날짜",
  submitLabel = "조회",
}: Props) {
  const [date, setDate] = useState(todayStr());

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch({ date });
      }}
      className="bg-white rounded-xl border p-5 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-neutral-700">
          {dateLabel}
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-court"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-1 bg-court text-white rounded-lg py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "조회 중..." : submitLabel}
      </button>
    </form>
  );
}
