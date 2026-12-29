"use client";

import { useEffect, useMemo, useState } from "react";
import VenueTabs from "./VenueTabs";
import WeekNav from "./WeekNav";
import FavoritePanel from "./FavoritePanel";
import SlotTable from "./SlotTable";
import LoadFailed from "./LoadFailed";
import {
  BookingWindow,
  clampDate,
  defaultDate,
  getBookingWindow,
  isBookable,
} from "@/lib/booking";
import { getWeekDates } from "@/lib/date";
import { buildWeekSchedule } from "@/lib/schedule";
import { Venue } from "@/lib/types";
import { useCourts } from "@/lib/useCourts";
import { VENUES } from "@/lib/venues";

// 홈 화면 앱은 닫아도 이전 화면이 남아 있어서, 이 시간이 지난 뒤 다시 열면
// 새로 조회합니다. 화면이 열려 있는 동안 반복 조회하지는 않아요.
const STALE_MS = 10 * 60 * 1000;

// 평일에 주로 보는 시간. 맨 위에 따로 크게 보여줍니다.
const WEEKDAY_FAVORITE = "20:00";

// 월요일부터 시작하는 한 주에서의 위치
const WEEKEND = [5, 6];

function pick<T>(items: T[], indexes: number[]): T[] {
  return indexes.map((i) => items[i]);
}

export default function WeeklyCourts() {
  const [venue, setVenue] = useState<Venue>(VENUES[0]);
  // 페이지가 빌드 시점에 정적 생성되므로, "오늘"은 브라우저에서 정해야 합니다.
  const [bookingWindow, setBookingWindow] = useState<BookingWindow | null>(
    null
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  useEffect(() => {
    // 보던 주를 유지하면서, 테니스장마다 다른 예약 가능 기간에 맞춥니다.
    const current = getBookingWindow(venue);
    setBookingWindow(current);
    setSelectedDate((d) =>
      d ? clampDate(d, current) : defaultDate(venue, current)
    );
  }, [venue]);

  const weekDates = useMemo(
    () => (selectedDate ? getWeekDates(selectedDate) : null),
    [selectedDate]
  );
  // 월요일을 기준으로 조회해서, 같은 주 안에서 날짜만 바꿀 때는 재요청하지 않습니다.
  const monday = weekDates?.[0] ?? null;
  const courts = useCourts(venue.id, monday);
  const { fetchedAt, reload } = courts;
  // 테니스장을 바꾼 직후 이전 테니스장의 결과가 비치지 않게 합니다.
  const stale = courts.result !== null && courts.result.venue.id !== venue.id;
  const result = stale ? null : courts.result;
  const loading = courts.loading || stale;

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      // 날짜가 바뀌었거나 다음 달 예약이 열렸을 수 있습니다.
      const current = getBookingWindow(venue);
      setBookingWindow(current);
      setSelectedDate((d) =>
        d && d >= current.first ? clampDate(d, current) : defaultDate(venue, current)
      );
      if (fetchedAt && Date.now() - fetchedAt.getTime() > STALE_MS) reload();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [venue, fetchedAt, reload]);

  const failed = !loading && result?.status !== "ok";
  const schedule = useMemo(
    () =>
      !loading && result?.status === "ok" && weekDates
        ? buildWeekSchedule(result.slots, weekDates)
        : null,
    [loading, result, weekDates]
  );

  // 월요일이 정기 휴무인 곳은 빼고, 예외로 운영하는 주에만 넣습니다.
  const mondayOpen =
    !venue.closedOnMonday || (schedule?.days[0].rows.length ?? 0) > 0;
  // 지난 날짜와 아직 예약이 열리지 않은 날짜는 보여주지 않아요.
  const visible = (indexes: number[]) =>
    indexes.filter(
      (i) =>
        weekDates && bookingWindow && isBookable(weekDates[i], bookingWindow)
    );
  const weekdays = visible(mondayOpen ? [0, 1, 2, 3, 4] : [1, 2, 3, 4]);
  const weekend = visible(WEEKEND);
  const courtCount = schedule?.courts.length ?? 0;

  return (
    <>
      <VenueTabs selected={venue} onSelect={setVenue} />
      <header className="flex items-center gap-2 pb-1">
        <div className="mr-auto">
          <h1 className="text-base font-bold leading-tight">
            {venue.name}
          </h1>
          <p className="text-xs tabular-nums text-neutral-600" role="status">
            {failed
              ? "조회 실패"
              : loading || !fetchedAt
                ? "조회 중"
                : `${fetchedAt.toLocaleTimeString("ko-KR", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  })} 기준 남은 코트`}
          </p>
        </div>
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          aria-label="새로고침"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-neutral-700 transition-colors hover:text-court active:bg-court-light"
        >
          <svg
            viewBox="0 0 24 24"
            className={`h-5 w-5 ${loading ? "animate-spin" : ""}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7" />
          </svg>
        </button>
        <a
          href={venue.reservationUrl}
          target="_blank"
          rel="noreferrer"
          className="flex h-11 shrink-0 items-center rounded-lg border border-court bg-white px-3 text-xs font-semibold text-court transition-colors hover:bg-court-light active:bg-court-light"
        >
          예약하기
          <span className="sr-only"> (예약 사이트, 새 창)</span>
        </a>
      </header>

      {!bookingWindow || !selectedDate || !weekDates ? (
        <div className="min-h-[40rem]" aria-busy />
      ) : (
        <>
          <WeekNav
            selectedDate={selectedDate}
            weekDates={weekDates}
            bookingWindow={bookingWindow}
            onDateChange={setSelectedDate}
            onToday={() => setSelectedDate(defaultDate(venue, bookingWindow))}
          />

          {failed ? (
            <div className="mt-2 rounded-xl border border-neutral-200 bg-white">
              <LoadFailed onRetry={reload} />
            </div>
          ) : (
            <div className="mt-2 grid items-start gap-2 lg:grid-cols-2">
              <div className="grid gap-2">
                {weekdays.length > 0 && (
                  <FavoritePanel
                    time={WEEKDAY_FAVORITE}
                    dates={pick(weekDates, weekdays)}
                    days={schedule && pick(schedule.days, weekdays)}
                    courtCount={courtCount}
                    today={bookingWindow.first}
                  />
                )}
                {weekend.length > 0 && (
                  <SlotTable
                    title="주말"
                    dates={pick(weekDates, weekend)}
                    days={schedule && pick(schedule.days, weekend)}
                    courtCount={courtCount}
                    large
                  />
                )}
              </div>
              {weekdays.length > 0 && (
                <SlotTable
                  title="평일"
                  dates={pick(weekDates, weekdays)}
                  days={schedule && pick(schedule.days, weekdays)}
                  courtCount={courtCount}
                  excludeTime={WEEKDAY_FAVORITE}
                />
              )}
            </div>
          )}
        </>
      )}

      <footer className="pt-2 text-center text-[11px] text-neutral-500">
        시작 시각 기준{venue.closedOnMonday && " · 월요일 휴무"}
        {venue.courtNote && ` · ${venue.courtNote}`} · 예약 전 사이트에서 확인하세요
      </footer>
    </>
  );
}
