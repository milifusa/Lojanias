import { NextResponse } from "next/server";
import { getLiveStatus } from "@/lib/live-sync";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const status = await getLiveStatus();
  return NextResponse.json(status, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "CDN-Cache-Control": "no-store",
      "Vercel-CDN-Cache-Control": "no-store",
    },
  });
}
