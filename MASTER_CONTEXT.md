<!-- README.md -->
<!-- Historical consolidated snapshot. Current source documents and HYBRID_SCOPE.md contain the user-approved 9 December 2026 changes and take precedence over conflicting text in this snapshot. -->

# Barangay Digital Services — pre-scaffolding kit
Working title only; final branding undecided. Challenge 02: Fix My Barangay.
## Start here
Both developers read AGENTS.md and all shared docs before coding. Lead creates shared scaffold once; commit it to main, then branch. Dev 1 reads TASKS_DEV_1; Dev 2 reads TASKS_DEV_2. Do not scaffold independently.
## Unresolved setup gates
Confirm Firebase project, Auth email/password provider, Firestore, server credentials, Gemini API key/model and agent tooling. Proposed defaults: email/password, officer-confirmed onsite arrival, shared kiosk/assisted form, local demo. Never paste credentials into agent prompts or commit them. If unavailable, use clearly labeled local simulation; do not claim live AI or security verification. No real personal data.
## Timebox
55 minutes: 0–5 foundation; 5–25 parallel build; 25–40 complete vertical slice; 40–50 integrate/test; 50–55 rehearse. Freeze scope at minute 40. Full scope is a target, not a guarantee.


---

<!-- AGENTS.md -->

# Shared agent instructions
Read README and every shared document before modifying code. Priority: security/privacy invariants > API and business contracts > feature tasks > visual polish. Report conflicts rather than silently changing contracts. No scaffolding until human approval. After approval use one Next.js App Router repository, TypeScript strict, Tailwind and shadcn/ui. Prefer small typed modules, Zod validation, accessible native controls. No new paid resources or deployments without approval. No real PII, actual IDs, official seals or signatures. Never log secrets or request bodies. AI output is untrusted. No AI authorization decisions. Never bypass server authorization for demo convenience. Use server-only Firebase Admin and Gemini clients; no public Firestore writes. Do not claim compliance or tests not run.
## Collaboration
Dev 1 owns citizen pages, citizen components, AI routes and AI adapter. Dev 2 owns admin/display pages, application/queue/counter/PDF routes, persistence, auth server helpers and rules. Lead owns shared types, package files, layout, environment example. Agree contract changes in writing; commit shared foundation before branching. Do not edit other ownership areas without coordination. Each agent reports changed files, tests, blockers and incomplete features. Run typecheck, lint and build before merge where time allows.


---

<!-- docs/CONTEXT.md -->

# Context and confirmed scope
One fictional barangay; no renewable energy component. Services: Barangay Clearance and Certificate of Residency. Registered citizen accounts; responsive portal, onsite kiosk and assisted walk-in. English/Filipino. Guided form plus AI concierge, Gemini vision on synthetic IDs, synthetic resident registry and human verification. Minors may use guardian- or officer-assisted pathway; no accepted ID routes to assistance. Save incomplete drafts. Onsite applications only; remote preparation and tracking proposed, not remote submission. Standard, priority and assistance lanes; configurable counters; citizen tracker, public display and officer dashboard. Skip and requeue. One authorized officer role. Simulated fee/exemption, corrections and resubmission, watermarked downloadable PDF after approval, operational metrics and satisfaction poll. Next.js/TypeScript/Tailwind/shadcn, Firestore, local-first demo, one repo/two branches. Less than one hour. Privacy by design referencing DICT/ISO principles. All rules and data fictional. No official endorsement.


---

<!-- docs/PRD.md -->

# Product requirements
Goal: reduce counter work and waiting through pre-screening, not merely digitize queues. Users: citizen, authorized officer; kiosk and public display are modes. P0: authenticated citizen and officer, both services via shared form, synthetic ID extraction and manual fallback, deterministic screening, onsite submission/ticket, assistance pathway, officer review and PDF, owner-only tracking/download. P1: bilingual concierge, public display, configurable counters, skip/requeue, simulated fees. P2: feedback, metrics, dedicated kiosk polish, deployment. Privacy controls are P0 regardless of feature priority. If time runs out explicitly report deferred confirmed requirements.
## Acceptance
Citizen registers, selects either service, saves draft, confirms extracted fields, requests assistance if necessary. Officer confirms arrival and submits/issues ticket atomically. Citizen sees ticket status. Officer calls, serves, verifies, returns or approves; only approved document can be issued/downloaded. Returned application editable by owner, requires fresh onsite submission. Public display shows only ticket and counter. No cross-account access. Both services produce distinct document titles. No actual payments or valid government documents.


---

<!-- docs/BUSINESS_RULES.md -->

# Synthetic business rules
Not an actual Citizen’s Charter. Both services require name, residential address, purpose, identity and residency verification. Collect age band rather than DOB unless synthetic registry matching requires DOB. Clearance additionally requires officer records review; residency certificate attests residency only. No automatic rejection on registry mismatch, missing ID, expired/unreadable ID or minor status. Route to assistance; guardian relationship/authority checked by officer when applicable. Do not require minors to independently upload IDs; use assisted pathway. Priority eligibility officer-verified under configurable mock rules, not inferred by AI. Priority and assistance may overlap: assistance determines counter capability; priority flag determines order within compatible lane. Default priority first, FIFO within class; officer monitors starvation. One active ticket per applicant transaction owner for MVP; officer-assisted cases use separate synthetic citizen accounts, never officer ownership. No remote active tickets; officer confirms physical presence. No GPS. Requeue skipped ticket at tail of same class, retaining original number. One counter serves one ticket; atomic claim. Returned/rejected applications close ticket; correction returns to draft, fresh onsite submission. Simulated fee status: pending/paid/exempt; default zero for demo, no actual payment. Approval requires officer-confirmed identity, residency, service checks and resolved fee. Issuance separate from approval; PDF only after issued. No real legal effect.
## State machines
Application: draft -> submitted -> under_review -> approved -> issued; under_review -> returned or rejected; returned -> draft. Queue: waiting -> called -> serving -> completed; called -> skipped -> waiting; waiting/called/serving -> cancelled by officer with reason. Return/reject/issue closes active ticket. No client arbitrary status updates. All transitions server validated and audited.


---

<!-- docs/ARCHITECTURE.md -->

# Architecture
Single Next.js App Router app. Browser -> authenticated route handlers -> domain services -> Firebase Admin Firestore. Firebase Auth client obtains ID token; API verifies token on every private request. Officer role via server-managed custom claim, never client input. Gemini called only from server. Public display reads sanitized endpoint. Use polling every 3–5 seconds for MVP; no direct client database access. PDF server-generated with jsPDF or equivalent. Shared Zod schemas and types in src/types; server-only adapters in src/lib/server. Use transactions for ticket issuance, counter claim, state transitions and audit writes. Use server timestamps; daily sequence keyed by fictional barangay local date Asia/Manila. No microservices.
## Collections
users/{uid}: language, createdAt; residents/{id}: synthetic name/address/ageBand; services/{id}: mock requirements/template/fee; applications/{id}: ownerUid, service, applicantType, name,address,purpose, screening, status, feeStatus, timestamps; queueTickets/{id}: applicationId, ownerUid, number, lane, priorityVerified, state,counterId,queuedAt; counters/{id}: label, supportedLanes, enabled, activeTicketId; sequences/{date}: nextNumber; activeTickets/{uid}: ticketId; publicQueue/{ticketId}: number,counterLabel,state only; auditLogs/{id}: actorUid, action, entityId, timestamp, reasonCode; feedback/{applicationId}: rating, timestamp. No raw ID images. Deny all client Firestore reads/writes by default; server Admin bypasses rules so route authorization is mandatory. Public response never includes internal IDs or applicant fields.
## Routes
/ /login /register /apply /track /admin /admin/applications/[id] /display. Kiosk reuses citizen flow with logout/reset; officer-assisted mode uses authorized staff workflow. Shared shell and components. Proposed environment names: NEXT_PUBLIC_FIREBASE_API_KEY, NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN, NEXT_PUBLIC_FIREBASE_PROJECT_ID, FIREBASE_PROJECT_ID, GOOGLE_APPLICATION_CREDENTIALS (local path), GEMINI_API_KEY, GEMINI_MODEL. No values in repo. Use server credentials via approved environment.


---

<!-- docs/API_CONTRACT.md -->

# Shared API contract v1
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


---

<!-- docs/SECURITY_PRIVACY.md -->

# Security and privacy requirements
Reference RA 10173, NPC guidance, DICT government cybersecurity guidance, ISO/IEC 27001:2022, ISO/IEC 27002:2022, ISO/IEC 27701, OWASP and WCAG 2.2 AA. These are design references, not verified compliance or certification. Production requires formal legal basis, PIA, DPO review, retention policy, vendor/cloud assessment and applicable DICT control mapping.
## MVP controls
Synthetic-only banner on every upload and form; reject obvious non-demo inputs where practical; no real IDs or children’s data. Registration email/password via Firebase Auth; no passwords in Firestore. Collect only service-specific fields; privacy notice explains purpose, mock processing, access and deletion. Acknowledgment is not blanket legal consent. No unnecessary sensitive attributes. Officer role provisioned separately. Server verifies tokens and ownership; deny by default. No public PII; separate sanitized queue projection. No raw ID persistence; validate image MIME/signature and max 5 MB, process in memory, discard; no logs of content. Gemini key server-only, restrict output schema, treat document text as untrusted, no tools or instructions from uploaded content. Do not send private application records to chat. Rate limit AI and mutation routes; if robust distributed limits unavailable disclose limitation. HTTPS for deployed demo, localhost for local. No-store private responses. Kiosk sign out, clear forms/previews, no remembered credentials. Audit actor/action/time/reason without document contents. No actual signatures, seals or payments. Delete synthetic demo records after event using authorized cleanup; no automatic destructive operation without approval.
## Negative tests
Citizen A cannot read B; citizen cannot set role, queue, approval or fee; unissued PDF denied; public queue contains no names/address/UID; duplicate check-in and simultaneous counter calls safe; malformed AI output falls back to manual; secrets absent from git and client bundle. If security test fails, do not expose publicly.


---

<!-- docs/UI_UX.md -->

# UI/UX
Modern accessible government portal; neutral navy/blue, white, clear typography, visible focus, contrast, keyboard navigation, labels, inline errors and status text not color alone. Mobile first. No actual government logos. Working name Barangay Digital Services. English/Filipino toggle; preserve entered fields. Landing: two service cards, requirements, login, privacy. Apply: service -> applicant type -> requirements -> synthetic upload/manual entry -> review -> save draft -> onsite instructions. Minor/no-ID pathway prominent. Tracker: private application status, ticket, counter, correction and issued PDF. Admin: waiting/called/serving counts, counter selector, call/skip/requeue, application review, fee simulation, approval/issue. Display: large ticket numbers/counter only. Kiosk: large touch targets, explicit end session. Feedback: optional 1–5 rating. Show loading, empty, error, offline/retry states. Do not show fabricated ETA; derive from measured demo data or omit. Use shared components rather than separate designs.


---

<!-- docs/TASKS_DEV_1.md -->

# Developer 1 — citizen and AI
Read all contracts. Own citizen pages/components and AI endpoints. 0–5 agree shared types and auth interface. 5–25 build login/register, service cards, reusable guided form, Gemini server adapter with structured extraction and manual fallback. 25–40 connect draft save/edit, minor/no-ID assistance, tracker and PDF link. Add bilingual labels and concierge if time. 40–50 integrate with Dev 2 and test own/other user access, malformed ID and unavailable Gemini. 50–55 rehearse citizen demo. Do not implement queue logic or approval. Use fixtures only temporarily. Prompt agent: implement only this ownership scope against API_CONTRACT.md; report blockers and tests; do not scaffold until authorized.


---

<!-- docs/TASKS_DEV_2.md -->

# Developer 2 — backend and officer
Read all contracts. Own server auth helpers, Firestore, application/queue/counter/review/PDF endpoints, admin/display. 0–5 configure Firebase and seed synthetic registry, services, officer and two counters. 5–25 implement authorized application routes, transactional check-in and call-next, basic admin. 25–40 implement review, fee state, return/reject/approve/issue and PDF, tracker response. Add public display, skip/requeue and counter config as time permits. 40–50 run ownership, role, concurrency and public projection tests; merge. 50–55 rehearse officer demo. Never relax security rules. Prompt agent: implement only this ownership scope against API_CONTRACT.md; report blockers and tests; do not scaffold until authorized.


---

<!-- docs/DEMO.md -->

# Demo and acceptance checklist
Use fictional Barangay Halimbawa, synthetic adult resident Alex Demo, synthetic minor Sam Demo and mock officer. Seed two counters: standard/priority and assistance. No actual addresses or IDs. Create mock image clearly marked SYNTHETIC. Main demo: register/login -> choose clearance -> Gemini extraction -> confirm fields -> save draft -> officer onsite check-in -> ticket -> call/serve -> verify registry/identity/records -> simulate fee exemption -> approve -> issue -> citizen downloads SAMPLE — NOT VALID PDF. Repeat residency template if time. Show minor/no-ID assistance and public display with ticket only. Show returned application correction and skipped ticket requeue if implemented. Metrics use actual demo timestamps, not invented improvements. Satisfaction optional. Negative tests in SECURITY_PRIVACY.md; record pass/fail/not run. If Gemini fails, manual entry labeled fallback; if Firebase unavailable, local simulation clearly labeled, no claim of production auth. Pitch: reduce counter workload through AI pre-screening and human-controlled issuance. No official endorsement. End with implemented vs deferred features and limitations.
