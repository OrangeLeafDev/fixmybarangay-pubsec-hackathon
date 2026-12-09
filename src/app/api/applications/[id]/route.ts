import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireAuth } from "@/lib/server/auth";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import {
  getApplicationWithTicket,
  updateApplicationDraft,
} from "@/lib/server/repositories/barangay-repo";
import { DraftPartialSchema } from "@/types";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAuth(request);
    const { id } = await context.params;
    const result = await getApplicationWithTicket(actor, id);

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAuth(request);
    enforceRateLimit(`applications:patch:${actor.uid}`, 40, 60_000);

    const { id } = await context.params;
    const body = await request.json();
    const partial = DraftPartialSchema.parse(body);
    const application = await updateApplicationDraft(actor, id, partial);

    return NextResponse.json(
      { application },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
