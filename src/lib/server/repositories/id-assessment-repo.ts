import crypto from "node:crypto";
import { FIRESTORE_COLLECTIONS } from "@/lib/config";
import { AppError } from "@/lib/errors";
import { evaluateDocumentDates } from "@/lib/identity-validity";
import { getLocalDateKey } from "@/lib/utils";
import type { IdentityAssessmentRecord, ValidateIdResponse } from "@/types";
import { isSimulationMode } from "../env";
import { getAdminFirestore } from "../firebase-admin";
import { getSimulationDb, persistSimulationDb } from "../simulation-store";

export async function saveIdentityAssessment(ownerUid: string, result: ValidateIdResponse): Promise<ValidateIdResponse> {
  const id = crypto.randomUUID();
  const record: IdentityAssessmentRecord = { id, ownerUid, result, createdAt: new Date().toISOString() };
  if (isSimulationMode()) {
    getSimulationDb().idAssessments.set(id, record);
    persistSimulationDb();
  } else {
    const db = getAdminFirestore();
    if (!db) throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
    await db.collection(FIRESTORE_COLLECTIONS.idAssessments).doc(id).set(record);
  }
  return { ...result, assessmentId: id };
}

export async function getAssessmentSignals(ownerUid: string, assessmentId: string | undefined, applicantName: string) {
  if (!assessmentId) return undefined;
  let record: IdentityAssessmentRecord | undefined;
  if (isSimulationMode()) {
    record = getSimulationDb().idAssessments.get(assessmentId);
  } else {
    const db = getAdminFirestore();
    if (!db) throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
    const snapshot = await db.collection(FIRESTORE_COLLECTIONS.idAssessments).doc(assessmentId).get();
    record = snapshot.exists ? snapshot.data() as IdentityAssessmentRecord : undefined;
  }
  if (!record || record.ownerUid !== ownerUid) {
    throw new AppError("NOT_FOUND", "Identity check not found for this citizen.", 404);
  }
  if (Date.now() - Date.parse(record.createdAt) > 24 * 60 * 60 * 1000) {
    return { readable: null, expired: null, identityMismatch: false };
  }
  const result = record.result;
  const { expired } = evaluateDocumentDates(result.issuedOn, result.expiresOn, getLocalDateKey());
  const normalized = (value: string) => value.trim().toLocaleLowerCase().replace(/\s+/g, " ");
  return {
    readable: result.readable,
    expired: result.readable === true ? expired : null,
    identityMismatch: Boolean(result.extracted.name && normalized(result.extracted.name) !== normalized(applicantName)),
  };
}
