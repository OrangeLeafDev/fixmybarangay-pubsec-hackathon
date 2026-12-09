# Barangay Digital Services — local MVP demo

Challenge 02: Fix My Barangay. Fictional Barangay Halimbawa; synthetic data only.

Run `npm install` once, then `npm run dev`. Open **http://127.0.0.1:3000**. No credentials are needed for the clearly labeled local simulation. Do not expose simulation mode publicly.

1. Select **Start guided application**, then **Start demo as Alex**.
2. Follow the five screens: document, applicant, mock ID, details, review/submit.
3. Try a current, expired or unreadable synthetic image/PDF. Confirm extracted demo fields, and enter a purpose such as `Para po sa trabaho`. Review the suggested formal wording.
4. Choose download or hall pickup. Submit online, or save a draft for an onsite visit.
5. In another tab, open `/login` and select **Officer Demo**. `/admin` shows submitted requests in **Online review inbox**. Open a request, verify identity/residency/records, approve, then issue. Return/reject actions include a reason.
6. The citizen's `/track` refreshes every four seconds. It shows correction notes and issued-only sample PDFs. Onsite drafts use officer check-in and the physical queue instead.

The concierge provides canned English/Filipino guidance with links for Barangay Clearance, Residency, Business Permit and Locational Clearance. The latter two are referrals, not issued documents. Mock ID samples are explicitly simulated; actual uploads without Gemini configuration remain unknown and go to manual assistance. Uploads are limited to 5 MB and raw document bytes are not persisted.

Fees are a server-recorded PHP 0 demo exemption. There is no actual payment, signature or seal. PDFs include a blank signing line and **SAMPLE — NOT VALID** watermarks. This demonstrates feasibility, not production readiness or verified legal compliance.

The current user-approved scope is [HYBRID_SCOPE.md](HYBRID_SCOPE.md). Read AGENTS.md and shared contracts before modifying code. Firebase/Gemini setup is optional; use `.env.example` and keep credentials out of Git.

Checks: `npm run typecheck`, `npm run lint`, `npm run build`. Do not run a production build into the same `.next` directory while the development server is serving the demo.
