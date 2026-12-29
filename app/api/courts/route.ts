import { NextRequest, NextResponse } from "next/server";
import { queryVenue } from "@/lib/scrapers";
import { getVenue } from "@/lib/venues";

export const dynamic = "force-dynamic"; // 항상 실시간으로 실행, 캐시 안 함

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date"); // YYYY-MM-DD
  const venue = getVenue(searchParams.get("venue") ?? "gwangju-yangbeol");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !venue) {
    return NextResponse.json(
      { error: "date(YYYY-MM-DD)와 venue를 확인해주세요" },
      { status: 400 }
    );
  }

  return NextResponse.json({ date, result: await queryVenue(venue, date) });
}
