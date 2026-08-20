import { VenueId, CourtQueryResult } from "../types";
import { scrapeYongin } from "./yongin";
import { scrapeGwangjuYangbeol } from "./gwangju";

const SCRAPERS: Record<VenueId, (date: string) => Promise<CourtQueryResult>> = {
  yongin: scrapeYongin,
  "gwangju-yangbeol": scrapeGwangjuYangbeol,
};

export async function queryVenues(
  venueIds: VenueId[],
  date: string
): Promise<CourtQueryResult[]> {
  // 여러 사이트를 동시에 조회 (직렬로 하면 느려짐)
  const results = await Promise.all(
    venueIds.map((id) => SCRAPERS[id](date))
  );
  return results;
}
