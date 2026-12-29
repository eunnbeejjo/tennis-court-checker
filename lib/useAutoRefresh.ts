"use client";

import { useEffect, useRef } from "react";

// 홈 화면 앱은 닫아도 이전 화면이 남아 있어서, 이 시간이 지난 뒤 다시 열면
// 새로 조회합니다. 화면이 열려 있는 동안 반복 조회하지는 않아요.
const STALE_MS = 10 * 60 * 1000;

export function useAutoRefresh(options: {
  active: boolean;
  fetchedAt: Date | null;
  reload: () => void;
  onResume: () => void; // 날짜가 바뀌었을 수 있으니 예약 가능 기간을 다시 계산
}) {
  const latest = useRef(options);
  latest.current = options;
  const { active } = options;

  useEffect(() => {
    if (!active) return;
    const check = () => {
      if (document.visibilityState !== "visible") return;
      const { fetchedAt, reload, onResume } = latest.current;
      if (!fetchedAt) return;
      onResume();
      if (Date.now() - fetchedAt.getTime() > STALE_MS) reload();
    };
    check(); // 다른 탭을 보다가 돌아온 경우
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [active]);
}
