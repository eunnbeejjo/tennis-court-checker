"use client";

import { useEffect, useMemo, useState } from "react";
import NaverLinks from "./NaverLinks";
import ReloadButton from "./ReloadButton";
import VenueResult from "./VenueResult";
import WeekNav from "./WeekNav";
import {
  BookingWindow,
  clampDate,
  getBookingWindow,
  getPageDates,
} from "@/lib/booking";
import {
  addDays,
  daysBetween,
  formatDateLabel,
  longDate,
  shortDate,
  timeStr,
  weekdayColor,
  weekdayLabel,
} from "@/lib/date";
import { CourtKind } from "@/lib/types";
import { useAutoRefresh } from "@/lib/useAutoRefresh";
import { usePrivateCourts } from "@/lib/usePrivateCourts";
import { PRIVATE_VENUES } from "@/lib/venues";

const HOURS = Array.from({ length: 16 }, (_, i) => i + 8); // 8시~23시
const DEFAULT_HOUR = 20;

const FILTERS = [
  { id: "all", label: "전체" },
  { id: "indoor", label: "실내" },
  { id: "outdoor", label: "야외" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

function matches(filter: Filter, kind: CourtKind | undefined) {
  return filter === "all" || kind === filter;
}

export default function PrivateBoard({ active }: { active: boolean }) {
  // 사용자가 탭을 눌러야 그려지므로 "오늘"을 바로 계산해도 됩니다.
  const [bookingWindow, setBookingWindow] = useState<BookingWindow>(() =>
    getBookingWindow(PRIVATE_VENUES[0])
  );
  const [startDate, setStartDate] = useState(bookingWindow.first);
  // 오늘 20시가 이미 지났으면 내일부터 보여줍니다.
  const [date, setDate] = useState(() =>
    timeStr() >= `${DEFAULT_HOUR}:00`
      ? addDays(bookingWindow.first, 1)
      : bookingWindow.first
  );
  const [hour, setHour] = useState(DEFAULT_HOUR);
  const [filter, setFilter] = useState<Filter>("all");
  const { results, loading, fetchedAt, reload } = usePrivateCourts(startDate);

  const dates = getPageDates(PRIVATE_VENUES[0], startDate);

  const selectDate = (next: string) => {
    setDate(next);
    // 보고 있는 7일 밖이면 그 날짜가 들어 있는 7일로 옮깁니다.
    const weeks = Math.floor(daysBetween(startDate, next) / 7);
    if (weeks !== 0) {
      setStartDate(clampDate(addDays(startDate, weeks * 7), bookingWindow));
    }
  };

  useAutoRefresh({
    active,
    fetchedAt,
    reload,
    onResume: () => {
      const current = getBookingWindow(PRIVATE_VENUES[0]);
      setBookingWindow(current);
      setStartDate((d) => clampDate(d, current));
      setDate((d) => clampDate(d, current));
    },
  });

  // 고른 날짜의 예약 가능한 코트 (실내/야외 선택 반영)
  const openSlots = useMemo(
    () =>
      PRIVATE_VENUES.map((venue) => ({
        venue,
        result: results[venue.id],
        slots: (results[venue.id]?.slots ?? []).filter(
          (s) => s.available && s.date === date && matches(filter, s.kind)
        ),
      })),
    [results, date, filter]
  );
  const hourOf = (time: string) => Number(time.slice(0, 2));
  const openHours = new Set(
    openSlots.flatMap(({ slots }) => slots.map((s) => hourOf(s.startTime)))
  );

  const rows = openSlots.map((row) => ({
    ...row,
    slots: row.slots.filter((s) => hourOf(s.startTime) === hour),
  }));
  const withCourts = rows.filter((r) => r.slots.length > 0);
  const empty = rows.filter(
    (r) => r.result?.status === "ok" && r.slots.length === 0
  );
  const failed = rows.filter((r) => r.result?.status === "error");

  return (
    <>
      <WeekNav
        selectedDate={date}
        weekDates={dates}
        bookingWindow={bookingWindow}
        onDateChange={selectDate}
        onToday={() => {
          setStartDate(bookingWindow.first);
          setDate(bookingWindow.first);
        }}
      />

      <div role="group" aria-label="날짜 선택" className="mt-1.5 grid grid-cols-7 gap-1">
        {dates.map((d) => {
          const selected = d === date;
          return (
            <button
              key={d}
              type="button"
              aria-pressed={selected}
              aria-label={formatDateLabel(d)}
              onClick={() => setDate(d)}
              className={`h-12 rounded-lg border text-xs leading-tight transition-colors ${
                selected
                  ? "border-court-dark bg-court-dark text-white"
                  : `border-neutral-200 bg-white active:bg-court-light ${weekdayColor(d)}`
              }`}
            >
              <span className="block">
                {d === bookingWindow.first ? "오늘" : weekdayLabel(d)}
              </span>
              <span className="block text-[13px] font-bold tabular-nums">
                {shortDate(d)}
              </span>
            </button>
          );
        })}
      </div>

      {/* 회색 시각은 여섯 곳 모두 남은 코트가 없는 시각입니다. */}
      <div role="group" aria-label="시작 시각 선택" className="mt-2 grid grid-cols-8 gap-1">
        {HOURS.map((h) => {
          const selected = h === hour;
          const none = !loading && !openHours.has(h);
          return (
            <button
              key={h}
              type="button"
              aria-pressed={selected}
              aria-label={`${h}시${none ? ", 남은 코트 없음" : ""}`}
              onClick={() => setHour(h)}
              className={`h-9 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                selected
                  ? "border-court-dark bg-court-dark text-white"
                  : none
                    ? "border-transparent bg-neutral-100 text-neutral-400"
                    : "border-neutral-200 bg-white text-neutral-900 active:bg-court-light"
              }`}
            >
              {h}시
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="mr-auto">
          <h2 className="text-base font-bold leading-tight">
            {longDate(date)}({weekdayLabel(date)}) {hour}시
          </h2>
          <p role="status" className="text-xs tabular-nums text-neutral-600">
            {loading || !fetchedAt ? "조회 중" : `${timeStr(fetchedAt)} 기준 남은 코트`}
          </p>
        </div>
        <div
          role="group"
          aria-label="실내 야외 선택"
          className="flex rounded-lg bg-neutral-200 p-0.5"
        >
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`h-8 rounded-md px-2.5 text-xs font-semibold transition-colors ${
                filter === id
                  ? "bg-white text-court-dark shadow-sm"
                  : "text-neutral-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <ReloadButton loading={loading} onClick={reload} />
      </div>

      <div className="mt-1.5 rounded-2xl border border-neutral-200 bg-white">
        <ul className="divide-y divide-neutral-200">
          {withCourts.map(({ venue, slots }) => (
            <VenueResult key={venue.id} venue={venue} slots={slots} />
          ))}
          {loading && (
            <li className="p-3.5" aria-hidden>
              <div className="h-4 w-20 animate-pulse rounded bg-neutral-100" />
              <div className="mt-2 h-9 animate-pulse rounded-lg bg-neutral-100" />
            </li>
          )}
          {!loading && withCourts.length === 0 && failed.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-neutral-600">
              이 시간에는 남은 코트가 없어요.
            </li>
          )}
          {withCourts.length > 0 && empty.length > 0 && (
            <li className="px-3.5 py-2.5 text-xs text-neutral-600">
              남은 코트 없음: {empty.map((r) => r.venue.name).join(", ")}
            </li>
          )}
          {failed.length > 0 && (
            <li role="alert" className="px-3.5 py-2.5 text-xs text-red-700">
              조회 실패: {failed.map((r) => r.venue.name).join(", ")}. 새로고침하거나
              네이버에서 확인해주세요.
            </li>
          )}
        </ul>
      </div>

      <p className="pt-2 text-center text-[11px] text-neutral-500">
        코트를 누르면 네이버 예약 페이지가 열려요
      </p>
      <NaverLinks />
    </>
  );
}
