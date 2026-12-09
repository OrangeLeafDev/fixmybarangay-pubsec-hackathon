/** Calendar checks only; these are advisory and do not establish authenticity. */
export function isCalendarDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function evaluateDocumentDates(
  issuedOn: string | null,
  expiresOn: string | null,
  today: string
): { expired: boolean | null; warnings: string[] } {
  if ((issuedOn && !isCalendarDate(issuedOn)) || (expiresOn && !isCalendarDate(expiresOn))) {
    return { expired: null, warnings: ["Document dates could not be verified. Officer assistance is required."] };
  }
  if (issuedOn && (issuedOn > today || (expiresOn && issuedOn > expiresOn))) {
    return { expired: null, warnings: ["The document dates are inconsistent. Please ask for officer assistance."] };
  }
  if (!expiresOn) {
    return { expired: null, warnings: ["No expiry date was established. Current validity and the latest issued version require officer verification."] };
  }
  return { expired: expiresOn < today, warnings: [] };
}
