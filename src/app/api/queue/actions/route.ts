import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireOfficer } from "@/lib/server/auth";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { performQueueAction } from "@/lib/server/repositories/barangay-repo";
import { QueueActionRequestSchema } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const officer = await requireOfficer(request);
    enforceRateLimit(`queue:actions:${officer.uid}`, 60, 60_000);

    const body = await request.json();
    const input = QueueActionRequestSchema.parse(body);

    const ticket = await performQueueAction(officer, input);
    return NextResponse.json(
      { ticket },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
