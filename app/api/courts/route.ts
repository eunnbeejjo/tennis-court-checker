import { NextRequest, NextResponse } from "next/server";
import { queryVenues } from "@/lib/scrapers";
import { VENUES } from "@/lib/venues";
import { VenueId } from "@/lib/types";

export const dynamic = "force-dynamic"; // 항상 실시간으로 실행, 캐시 안 함

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date"); // YYYY-MM-DD
  const region = searchParams.get("region"); // "전체" | "용인" | "성남" | "광주"

  if (!date) {
    return NextResponse.json(
      { error: "date 쿼리 파라미터가 필요합니다 (YYYY-MM-DD)" },
      { status: 400 }
    );
  }

  const targetVenues =
    !region || region === "전체"
      ? VENUES
      : VENUES.filter((v) => v.region === region);

  const venueIds: VenueId[] = targetVenues.map((v) => v.id);

  const results = await queryVenues(venueIds, date);

  return NextResponse.json({ date, region: region ?? "전체", results });
}
