import { jsPDF } from "jspdf";
import { APP_CONFIG } from "@/lib/config";
import type { Application } from "@/types";

/**
 * Generates a server-side PDF for an ISSUED synthetic application.
 * Prominently watermarked `SAMPLE — NOT VALID` with zero real seals or signatures.
 */
export function generateWatermarkedSamplePdf(application: Application): Uint8Array {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const isClearance = application.service === "clearance";
  const documentTitle = isClearance
    ? "BARANGAY CLEARANCE"
    : "CERTIFICATE OF RESIDENCY";

  // Top civic header band
  doc.setFillColor(15, 59, 122);
  doc.rect(0, 0, 210, 26, "F");
  doc.setFillColor(251, 191, 36);
  doc.rect(0, 26, 210, 2.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(`${APP_CONFIG.barangayName.toUpperCase()} — PROTOTYPE`, 105, 12, {
    align: "center",
  });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(
    "FICTIONAL HACKATHON DEMONSTRATION DOCUMENT — NO OFFICIAL ENDORSEMENT OR LEGAL EFFECT",
    105,
    19,
    { align: "center" }
  );

  // Prominent top watermark banner
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(249, 115, 22);
  doc.rect(18, 35, 174, 12, "FD");
  doc.setTextColor(180, 83, 9);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("SAMPLE — NOT VALID — SYNTHETIC DEMO ONLY", 105, 42.5, {
    align: "center",
  });

  // Document Title
  doc.setTextColor(15, 59, 122);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(documentTitle, 105, 62, { align: "center" });

  // Body Text
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11.5);

  const bodyLines = isClearance
    ? [
        `TO WHOM IT MAY CONCERN:`,
        "",
        `This synthetic demonstration record certifies that ${application.name},`,
        `with fictional residential address at ${application.address},`,
        `has completed officer-verified pre-screening and barangay records review`,
        `${application.formalPurpose ?? `For the applicant's stated purpose: ${application.purpose}`}`,
      ]
    : [
        `TO WHOM IT MAY CONCERN:`,
        "",
        `This synthetic demonstration record attests that ${application.name},`,
        `is recorded at the fictional residential address ${application.address}`,
        `within ${APP_CONFIG.barangayName}. ${application.formalPurpose ?? `Purpose: ${application.purpose}`}`,
        `Note: Certificate of Residency attests residency only.`,
      ];

  let y = 78;
  for (const line of bodyLines) {
    const wrapped = doc.splitTextToSize(line, 170) as string[];
    if (wrapped.length === 0) {
      y += 6;
    } else {
      for (const w of wrapped) {
        doc.text(w, 20, y);
        y += 7;
      }
    }
  }

  // Metadata Box
  y += 8;
  doc.setDrawColor(203, 213, 225);
  doc.setFillColor(248, 250, 252);
  doc.rect(20, y, 170, 52, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 59, 122);
  doc.text("VERIFICATION & ISSUANCE RECORD (SYNTHETIC)", 25, y + 9);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(30, 41, 59);
  doc.text(`Application ID: ${application.id}`, 25, y + 18);
  doc.text(`Service Type: ${documentTitle}`, 25, y + 25);
  doc.text(
    `Applicant Pathway: ${application.applicantType.toUpperCase()}`,
    25,
    y + 32
  );
  doc.text(
    `Simulated Fee Status: ${application.feeStatus.toUpperCase()}`,
    25,
    y + 39
  );
  doc.text(
    `Issued At (UTC): ${application.issuedAt ?? application.updatedAt}`,
    25,
    y + 46
  );

  // Diagonal Watermark across the page
  doc.setTextColor(220, 38, 38);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(34);
  doc.text("SAMPLE — NOT VALID", 105, 165, {
    align: "center",
    angle: 32,
  });

  // Mock Signature Placeholder (explicitly non-official)
  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9.5);
  doc.line(65, 242, 145, 242);
  doc.text("Authorized Officer — signing space (sample only)", 105, 248, { align: "center" });
  doc.text("No actual signature or seal. Not a valid government document.", 105, 254, { align: "center" });

  // Footer Watermark
  doc.setDrawColor(226, 232, 240);
  doc.line(20, 272, 190, 272);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(185, 28, 28);
  doc.text(
    "SAMPLE — NOT VALID | FICTIONAL PROTOTYPE DOCUMENT | BARANGAY DIGITAL SERVICES",
    105,
    280,
    { align: "center" }
  );

  const arrayBuffer = doc.output("arraybuffer");
  return new Uint8Array(arrayBuffer);
}
