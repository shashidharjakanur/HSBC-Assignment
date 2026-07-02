import { NextResponse } from "next/server";
import { estimatePrice } from "@/lib/server-api";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    return NextResponse.json(await estimatePrice(payload));
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Estimate failed" },
      { status: 502 }
    );
  }
}
