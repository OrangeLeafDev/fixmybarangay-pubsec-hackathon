import { z } from "zod";

export const ServiceSchema = z.enum(["clearance", "residency"]);
export const ApplicantTypeSchema = z.enum(["adult", "minor", "representative"]);
export const ApplicationStatusSchema = z.enum([
  "draft",
  "submitted",
  "under_review",
  "returned",
  "rejected",
  "approved",
  "issued",
]);
export const LaneSchema = z.enum(["standard", "priority", "assistance"]);
export const TicketStateSchema = z.enum([
  "waiting",
  "called",
  "serving",
  "skipped",
  "completed",
  "cancelled",
]);
export const DocumentTypeSchema = z.enum([
  "government_id",
  "school_id",
  "birth_certificate",
  "other",
  "none",
]);
export const FeeStatusSchema = z.enum(["pending", "paid", "exempt"]);
export const AgeBandSchema = z.enum(["minor", "adult", "senior"]);
export const LanguageSchema = z.enum(["en", "fil"]);
export const GuidanceTopicSchema = z.enum(["portal", "clearance", "residency", "business_permit", "locational_clearance"]);
export const SyntheticSampleSchema = z.enum(["current", "expired", "unreadable"]);

export const DraftSchema = z.object({
  service: ServiceSchema,
  applicantType: ApplicantTypeSchema,
  name: z.string().trim().max(120),
  address: z
    .string()
    .trim()
    .max(200),
  purpose: z
    .string()
    .trim()
    .max(160),
  documentType: DocumentTypeSchema,
  guardianAssistance: z.boolean(),
  priorityRequested: z.boolean(),
  ageBand: AgeBandSchema.optional(),
  guardianName: z.string().trim().max(120).optional(),
  deliveryMethod: z.enum(["download", "pickup"]).optional(),
  idAssessmentId: z.string().uuid().optional(),
  formalPurpose: z.string().trim().min(3).max(200).optional(),
});

export const CompleteDraftSchema = DraftSchema.extend({
  name: z.string().trim().min(2, "Enter the applicant name").max(120),
  address: z.string().trim().min(4, "Enter the residential address").max(200),
  purpose: z.string().trim().min(3, "Enter the purpose of the request").max(160),
});

export const EmptyMutationSchema = z.object({}).strict();
export const FormalizePurposeRequestSchema = z.object({
  purpose: z.string().trim().min(3).max(160),
  language: LanguageSchema,
}).strict();

export const DraftPartialSchema = DraftSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: "At least one draft field is required" }
);

export const AiChatRequestSchema = z.object({
  message: z.string().trim().min(1, "Message is required").max(500),
  language: LanguageSchema,
  service: ServiceSchema.optional(),
  topic: GuidanceTopicSchema.optional(),
});

export const CheckInRequestSchema = z.object({
  priorityVerified: z.boolean(),
});

export const QueueActionRequestSchema = z
  .object({
    action: z.enum(["call_next", "serve", "skip", "requeue", "cancel"]),
    counterId: z.string().trim().min(1).max(64).optional(),
    ticketId: z.string().trim().min(1).max(64).optional(),
    reason: z.string().trim().min(2).max(200).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.action === "call_next" && !data.counterId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["counterId"],
        message: "counterId is required for call_next",
      });
    }
    if (data.action !== "call_next" && !data.ticketId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ticketId"],
        message: "ticketId is required for this queue action",
      });
    }
    if (data.action === "cancel" && !data.reason) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reason"],
        message: "reason is required when cancelling a ticket",
      });
    }
  });

export const ReviewApplicationRequestSchema = z
  .object({
    action: z.enum(["verify", "return", "reject", "approve", "issue"]),
    reason: z.string().trim().min(2).max(240).optional(),
    identityVerified: z.boolean().optional(),
    residencyVerified: z.boolean().optional(),
    recordsReviewed: z.boolean().optional(),
    feeStatus: FeeStatusSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (
      (data.action === "return" || data.action === "reject") &&
      !data.reason
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reason"],
        message: "reason is required when returning or rejecting an application",
      });
    }
  });

export const UpdateCounterRequestSchema = z
  .object({
    label: z.string().trim().min(2).max(60).optional(),
    enabled: z.boolean().optional(),
    supportedLanes: z.array(LaneSchema).min(1).max(3).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one counter property must be provided",
  });

export const FeedbackRequestSchema = z.object({
  rating: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
});

/** Restricted Gemini Vision output schema (untrusted input must satisfy this) */
export const GeminiIdExtractionSchema = z.object({
  synthetic: z.boolean(),
  readable: z.boolean().nullable(),
  issuedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  expiresOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  extracted: z.object({
    name: z.string().trim().max(120).nullable(),
    address: z.string().trim().max(200).nullable(),
  }),
  warnings: z.array(z.string().trim().max(160)).max(6),
});

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const ALLOWED_DOCUMENT_MIME_TYPES = [...ALLOWED_IMAGE_MIME_TYPES, "application/pdf"] as const;
