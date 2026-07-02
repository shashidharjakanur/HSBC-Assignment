import { NextResponse } from "next/server";
import { getMarketSummary } from "@/lib/server-api";

export async function GET() {
  try {
    return NextResponse.json(await getMarketSummary());
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Market summary failed" },
      { status: 502 }
    );
  }
}
