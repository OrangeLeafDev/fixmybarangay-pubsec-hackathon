export type Service = "clearance" | "residency";
export type GuidanceTopic = Service | "portal" | "business_permit" | "locational_clearance";
export type DeliveryMethod = "download" | "pickup";

export type ApplicantType = "adult" | "minor" | "representative";

export type ApplicationStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "returned"
  | "rejected"
  | "approved"
  | "issued";

export type Lane = "standard" | "priority" | "assistance";

export type TicketState =
  | "waiting"
  | "called"
  | "serving"
  | "skipped"
  | "completed"
  | "cancelled";

export type DocumentType =
  | "government_id"
  | "school_id"
  | "birth_certificate"
  | "other"
  | "none";

export type FeeStatus = "pending" | "paid" | "exempt";

export type AgeBand = "minor" | "adult" | "senior";

export type Language = "en" | "fil";

export type UserRole = "citizen" | "officer";

export interface Draft {
  service: Service;
  applicantType: ApplicantType;
  name: string;
  address: string;
  purpose: string;
  documentType: DocumentType;
  guardianAssistance: boolean;
  priorityRequested: boolean;
  /** Optional synthetic age band per BUSINESS_RULES.md (never collect real DOB unless needed) */
  ageBand?: AgeBand;
  /** Optional synthetic guardian/representative name for minor or assisted applications */
  guardianName?: string;
  deliveryMethod?: DeliveryMethod;
  idAssessmentId?: string;
  /** Suggested wording explicitly confirmed by the citizen, reviewed by an officer. */
  formalPurpose?: string;
}

export interface Screening {
  readable: boolean | null;
  expired: boolean | null;
  registryMatch: boolean | null;
  missing: string[];
  requiresAssistance: boolean;
}

export interface OfficerVerification {
  identityVerified: boolean;
  residencyVerified: boolean;
  recordsReviewed: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface Application extends Draft {
  id: string;
  ownerUid: string;
  status: ApplicationStatus;
  screening: Screening;
  feeStatus: FeeStatus;
  verification?: OfficerVerification;
  reviewReason?: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  issuedAt?: string;
  submissionChannel?: "online" | "onsite";
  submittedAt?: string;
  onsiteConfirmedAt?: string;
}

export interface Ticket {
  id: string;
  applicationId: string;
  number: string;
  lane: Lane;
  state: TicketState;
  counterId: string | null;
  queuedAt: string;
  priorityVerified?: boolean;
}

/** Server-side ticket record including ownerUid for authorization and audit */
export interface TicketRecord extends Ticket {
  ownerUid: string;
  priorityVerified: boolean;
  calledAt?: string;
  servingAt?: string;
  completedAt?: string;
  cancelledReason?: string;
}

export interface Counter {
  id: string;
  label: string;
  enabled: boolean;
  supportedLanes: Lane[];
  activeTicketId: string | null;
}

/** Strictly sanitized public display projection — NEVER include internal IDs, UIDs, or PII */
export interface PublicQueueItem {
  number: string;
  counterLabel: string | null;
  state: TicketState;
}

export interface SyntheticResident {
  id: string;
  name: string;
  address: string;
  ageBand: AgeBand;
  residencyMonths: number;
  hasClearanceHold: boolean;
  priorityEligible: boolean;
}

export interface ServiceDefinition {
  id: Service;
  titleEn: string;
  titleFil: string;
  summaryEn: string;
  summaryFil: string;
  defaultFeePhp: number;
  requiresRecordsReview: boolean;
  requirementsEn: string[];
  requirementsFil: string[];
}

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorRole: UserRole;
  action: string;
  entityType: "application" | "ticket" | "counter" | "feedback" | "auth";
  entityId: string;
  timestamp: string;
  reasonCode?: string;
}

export interface FeedbackEntry {
  applicationId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
}

export type ApiErrorCode =
  | "INVALID_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "STATE_CONFLICT"
  | "RATE_LIMITED"
  | "DEPENDENCY_UNAVAILABLE"
  | "INTERNAL_ERROR";

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
  };
}

// ============================================================================
// Endpoint Contracts (API_CONTRACT.md v1)
// ============================================================================

export interface AiChatRequest {
  message: string;
  language: Language;
  service?: Service;
  topic?: GuidanceTopic;
}

export interface GuidanceSource {
  title: string;
  url: string;
}

export interface AiChatResponse {
  reply: string;
  advisoryOnly: true;
  mode: "gemini" | "fallback";
  sources: GuidanceSource[];
}

export interface ValidateIdResponse {
  readable: boolean | null;
  expired: boolean | null;
  extracted: {
    name: string | null;
    address: string | null;
  };
  warnings: string[];
  mode: "gemini" | "fallback" | "simulation";
  issuedOn: string | null;
  expiresOn: string | null;
  assessmentId?: string;
}

/** Synthetic metadata only. Raw uploaded bytes are never stored. */
export interface IdentityAssessmentRecord {
  id: string;
  ownerUid: string;
  result: Omit<ValidateIdResponse, "assessmentId">;
  createdAt: string;
}

export interface FormalizePurposeResponse {
  formalPurpose: string;
  mode: "gemini" | "fallback";
}

export interface ApplicationResponse {
  application: Application;
}

export interface ApplicationsListResponse {
  applications: Application[];
}

export interface ApplicationDetailResponse {
  application: Application;
  ticket: Ticket | null;
}

export interface CheckInRequest {
  priorityVerified: boolean;
}

export interface CheckInResponse {
  application: Application;
  ticket: Ticket;
}

export interface QueueListResponse {
  tickets: Ticket[];
  counters: Counter[];
}

export type QueueActionType =
  | "call_next"
  | "serve"
  | "skip"
  | "requeue"
  | "cancel";

export interface QueueActionRequest {
  action: QueueActionType;
  counterId?: string;
  ticketId?: string;
  reason?: string;
}

export interface QueueActionResponse {
  ticket: Ticket;
}

export type ReviewActionType =
  | "verify"
  | "return"
  | "reject"
  | "approve"
  | "issue";

export interface ReviewApplicationRequest {
  action: ReviewActionType;
  reason?: string;
  identityVerified?: boolean;
  residencyVerified?: boolean;
  recordsReviewed?: boolean;
  feeStatus?: FeeStatus;
}

export interface PublicQueueResponse {
  tickets: PublicQueueItem[];
  generatedAt: string;
}

export interface CountersListResponse {
  counters: Counter[];
}

export interface UpdateCounterRequest {
  label?: string;
  enabled?: boolean;
  supportedLanes?: Lane[];
}

export interface UpdateCounterResponse {
  counter: Counter;
}

export interface FeedbackRequest {
  rating: 1 | 2 | 3 | 4 | 5;
}

export interface FeedbackResponse {
  ok: true;
}
