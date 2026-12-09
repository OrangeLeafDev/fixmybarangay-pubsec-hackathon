import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireAuth } from "@/lib/server/auth";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { submitFeedback } from "@/lib/server/repositories/barangay-repo";
import { FeedbackRequestSchema } from "@/types";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const citizen = await requireAuth(request);
    enforceRateLimit(`applications:feedback:${citizen.uid}`, 15, 60_000);

    const { id } = await context.params;
    const body = await request.json();
    const input = FeedbackRequestSchema.parse(body);

    const result = await submitFeedback(citizen, id, input.rating);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
