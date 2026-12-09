import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/errors";
import { getPublicQueue } from "@/lib/server/repositories/barangay-repo";

export async function GET() {
  try {
    const payload = await getPublicQueue();
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
