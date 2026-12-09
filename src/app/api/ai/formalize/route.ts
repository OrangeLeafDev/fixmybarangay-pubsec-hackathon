import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireAuth } from "@/lib/server/auth";
import { formalizePurpose } from "@/lib/server/gemini";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { FormalizePurposeRequestSchema } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const actor = await requireAuth(request);
    enforceRateLimit(`ai:formalize:${actor.uid}`, 30, 60000);
    const input = FormalizePurposeRequestSchema.parse(await request.json());
    return NextResponse.json(await formalizePurpose(input.purpose), { headers: { "Cache-Control": "no-store" } });
  } catch (error) { return handleApiError(error); }
}
