import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireOfficer } from "@/lib/server/auth";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { updateCounter } from "@/lib/server/repositories/barangay-repo";
import { UpdateCounterRequestSchema } from "@/types";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const officer = await requireOfficer(request);
    enforceRateLimit(`counters:patch:${officer.uid}`, 30, 60_000);

    const { id } = await context.params;
    const body = await request.json();
    const patch = UpdateCounterRequestSchema.parse(body);

    const counter = await updateCounter(officer, id, patch);
    return NextResponse.json(
      { counter },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
