# PilaSmart — Citizen Clearance Concierge & Centralized Smart Queue

**Team Counter Two · Build for the Bayan: PH Public Sector AI Hackathon (Challenge 2 Prototype)**

> **PROTOTYPE — SYNTHETIC / MOCK DATA ONLY.** Not an official LGU or Philippine government system.

## Overview
A low-bandwidth, bilingual (**Taglish / English**) civic-tech prototype that reduces counter bottlenecks by moving Barangay Clearance pre-screening, Mock ID readability checks, and form preparation *before* the citizen reaches the counter — uniting **4 access channels** into **1 centralized smart queue** with strict **Human-in-the-Loop** officer verification.

### 4 Access Channels -> 1 Centralized Queue
1. **Online Portal (`index.html`):** Guided onboarding splash (18+ age check + service selector), interactive Taglish/EN Barangay AI Concierge, standard clearance fields (Address, Birth Date, Sex, Marital Status, Religion, Local vs. Abroad/OFW employment), adaptive Touch/Upload signature, RA 10173 consent + plain-language explainer, Review & Confirm modal, and digital queue ticket.
2. **Barangay Kiosk (`index.html?mode=kiosk`):** Simplified touchscreen self-service with priority lane (Senior/PWD/Pregnant) and touch signature pad.
3. **QR Code (`index.html?mode=qr`):** Instant browser entry from barangay hall posters with no app installation.
4. **Assisted Walk-In & Officer Admin (`admin.html`):** Dedicated staff portal (demo PIN: `1234`) with live cross-tab queue sync, visual Mock ID inspection + human confirmation gate, watermarked **`SAMPLE – NOT VALID`** printable draft clearance, and searchable **Application History** with CSV export.

## Hackathon Ground Rules Compliance
- **Synthetic Data Only:** Pre-seeded with fictional applicants (`BC-018`–`BC-023`) and generated `SAMPLE MOCK BARANGAY ID` cards.
- **Prototype Labeling:** Visible `⚠️ PROTOTYPE · MOCK DATA ONLY` badge in the unified sticky header and diagonal **`SAMPLE – NOT VALID`** watermark on all draft clearances.
- **Low-Bandwidth & Bilingual:** Zero build step / zero external CDN dependencies; full **Taglish | English** switcher across citizen and admin views.
- **Human-in-the-Loop:** AI pre-screens completeness only; officers must visually inspect the uploaded ID and explicitly confirm before issuing a draft clearance.
- **Grounded AI & Privacy:** Rule citations (`Mock Brgy. Rules § 1.1–2.1`) and explicit **Republic Act No. 10173 (Data Privacy Act of 2012)** consent + plain-language summary.

## Local Quickstart
```bash
python -m http.server 3636
```
- **Citizen Portal:** `http://localhost:3636/`
- **Staff / Officer Admin:** `http://localhost:3636/admin.html` (Demo PIN: `1234`)

## Target Production Architecture (Google Cloud)
This static prototype demonstrates the complete UX and data flow using browser `localStorage` + `BroadcastChannel`. In production on Google Cloud:
- **Cloud Run:** Hosts the backend API & static frontend with server-side officer authentication (IAM / Identity Platform) and Firestore/Cloud SQL persistence.
- **Cloud Armor + reCAPTCHA Enterprise:** Protects public citizen endpoints from DDoS and automated bot spam.
- **Model Armor + Vertex AI / Gemini:** Screens citizen prompts and attachments for prompt injection/PII before multimodal OCR and concierge responses.
