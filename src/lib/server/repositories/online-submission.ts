import crypto from "node:crypto";
import { FIRESTORE_COLLECTIONS } from "@/lib/config";
import { AppError } from "@/lib/errors";
import { CompleteDraftSchema, type Application } from "@/types";
import type { AuthenticatedActor } from "../auth";
import { isSimulationMode } from "../env";
import { getAdminFirestore } from "../firebase-admin";
import { getSimulationDb, persistSimulationDb } from "../simulation-store";

export async function submitOnlineApplication(actor: AuthenticatedActor, applicationId: string): Promise<Application> {
  function submit(existing: Application | undefined): Application {
    if (!existing || existing.ownerUid !== actor.uid) throw new AppError("NOT_FOUND", "Application not found.", 404);
    if (existing.status !== "draft") throw new AppError("STATE_CONFLICT", "Only a draft can be submitted. Correct returned applications before resubmitting.", 409);
    CompleteDraftSchema.parse(existing);
    return { ...existing, status: "submitted", submissionChannel: "online", submittedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), feeStatus: "exempt" };
  }
  const audit = { id: crypto.randomUUID(), actorUid: actor.uid, actorRole: actor.role, action: "application.submit_online", entityType: "application" as const, entityId: applicationId, timestamp: new Date().toISOString(), reasonCode: "zero_fee_demo_exemption" };
  if (isSimulationMode()) {
    const db = getSimulationDb();
    const application = submit(db.applications.get(applicationId));
    db.applications.set(applicationId, application);
    db.auditLogs.push(audit);
    persistSimulationDb();
    return application;
  }
  const db = getAdminFirestore();
  if (!db) throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  return db.runTransaction(async (tx) => {
    const ref = db.collection(FIRESTORE_COLLECTIONS.applications).doc(applicationId);
    const snapshot = await tx.get(ref);
    const application = submit(snapshot.exists ? snapshot.data() as Application : undefined);
    tx.set(ref, JSON.parse(JSON.stringify(application)));
    tx.set(db.collection(FIRESTORE_COLLECTIONS.auditLogs).doc(audit.id), audit);
    return application;
  });
}
