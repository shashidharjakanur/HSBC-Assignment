import { NextResponse } from "next/server";
import { getMarketSegments } from "@/lib/server-api";

export async function GET() {
  try {
    return NextResponse.json(await getMarketSegments());
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Market segments failed" },
      { status: 502 }
    );
  }
}
