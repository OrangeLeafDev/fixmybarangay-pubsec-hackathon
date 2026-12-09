# Shared API contract v1
Updated by the user-confirmed [hybrid flow contract](HYBRID_SCOPE.md) on 9 December 2026. Its additions supersede the onsite-only submission restriction and image-only upload restriction below. Existing private routes retain server authentication, ownership and officer checks.
JSON unless PDF. Authorization: Bearer Firebase ID token; verify server-side. All errors {error:{code,message}}; 400 invalid, 401 unauthenticated, 403 forbidden, 404 absent/not owned, 409 state conflict, 429 rate limit, 503 dependency unavailable. Never expose stack traces. IDs generated server-side. All mutation inputs validated; actor derived from token.
## Types
```ts
type Service = "clearance" | "residency";
type ApplicantType = "adult" | "minor" | "representative";
type ApplicationStatus = "draft" | "submitted" | "under_review" | "returned" | "rejected" | "approved" | "issued";
type Lane = "standard" | "priority" | "assistance";
type TicketState = "waiting" | "called" | "serving" | "skipped" | "completed" | "cancelled";
type Draft = {service: Service; applicantType: ApplicantType; name: string; address: string; purpose: string; documentType: "government_id"|"school_id"|"birth_certificate"|"other"|"none"; guardianAssistance: boolean; priorityRequested: boolean};
type Screening = {readable: boolean|null; expired: boolean|null; registryMatch: boolean|null; missing: string[]; requiresAssistance: boolean};
type Application = Draft & {id:string; ownerUid:string; status:ApplicationStatus; screening:Screening; feeStatus:"pending"|"paid"|"exempt"; createdAt:string; updatedAt:string};
type Ticket = {id:string; applicationId:string; number:string; lane:Lane; state:TicketState; counterId:string|null; queuedAt:string};
```
## Endpoints
- POST /api/ai/chat {message,language,service} -> {reply}; authenticated; mock policy only, no PII.
- POST /api/ai/validate-id multipart file -> {readable,expired,extracted:{name,address},warnings}; synthetic image only, nullable fields; citizen confirms.
- POST /api/applications Draft -> {application}; creates draft owned by caller.
- GET /api/applications -> {applications}; own records or officer authorized list.
- GET /api/applications/[id] -> {application,ticket:null|Ticket}; owner/officer.
- PATCH /api/applications/[id] Draft partial -> {application}; owner draft/returned only; server recomputes screening, never accepts client status/owner/approval.
- POST /api/applications/[id]/check-in {priorityVerified:boolean} -> {application,ticket}; officer only, confirms onsite, transaction prevents duplicates. Missing requirements route assistance.
- GET /api/queue -> {tickets,counters}; officer only.
- POST /api/queue/actions {action:"call_next"|"serve"|"skip"|"requeue"|"cancel",counterId?,ticketId?,reason?} -> {ticket}; officer only; transactional compatible lane claim.
- POST /api/applications/[id]/review {action:"verify"|"return"|"reject"|"approve"|"issue",reason?,identityVerified?,residencyVerified?,recordsReviewed?,feeStatus?} -> {application}; officer only, enforce business rules and state.
- GET /api/applications/[id]/pdf -> application/pdf; issued only, owner/officer, no-store.
- GET /api/public-queue -> {tickets:[{number,counterLabel,state}]}; public sanitized.
- GET /api/counters -> {counters}; officer; PATCH /api/counters/[id] {label,enabled,supportedLanes} -> {counter}; reject disabling busy counter.
- POST /api/applications/[id]/feedback {rating:1..5} -> {ok:true}; owner, issued, one rating.
## Integration
Dev 1 may use typed fixtures until Dev 2 endpoints ready; clearly label fixtures and remove from live path. Shared contract changes require both developers' agreement. Screening from AI is advisory; officer verifies evidence. All responses omit private fields not needed by caller.
