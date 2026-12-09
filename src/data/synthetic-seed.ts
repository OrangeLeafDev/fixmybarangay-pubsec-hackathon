import type {
  Counter,
  ServiceDefinition,
  SyntheticResident,
} from "@/types";

/**
 * Fictional Barangay Halimbawa synthetic resident registry.
 * STRICTLY SYNTHETIC DEMO DATA — no real PII, no real addresses, no real IDs.
 */
export const SYNTHETIC_RESIDENTS: readonly SyntheticResident[] = [
  {
    id: "res-alex-demo",
    name: "Alex Demo",
    address: "123 Sample Street, Purok Uno, Barangay Halimbawa",
    ageBand: "adult",
    residencyMonths: 36,
    hasClearanceHold: false,
    priorityEligible: false,
  },
  {
    id: "res-sam-demo",
    name: "Sam Demo",
    address: "123 Sample Street, Purok Uno, Barangay Halimbawa",
    ageBand: "minor",
    residencyMonths: 36,
    hasClearanceHold: false,
    priorityEligible: false,
  },
  {
    id: "res-elena-demo",
    name: "Elena Demo",
    address: "45 Example Lane, Purok Dos, Barangay Halimbawa",
    ageBand: "senior",
    residencyMonths: 120,
    hasClearanceHold: false,
    priorityEligible: true,
  },
  {
    id: "res-marco-demo",
    name: "Marco Demo",
    address: "88 Mock Avenue, Purok Tres, Barangay Halimbawa",
    ageBand: "adult",
    residencyMonths: 14,
    hasClearanceHold: true,
    priorityEligible: false,
  },
] as const;

export const SYNTHETIC_SERVICES: readonly ServiceDefinition[] = [
  {
    id: "clearance",
    titleEn: "Barangay Clearance",
    titleFil: "Barangay Clearance",
    summaryEn:
      "Pre-screened clearance request for employment, local transactions, or general civic purpose. Requires officer records verification.",
    summaryFil:
      "Pre-screened na kahilingan para sa trabaho, lokal na transaksyon, o pangkalahatang layunin. Kailangan ng beripikasyon ng opisyal.",
    defaultFeePhp: 0,
    requiresRecordsReview: true,
    requirementsEn: [
      "Applicant name and residential address",
      "Clear purpose of clearance",
      "ID check or assisted verification pathway",
      "Officer confirmation of identity, residency, and barangay records",
    ],
    requirementsFil: [
      "Pangalan at tirahan ng aplikante",
      "Malinaw na layunin ng pagkuha ng clearance",
      "ID check o assisted verification pathway",
      "Kumpirmasyon ng opisyal sa pagkakakilanlan, paninirahan, at rekord",
    ],
  },
  {
    id: "residency",
    titleEn: "Certificate of Residency",
    titleFil: "Sertipiko ng Paninirahan",
    summaryEn:
      "Attests current synthetic residence within Barangay Halimbawa. Does not require records review.",
    summaryFil:
      "Nagpapatunay ng kasalukuyang paninirahan sa Barangay Halimbawa. Hindi kailangan ng records review.",
    defaultFeePhp: 0,
    requiresRecordsReview: false,
    requirementsEn: [
      "Applicant name and residential address",
      "Purpose of residency certification",
      "ID check or assisted verification pathway",
      "Officer confirmation of identity and residency",
    ],
    requirementsFil: [
      "Pangalan at tirahan ng aplikante",
      "Layunin ng sertipiko ng paninirahan",
      "ID check o assisted verification pathway",
      "Kumpirmasyon ng opisyal sa pagkakakilanlan at paninirahan",
    ],
  },
] as const;

export const DEFAULT_COUNTERS: readonly Counter[] = [
  {
    id: "counter-1",
    label: "Counter 1",
    enabled: true,
    supportedLanes: ["standard", "priority"],
    activeTicketId: null,
  },
  {
    id: "counter-2",
    label: "Counter 2 (Assistance)",
    enabled: true,
    supportedLanes: ["assistance", "priority", "standard"],
    activeTicketId: null,
  },
] as const;

export interface DemoPersona {
  uid: string;
  email: string;
  displayName: string;
  role: "citizen" | "officer";
  description: string;
}

/**
 * Local simulation personas for offline/unconfigured demo development.
 * Never used to bypass real Firebase server token verification when Firebase is configured.
 */
export const SIMULATION_PERSONAS: readonly DemoPersona[] = [
  {
    uid: "sim-citizen-alex",
    email: "alex.demo@halimbawa.example",
    displayName: "Alex Demo (Citizen)",
    role: "citizen",
    description: "Synthetic adult resident for standard clearance/residency demo",
  },
  {
    uid: "sim-citizen-sam",
    email: "sam.demo@halimbawa.example",
    displayName: "Sam Demo (Minor / Guardian Assisted)",
    role: "citizen",
    description: "Synthetic minor resident using guardian/officer assistance pathway",
  },
  {
    uid: "sim-officer-1",
    email: "officer.demo@halimbawa.example",
    displayName: "Officer Demo (Barangay Staff)",
    role: "officer",
    description: "Authorized mock barangay officer for check-in, queue, review, and issuance",
  },
] as const;
