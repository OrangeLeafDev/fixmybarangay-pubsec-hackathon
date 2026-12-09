import { NextResponse, type NextRequest } from "next/server";
import { AppError, handleApiError } from "@/lib/errors";
import { requireAuth } from "@/lib/server/auth";
import { simulateSyntheticId, validateSyntheticIdWithGemini } from "@/lib/server/gemini";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { validateUploadedDocumentFile } from "@/lib/server/upload-validation";
import { saveIdentityAssessment } from "@/lib/server/repositories/id-assessment-repo";
import { SyntheticSampleSchema } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const actor = await requireAuth(request);
    enforceRateLimit(`ai:validate-id:${actor.uid}`, 20, 60_000);

    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      throw new AppError(
        "INVALID_INPUT",
        "A synthetic image file field named 'file' is required.",
        400
      );
    }

    const { buffer, mimeType } = await validateUploadedDocumentFile(fileEntry);
    const sample = formData.get("sample");
    const result = await saveIdentityAssessment(actor.uid, sample
      ? simulateSyntheticId(SyntheticSampleSchema.parse(sample))
      : await validateSyntheticIdWithGemini(buffer, mimeType));

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
