import { LINK_ONLY_VENUES } from "@/lib/naverVenues";

export default function NaverLinks() {
  return (
    <section
      aria-labelledby="naver-links-title"
      className="mt-3 rounded-2xl border border-neutral-200 bg-white px-3.5 pb-3.5 pt-2.5"
    >
      <h2 id="naver-links-title" className="text-xs font-bold">
        다른 테니스장
        <span className="ml-1.5 font-normal text-neutral-600">
          네이버에서 확인
        </span>
      </h2>
      <ul className="mt-2 grid grid-cols-2 gap-1.5">
        {LINK_ONLY_VENUES.map((venue) => (
          <li key={venue.label}>
            <a
              href={venue.url}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center justify-center whitespace-nowrap rounded-lg border border-neutral-300 text-xs font-semibold text-neutral-800 transition-colors hover:border-court hover:text-court active:bg-court-light"
            >
              {venue.label}
              <span className="sr-only"> (네이버, 새 창)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
