import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireAuth } from "@/lib/server/auth";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import {
  createApplicationDraft,
  listApplications,
} from "@/lib/server/repositories/barangay-repo";
import { DraftSchema } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const actor = await requireAuth(request);
    const applications = await listApplications(actor);
    return NextResponse.json(
      { applications },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requireAuth(request);
    enforceRateLimit(`applications:create:${actor.uid}`, 30, 60_000);

    const body = await request.json();
    const draft = DraftSchema.parse(body);
    const application = await createApplicationDraft(actor, draft);

    return NextResponse.json(
      { application },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
