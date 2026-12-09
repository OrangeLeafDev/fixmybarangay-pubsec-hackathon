import { NextResponse, type NextRequest } from "next/server";
import { handleApiError } from "@/lib/errors";
import { requireAuth } from "@/lib/server/auth";
import { generateWatermarkedSamplePdf } from "@/lib/server/pdf";
import { getIssuedApplicationForPdf } from "@/lib/server/repositories/barangay-repo";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireAuth(request);
    const { id } = await context.params;
    const application = await getIssuedApplicationForPdf(actor, id);
    const pdfBytes = generateWatermarkedSamplePdf(application);
    const filename = `${application.service}-${application.id.slice(0, 8)}-SAMPLE-NOT-VALID.pdf`;

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
