import { NextResponse } from "next/server";
import { runWhatIf } from "@/lib/server-api";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    return NextResponse.json(await runWhatIf(payload));
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "What-if analysis failed" },
      { status: 502 }
    );
  }
}
