import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireOfficer } from "@/lib/server/auth";
import { getOperationalMetrics } from "@/lib/server/repositories/barangay-repo";

export async function GET(request: NextRequest) {
  try {
    await requireOfficer(request);
    const metrics = await getOperationalMetrics();
    return NextResponse.json(metrics, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
