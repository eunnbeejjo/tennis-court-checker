"use client";

import { useEffect, useMemo, useState } from "react";
import ReloadButton from "./ReloadButton";
import WeekNav from "./WeekNav";
import FavoritePanel from "./FavoritePanel";
import SlotTable from "./SlotTable";
import LoadFailed from "./LoadFailed";
import {
  BookingWindow,
  clampDate,
  defaultDate,
  getBookingWindow,
  getPageDates,
  isBookable,
} from "@/lib/booking";
import { isWeekend } from "@/lib/date";
import { buildWeekSchedule } from "@/lib/schedule";
import { useAutoRefresh } from "@/lib/useAutoRefresh";
import { useCourts } from "@/lib/useCourts";
import { DOME } from "@/lib/venues";

// 평일에 주로 보는 시간. 맨 위에 따로 크게 보여줍니다.
const WEEKDAY_FAVORITE = "20:00";

function pick<T>(items: T[], indexes: number[]): T[] {
  return indexes.map((i) => items[i]);
}

const venue = DOME;

export default function DomeBoard({ active }: { active: boolean }) {
  // 페이지가 빌드 시점에 정적 생성되므로, "오늘"은 브라우저에서 정해야 합니다.
  const [bookingWindow, setBookingWindow] = useState<BookingWindow | null>(
    null
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  useEffect(() => {
    const current = getBookingWindow(venue);
    setBookingWindow(current);
    setSelectedDate(defaultDate(venue, current));
  }, []);

  const weekDates = useMemo(
    () => (selectedDate ? getPageDates(venue, selectedDate) : null),
    [selectedDate]
  );
  // 첫날을 기준으로 조회해서, 같은 주 안에서 날짜만 바꿀 때는 재요청하지 않습니다.
  const firstDate = weekDates?.[0] ?? null;
  const { result, loading, fetchedAt, reload } = useCourts(venue.id, firstDate);

  useAutoRefresh({
    active,
    fetchedAt,
    reload,
    onResume: () => {
      // 날짜가 바뀌었거나 다음 달 예약이 열렸을 수 있습니다.
      const current = getBookingWindow(venue);
      setBookingWindow(current);
      setSelectedDate((d) =>
        d && d >= current.first ? clampDate(d, current) : defaultDate(venue, current)
      );
    },
  });

  const failed = !loading && result?.status !== "ok";
  const schedule = useMemo(
    () =>
      !loading && result?.status === "ok" && weekDates
        ? buildWeekSchedule(result.slots, weekDates)
        : null,
    [loading, result, weekDates]
  );

  // 지난 날짜와 아직 예약이 열리지 않은 날짜는 보여주지 않아요. 월요일이 정기
  // 휴무인 광주돔은 월요일도 빼고, 예외로 운영하는 주에만 넣습니다.
  const mondayOpen = (schedule?.days[0].rows.length ?? 0) > 0;
  const visible = (weekDates ?? [])
    .map((_, i) => i)
    .filter(
      (i) =>
        bookingWindow &&
        isBookable(weekDates![i], bookingWindow) &&
        (mondayOpen || i !== 0)
    );
  const weekdays = visible.filter((i) => !isWeekend(weekDates![i]));
  const weekend = visible.filter((i) => isWeekend(weekDates![i]));
  const courtCount = schedule?.courts.length ?? 0;

  return (
    <>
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
        <ReloadButton loading={loading} onClick={reload} />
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
        시작 시각 기준 · 월요일 휴무 · 예약 전 사이트에서 확인하세요
      </footer>
    </>
  );
}
