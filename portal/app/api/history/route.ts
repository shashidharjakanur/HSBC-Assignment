import { NextResponse } from "next/server";
import { getEstimateHistory } from "@/lib/server-api";

export async function GET() {
  try {
    return NextResponse.json(await getEstimateHistory());
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "History failed" },
      { status: 502 }
    );
  }
}
