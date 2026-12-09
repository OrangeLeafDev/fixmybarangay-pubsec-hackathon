# Hybrid flow — confirmed 9 December 2026

The user's written instructions in this session supersede the earlier onsite-only submission restriction. This is an update to the existing application, not a new scaffold. Shared, citizen/AI and officer/backend work is coordinated in this integrated implementation against this contract.

- Present a citizen storyboard, one step at a time: document, applicant, synthetic identity check, details, review and submission. Start with a friendly tutorial and offer contextual questions. Keep officer tools outside the citizen navigation.
- Continue issuing only fictional Barangay Clearance and Certificate of Residency samples. Business Permit and Locational Clearance are guidance/referral topics, as explicitly selected by the user; do not issue them as barangay documents.
- Accept synthetic PNG/JPEG/WebP and PDF files up to 5 MB, or explicitly simulate current, expired and unreadable fixtures. No raw document persistence. Missing AI configuration means unknown/manual checks, never a fabricated successful validation. An expiry check cannot prove that an ID is the latest document ever issued.
- Keep identity assessments server-owned and scoped to the citizen. A draft may reference an assessment ID; the server retrieves its signals. Client flags do not establish validity, eligibility or approval.
- Allow incomplete draft saves. Submission requires the basic applicant fields; missing/expired/unreadable identity evidence goes to human assistance, never automatic rejection.
- Citizens may submit online for officer review without an onsite ticket, or bring a saved draft to the hall. Only an officer who confirms actual arrival can issue a queue ticket. Online review uses the same identity, residency, records and fee gates.
- Citizens choose a sample download or hall pickup. Both choices expose an owner-only, issued-only watermarked PDF for printing; pickup remains an explicit fulfillment instruction. No actual signature, seal or legally valid document is generated.
- Provide a formal-purpose suggestion for citizen confirmation and officer review. Never let AI invent official findings or make an authorization decision.
- Demo fees are fixed at PHP 0. Online submission records the synthetic exemption on the server; no money, payment details or gateway is used. A separate payment workflow is deferred for this frontend/MVP demo.
- Returned corrections clear prior verification and require a fresh online submission or onsite check-in.

## Contract additions

`Draft`: optional `deliveryMethod: "download" | "pickup"`, `idAssessmentId`, `formalPurpose`. Text fields can be incomplete in drafts.

`Application`: server-owned `submissionChannel: "online" | "onsite"`, `submittedAt`, `onsiteConfirmedAt`, plus existing review metadata.

- `POST /api/applications/[id]/submit {}`: owner only, draft to submitted, validated complete basic fields, no queue ticket.
- `POST /api/ai/validate-id`: multipart synthetic file, optional controlled `sample: "current" | "expired" | "unreadable"`; returns nullable signals, dates, mode and a server-owned assessment reference.
- `POST /api/ai/formalize {purpose,language}`: authenticated canned wording suggestion, citizen confirms before saving.
- Chat accepts a separate guidance topic (`portal`, existing services, `business_permit`, `locational_clearance`) and returns curated source links. Official facts are separated from fictional demo rules.

The user explicitly reduced this work to an urgent dummy/MVP/frontend demo. Concierge replies and formal-purpose suggestions use canned demo rules. Live AI is optional for actual synthetic file extraction; it is not required for demonstrating the flow. No deployment or production-readiness claim is included.

## Guidance sources

RA 11032 supports electronic processing and documents where applicable; it does not make this prototype an authorized issuer. [Statutory text](https://lawphil.net/statutes/repacts/ra2018/ra_11032_2018.html).

QC e-Services provides business transactions/payments and an onsite alternative. [QC e-Services](https://quezoncity.gov.ph/program/qc-eservices/). QC's planning/zoning office handles locational-clearance guidance. [QC planning department](https://quezoncity.gov.ph/departments/city-planning-and-development-department/). Requirements, fees and release arrangements must be checked with the issuing LGU; no universal legal or compliance claim is made.
