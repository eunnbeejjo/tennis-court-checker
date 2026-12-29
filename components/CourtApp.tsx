"use client";

import { useState } from "react";
import DomeBoard from "./DomeBoard";
import PrivateBoard from "./PrivateBoard";

const SECTIONS = [
  { id: "dome", label: "광주돔" },
  { id: "private", label: "사설코트" },
] as const;

type Section = (typeof SECTIONS)[number]["id"];

export default function CourtApp() {
  const [section, setSection] = useState<Section>("dome");
  // 한 번 연 화면은 숨겨만 두어, 오갈 때마다 다시 조회하지 않게 합니다.
  const [privateOpened, setPrivateOpened] = useState(false);

  return (
    <>
      <div
        role="group"
        aria-label="구분 선택"
        className="mb-1.5 grid grid-cols-2 rounded-xl bg-neutral-200 p-0.5"
      >
        {SECTIONS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={section === id}
            onClick={() => {
              setSection(id);
              if (id === "private") setPrivateOpened(true);
            }}
            className={`h-8 rounded-[10px] text-xs font-semibold transition-colors ${
              section === id
                ? "bg-white text-court-dark shadow-sm"
                : "text-neutral-600 hover:text-court-dark"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div hidden={section !== "dome"}>
        <DomeBoard active={section === "dome"} />
      </div>
      {privateOpened && (
        <div hidden={section !== "private"}>
          <PrivateBoard active={section === "private"} />
        </div>
      )}
    </>
  );
}
