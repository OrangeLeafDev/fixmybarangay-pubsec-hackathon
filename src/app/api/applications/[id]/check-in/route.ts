import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireOfficer } from "@/lib/server/auth";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { checkInApplication } from "@/lib/server/repositories/barangay-repo";
import { CheckInRequestSchema } from "@/types";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const officer = await requireOfficer(request);
    enforceRateLimit(`applications:check-in:${officer.uid}`, 60, 60_000);

    const { id } = await context.params;
    const body = await request.json();
    const input = CheckInRequestSchema.parse(body);

    const result = await checkInApplication(officer, id, input);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
