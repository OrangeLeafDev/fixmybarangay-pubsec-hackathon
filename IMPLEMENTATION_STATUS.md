# Implementation status — 9 December 2026

This is a local dummy/MVP demo, per the user's latest instructions. Current scope: [HYBRID_SCOPE.md](HYBRID_SCOPE.md).

## Implemented

- Progressive five-step citizen journey and an initial/contextual concierge tutorial. Primary citizen navigation shows Home, Apply and Track; staff tools are separate.
- Canned English/Filipino service answers with curated sources; Business Permit and Locational Clearance guidance/referrals.
- Synthetic image/PDF upload (5 MB), controlled current/expired/unreadable simulations, unknown/manual fallback without an AI key, citizen confirmation of extracted fields, and server-scoped assessment references carried into screening.
- Incomplete draft saves, citizen-confirmed formal-purpose wording, online submission without a physical queue ticket, or saved drafts for onsite check-in.
- Officer online inbox; manual verification, return/reject notes, approval and separate issuance. Existing onsite queues, counters and sanitized display remain available to staff.
- Download or hall pickup choice. Private issued-only PDF, watermarks and a blank sample signing line. Tracker polls every four seconds.
- PHP 0 synthetic fee exemption; no real payments, signatures or seals.

## Verification in this session

- TypeScript check passed after the implementation.
- HTTP checks returned 200 for health, landing, application, admin and tracking pages.
- 29 API assertions passed: mock PDF states, missing-key fallback, guidance sources, purpose wording, incomplete draft/submission behavior, ownership and officer restrictions, server-assessment screening, online submission without a ticket, approval/issuance gates and private PDF download.
- Runtime health reported simulation mode, Firebase unconfigured and Gemini unconfigured. Live Firebase and live Gemini were not tested.
- Final lint and TypeScript checks passed. An initial unescaped JSX apostrophe was corrected before the final checks.
- A production build passed before this scope change. The final demo is running in development mode; a production build after these changes has not been run while it is serving the urgent demo.

## Limits / deferred

No real payment gateway, legally valid digital signing, external LGU integration, separate permit/locational application forms, deployment, browser automation, accessibility certification or production security verification. ID date checks cannot establish authenticity or prove that a document is the latest ever issued. Rate limits and simulation sessions remain demo mechanisms. Do not treat the prototype as a production service.
