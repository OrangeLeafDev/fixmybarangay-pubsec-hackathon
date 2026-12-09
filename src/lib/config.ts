export const APP_CONFIG = {
  appName:
    process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Barangay Digital Services",
  barangayName:
    process.env.NEXT_PUBLIC_BARANGAY_NAME?.trim() || "Barangay Halimbawa",
  timezone:
    process.env.NEXT_PUBLIC_APP_TIMEZONE?.trim() || "Asia/Manila",
  pollingIntervalMs: 4000,
  watermarkText: "SAMPLE — NOT VALID",
  syntheticNotice:
    "Fictional demo environment only. Do not enter real personal data, actual government IDs, or real children's records.",
} as const;

export const FIRESTORE_COLLECTIONS = {
  users: "users",
  residents: "residents",
  services: "services",
  applications: "applications",
  queueTickets: "queueTickets",
  counters: "counters",
  sequences: "sequences",
  activeTickets: "activeTickets",
  publicQueue: "publicQueue",
  auditLogs: "auditLogs",
  feedback: "feedback",
  idAssessments: "idAssessments",
} as const;
