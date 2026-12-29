import { VENUES } from "@/lib/venues";
import { Venue } from "@/lib/types";

export default function VenueTabs({
  selected,
  onSelect,
}: {
  selected: Venue;
  onSelect: (venue: Venue) => void;
}) {
  return (
    <div
      role="group"
      aria-label="테니스장 선택"
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1.5 [scrollbar-width:none]"
    >
      {VENUES.map((venue) => {
        const active = venue.id === selected.id;
        return (
          <button
            key={venue.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(venue)}
            className={`h-9 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors ${
              active
                ? "border-court-dark bg-court-dark text-white"
                : "border-neutral-300 bg-white text-neutral-700 hover:border-court hover:text-court active:bg-court-light"
            }`}
          >
            {venue.shortName}
          </button>
        );
      })}
    </div>
  );
}
