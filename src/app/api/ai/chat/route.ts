import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireAuth } from "@/lib/server/auth";
import { runPolicyConciergeChat } from "@/lib/server/gemini";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { AiChatRequestSchema } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const actor = await requireAuth(request);
    enforceRateLimit(`ai:chat:${actor.uid}`, 30, 60_000);

    const body = await request.json();
    const input = AiChatRequestSchema.parse(body);

    const result = await runPolicyConciergeChat({
      message: input.message,
      language: input.language,
      service: input.service,
      topic: input.topic,
    });

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
