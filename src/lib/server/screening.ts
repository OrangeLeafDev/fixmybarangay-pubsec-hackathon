import { SYNTHETIC_RESIDENTS } from "@/data/synthetic-seed";
import type { Draft, Screening, SyntheticResident } from "@/types";

function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

export function findMatchingSyntheticResident(
  name: string,
  address: string
): SyntheticResident | null {
  const normName = normalizeText(name);
  const normAddress = normalizeText(address);

  return (
    SYNTHETIC_RESIDENTS.find((resident) => {
      const resName = normalizeText(resident.name);
      const resAddress = normalizeText(resident.address);
      const nameMatches = resName === normName;
      const addressMatches =
        resAddress === normAddress ||
        resAddress.includes(normAddress) ||
        normAddress.includes(resAddress);
      return nameMatches && addressMatches;
    }) ?? null
  );
}

/**
 * Deterministic business-rule pre-screening (BUSINESS_RULES.md).
 * Never auto-rejects on registry mismatch, missing ID, expired/unreadable ID,
 * or minor status; routes affected applications to the assistance pathway.
 */
export function computeDeterministicScreening(
  draft: Draft,
  aiSignals?: { readable?: boolean | null; expired?: boolean | null; identityMismatch?: boolean }
): Screening {
  const missing: string[] = [];

  if (draft.name.trim().length < 2) {
    missing.push("name");
  }
  if (draft.address.trim().length < 4) {
    missing.push("address");
  }
  if (draft.purpose.trim().length < 3) {
    missing.push("purpose");
  }

  const isMinor =
    draft.applicantType === "minor" || draft.ageBand === "minor";

  if (!isMinor && draft.documentType === "none") {
    missing.push("accepted_id");
  }
  if (isMinor && draft.guardianAssistance && !draft.guardianName?.trim()) {
    missing.push("guardian_confirmation_onsite");
  }

  const matchedResident = findMatchingSyntheticResident(
    draft.name,
    draft.address
  );
  const registryMatch = matchedResident !== null;
  if (!registryMatch) {
    missing.push("registry_verification");
  }

  const readable =
    aiSignals?.readable !== undefined
      ? aiSignals.readable
      : null;
  const expired =
    aiSignals?.expired !== undefined
      ? aiSignals.expired
      : null;

  if (aiSignals?.identityMismatch) missing.push("identity_name_confirmation");
  if (readable === null && draft.documentType !== "none") missing.push("identity_readability_check");
  if (expired === null && draft.documentType !== "none") missing.push("identity_currency_check");
  if (expired === true) missing.push("expired_identity_document");
  if (readable === false) missing.push("unreadable_identity_document");

  const requiresAssistance =
    isMinor ||
    draft.guardianAssistance ||
    draft.applicantType === "representative" ||
    draft.documentType === "none" ||
    readable === false ||
    expired === true ||
    readable === null ||
    expired === null ||
    aiSignals?.identityMismatch === true ||
    missing.length > 0 ||
    !registryMatch ||
    Boolean(matchedResident?.hasClearanceHold);

  return {
    readable,
    expired,
    registryMatch,
    missing,
    requiresAssistance,
  };
}
