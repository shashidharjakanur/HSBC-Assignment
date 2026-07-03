import { NextResponse } from "next/server";
import { getMarketRecords } from "@/lib/server-api";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    return NextResponse.json(await getMarketRecords(url.searchParams.toString()));
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Market records failed" },
      { status: 502 }
    );
  }
}
