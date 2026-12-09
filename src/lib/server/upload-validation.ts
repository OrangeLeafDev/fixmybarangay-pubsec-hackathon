import { AppError } from "@/lib/errors";
import { ALLOWED_DOCUMENT_MIME_TYPES, MAX_UPLOAD_BYTES } from "@/types";

export interface ValidatedUploadBuffer {
  mimeType: (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number];
  buffer: Buffer;
}

function matchesSignature(
  bytes: Buffer,
  mimeType: (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number]
): boolean {
  if (bytes.length < 12) {
    return false;
  }
  if (mimeType === "application/pdf") {
    return bytes.subarray(0, 5).toString("ascii") === "%PDF-" && bytes.subarray(-1024).includes(Buffer.from("%%EOF"));
  }
  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
      bytes.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

/**
 * Validates synthetic ID upload in memory: checks MIME allowlist, 5 MB limit,
 * and file magic bytes. Raw image bytes are never written to disk or persisted.
 */
export async function validateUploadedDocumentFile(
  file: File
): Promise<ValidatedUploadBuffer> {
  if (
    !ALLOWED_DOCUMENT_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number]
    )
  ) {
    throw new AppError(
      "INVALID_INPUT",
      "Unsupported file type. Upload a synthetic PNG, JPEG, WebP, or PDF.",
      400
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new AppError(
      "INVALID_INPUT",
      "Document must be non-empty and 5 MB or smaller.",
      400
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const mimeType = file.type as (typeof ALLOWED_DOCUMENT_MIME_TYPES)[number];

  if (!matchesSignature(buffer, mimeType)) {
    throw new AppError(
      "INVALID_INPUT",
      "Uploaded file signature does not match its declared document type.",
      400
    );
  }

  return { mimeType, buffer };
}
