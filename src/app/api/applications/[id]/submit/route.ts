import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireAuth } from "@/lib/server/auth";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { submitOnlineApplication } from "@/lib/server/repositories/online-submission";
import { EmptyMutationSchema } from "@/types";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await requireAuth(request);
    enforceRateLimit(`applications:submit:${actor.uid}`, 20, 60000);
    EmptyMutationSchema.parse(await request.json());
    const { id } = await context.params;
    return NextResponse.json({ application: await submitOnlineApplication(actor, id) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return handleApiError(error); }
}
