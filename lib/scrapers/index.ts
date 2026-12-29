import { CourtQueryResult, Venue } from "../types";
import { scrapeGwangjuYangbeol } from "./gwangju";
import { scrapeNaver } from "./naver";

export function queryVenue(
  venue: Venue,
  date: string
): Promise<CourtQueryResult> {
  return venue.naverBusinessId
    ? scrapeNaver(venue, date)
    : scrapeGwangjuYangbeol(date);
}
