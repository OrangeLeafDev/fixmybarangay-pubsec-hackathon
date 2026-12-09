import crypto from "crypto";
import {
  DEFAULT_COUNTERS,
  SYNTHETIC_RESIDENTS,
  SYNTHETIC_SERVICES,
} from "@/data/synthetic-seed";
import { FIRESTORE_COLLECTIONS } from "@/lib/config";
import { AppError } from "@/lib/errors";
import { getLocalDateKey } from "@/lib/utils";
import type {
  Application,
  AuditLogEntry,
  CheckInRequest,
  Counter,
  Draft,
  FeedbackEntry,
  Lane,
  PublicQueueItem,
  QueueActionRequest,
  ReviewApplicationRequest,
  Ticket,
  TicketRecord,
  UpdateCounterRequest,
} from "@/types";
import {
  canTransitionApplication,
  canTransitionTicket,
  isTicketActive,
} from "@/types";
import type { AuthenticatedActor } from "../auth";
import { assertApplicationAccess } from "../auth";
import { isSimulationMode } from "../env";
import { getAdminFirestore } from "../firebase-admin";
import { computeDeterministicScreening } from "../screening";
import { getSimulationDb, persistSimulationDb } from "../simulation-store";
import { getAssessmentSignals } from "./id-assessment-repo";

interface InternalTicketRecord extends TicketRecord {
  queueOrderAt?: string;
}

export interface OperationalMetrics {
  applicationsTotal: number;
  byStatus: Record<string, number>;
  activeTicketsTotal: number;
  waitingCount: number;
  calledCount: number;
  servingCount: number;
  completedCount: number;
  averageWaitSeconds: number | null;
  averageRating: number | null;
  feedbackCount: number;
}

function toPublicTicket(record: TicketRecord): Ticket {
  return {
    id: record.id,
    applicationId: record.applicationId,
    number: record.number,
    lane: record.lane,
    state: record.state,
    counterId: record.counterId,
    queuedAt: record.queuedAt,
    priorityVerified: record.priorityVerified,
  };
}

function sortTicketsForQueue(tickets: InternalTicketRecord[]): InternalTicketRecord[] {
  return [...tickets].sort((a, b) => {
    const prioDiff = Number(b.priorityVerified) - Number(a.priorityVerified);
    if (prioDiff !== 0) return prioDiff;
    const orderA = a.queueOrderAt ?? a.queuedAt;
    const orderB = b.queueOrderAt ?? b.queuedAt;
    return orderA.localeCompare(orderB);
  });
}

function resolveLane(app: Application, priorityVerified: boolean): Lane {
  if (
    app.screening.requiresAssistance ||
    app.applicantType === "minor" ||
    app.guardianAssistance ||
    app.documentType === "none"
  ) {
    return "assistance";
  }
  if (priorityVerified) {
    return "priority";
  }
  return "standard";
}

function formatTicketNumber(seq: number): string {
  return `Q-${String(seq).padStart(3, "0")}`;
}

async function ensureFirestoreCountersSeeded() {
  const firestore = getAdminFirestore();
  if (!firestore) return;
  const col = firestore.collection(FIRESTORE_COLLECTIONS.counters);
  const snap = await col.limit(1).get();
  if (!snap.empty) return;
  const batch = firestore.batch();
  for (const counter of DEFAULT_COUNTERS) {
    batch.set(col.doc(counter.id), { ...counter });
  }
  for (const resident of SYNTHETIC_RESIDENTS) {
    batch.set(
      firestore.collection(FIRESTORE_COLLECTIONS.residents).doc(resident.id),
      { ...resident }
    );
  }
  for (const service of SYNTHETIC_SERVICES) {
    batch.set(
      firestore.collection(FIRESTORE_COLLECTIONS.services).doc(service.id),
      { ...service }
    );
  }
  await batch.commit();
}

function recordSimAudit(
  actor: AuthenticatedActor,
  action: string,
  entityType: AuditLogEntry["entityType"],
  entityId: string,
  reasonCode?: string
) {
  const db = getSimulationDb();
  db.auditLogs.push({
    id: crypto.randomUUID(),
    actorUid: actor.uid,
    actorRole: actor.role,
    action,
    entityType,
    entityId,
    timestamp: new Date().toISOString(),
    ...(reasonCode ? { reasonCode } : {}),
  });
}

export async function createApplicationDraft(
  actor: AuthenticatedActor,
  draft: Draft
): Promise<Application> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const screening = computeDeterministicScreening(draft, await getAssessmentSignals(actor.uid, draft.idAssessmentId, draft.name));

  const application: Application = {
    ...draft,
    id,
    ownerUid: actor.uid,
    status: "draft",
    screening,
    feeStatus: "pending",
    createdAt: now,
    updatedAt: now,
  };

  if (isSimulationMode()) {
    const db = getSimulationDb();
    db.applications.set(id, application);
    recordSimAudit(actor, "application.create_draft", "application", id);
    persistSimulationDb();
    return application;
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }
  await firestore.runTransaction(async (tx) => {
    tx.set(
      firestore.collection(FIRESTORE_COLLECTIONS.applications).doc(id),
      application
    );
    const auditId = crypto.randomUUID();
    tx.set(
      firestore.collection(FIRESTORE_COLLECTIONS.auditLogs).doc(auditId),
      {
        id: auditId,
        actorUid: actor.uid,
        actorRole: actor.role,
        action: "application.create_draft",
        entityType: "application",
        entityId: id,
        timestamp: now,
      }
    );
  });

  return application;
}

export async function listApplications(
  actor: AuthenticatedActor
): Promise<Application[]> {
  if (isSimulationMode()) {
    const db = getSimulationDb();
    const all = Array.from(db.applications.values());
    const filtered =
      actor.role === "officer"
        ? all
        : all.filter((app) => app.ownerUid === actor.uid);
    return filtered.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }
  const col = firestore.collection(FIRESTORE_COLLECTIONS.applications);
  const snap =
    actor.role === "officer"
      ? await col.orderBy("updatedAt", "desc").get()
      : await col
          .where("ownerUid", "==", actor.uid)
          .orderBy("updatedAt", "desc")
          .get();

  return snap.docs.map((d) => d.data() as Application);
}

export async function getApplicationWithTicket(
  actor: AuthenticatedActor,
  applicationId: string
): Promise<{ application: Application; ticket: Ticket | null }> {
  if (isSimulationMode()) {
    const db = getSimulationDb();
    const app = db.applications.get(applicationId);
    if (!app) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    assertApplicationAccess(actor, app.ownerUid);

    const matchingTickets = Array.from(db.tickets.values())
      .filter((t) => t.applicationId === applicationId)
      .sort((a, b) => b.queuedAt.localeCompare(a.queuedAt));

    return {
      application: app,
      ticket: matchingTickets[0] ? toPublicTicket(matchingTickets[0]) : null,
    };
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }

  const appDoc = await firestore
    .collection(FIRESTORE_COLLECTIONS.applications)
    .doc(applicationId)
    .get();
  if (!appDoc.exists) {
    throw new AppError("NOT_FOUND", "Application not found.", 404);
  }
  const app = appDoc.data() as Application;
  assertApplicationAccess(actor, app.ownerUid);

  const ticketSnap = await firestore
    .collection(FIRESTORE_COLLECTIONS.queueTickets)
    .where("applicationId", "==", applicationId)
    .get();
  const tickets = ticketSnap.docs
    .map((d) => d.data() as TicketRecord)
    .sort((a, b) => b.queuedAt.localeCompare(a.queuedAt));

  return {
    application: app,
    ticket: tickets[0] ? toPublicTicket(tickets[0]) : null,
  };
}

export async function updateApplicationDraft(
  actor: AuthenticatedActor,
  applicationId: string,
  partial: Partial<Draft>
): Promise<Application> {
  const now = new Date().toISOString();

  if (isSimulationMode()) {
    const db = getSimulationDb();
    const existing = db.applications.get(applicationId);
    if (!existing) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    if (existing.ownerUid !== actor.uid) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    if (existing.status !== "draft" && existing.status !== "returned") {
      throw new AppError(
        "STATE_CONFLICT",
        "Only draft or returned applications can be edited.",
        409
      );
    }

    const mergedDraft: Draft = {
      service: partial.service ?? existing.service,
      applicantType: partial.applicantType ?? existing.applicantType,
      name: partial.name ?? existing.name,
      address: partial.address ?? existing.address,
      purpose: partial.purpose ?? existing.purpose,
      documentType: partial.documentType ?? existing.documentType,
      guardianAssistance:
        partial.guardianAssistance ?? existing.guardianAssistance,
      priorityRequested:
        partial.priorityRequested ?? existing.priorityRequested,
      ageBand: partial.ageBand ?? existing.ageBand,
      guardianName: partial.guardianName ?? existing.guardianName,
      deliveryMethod: partial.deliveryMethod ?? existing.deliveryMethod,
      idAssessmentId: partial.idAssessmentId ?? existing.idAssessmentId,
      formalPurpose: partial.formalPurpose ?? existing.formalPurpose,
    };

    const updated: Application = {
      ...existing,
      ...mergedDraft,
      status: "draft",
      reviewReason: undefined,
      screening: computeDeterministicScreening(mergedDraft, await getAssessmentSignals(actor.uid, mergedDraft.idAssessmentId, mergedDraft.name)),
      updatedAt: now,
    };

    delete updated.verification;
    db.applications.set(applicationId, updated);
    recordSimAudit(actor, "application.update_draft", "application", applicationId);
    persistSimulationDb();
    return updated;
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }

  return firestore.runTransaction(async (tx) => {
    const ref = firestore
      .collection(FIRESTORE_COLLECTIONS.applications)
      .doc(applicationId);
    const snap = await tx.get(ref);
    if (!snap.exists) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    const existing = snap.data() as Application;
    if (existing.ownerUid !== actor.uid) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    if (existing.status !== "draft" && existing.status !== "returned") {
      throw new AppError(
        "STATE_CONFLICT",
        "Only draft or returned applications can be edited.",
        409
      );
    }

    const mergedDraft: Draft = {
      service: partial.service ?? existing.service,
      applicantType: partial.applicantType ?? existing.applicantType,
      name: partial.name ?? existing.name,
      address: partial.address ?? existing.address,
      purpose: partial.purpose ?? existing.purpose,
      documentType: partial.documentType ?? existing.documentType,
      guardianAssistance:
        partial.guardianAssistance ?? existing.guardianAssistance,
      priorityRequested:
        partial.priorityRequested ?? existing.priorityRequested,
      ageBand: partial.ageBand ?? existing.ageBand,
      guardianName: partial.guardianName ?? existing.guardianName,
      deliveryMethod: partial.deliveryMethod ?? existing.deliveryMethod,
      idAssessmentId: partial.idAssessmentId ?? existing.idAssessmentId,
      formalPurpose: partial.formalPurpose ?? existing.formalPurpose,
    };

    const updated: Application = {
      ...existing,
      ...mergedDraft,
      status: "draft",
      screening: computeDeterministicScreening(mergedDraft, await getAssessmentSignals(actor.uid, mergedDraft.idAssessmentId, mergedDraft.name)),
      updatedAt: now,
    };
    delete updated.reviewReason;
    delete updated.verification;

    tx.set(ref, JSON.parse(JSON.stringify(updated)));
    const auditId = crypto.randomUUID();
    tx.set(
      firestore.collection(FIRESTORE_COLLECTIONS.auditLogs).doc(auditId),
      {
        id: auditId,
        actorUid: actor.uid,
        actorRole: actor.role,
        action: "application.update_draft",
        entityType: "application",
        entityId: applicationId,
        timestamp: now,
      }
    );
    return updated;
  });
}

export async function checkInApplication(
  officer: AuthenticatedActor,
  applicationId: string,
  input: CheckInRequest
): Promise<{ application: Application; ticket: Ticket }> {
  const now = new Date().toISOString();
  const dateKey = getLocalDateKey();

  if (isSimulationMode()) {
    const db = getSimulationDb();
    const app = db.applications.get(applicationId);
    if (!app) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    if (app.status !== "draft") {
      throw new AppError(
        "STATE_CONFLICT",
        "Only draft applications can be checked in onsite.",
        409
      );
    }

    const existingTicketId = db.activeTicketsByOwner.get(app.ownerUid);
    if (existingTicketId) {
      const existingTicket = db.tickets.get(existingTicketId);
      if (existingTicket && isTicketActive(existingTicket.state)) {
        throw new AppError(
          "STATE_CONFLICT",
          `Applicant already has an active ticket (${existingTicket.number}).`,
          409
        );
      }
    }

    const nextSeq = (db.dailySequenceByDate.get(dateKey) ?? 0) + 1;
    db.dailySequenceByDate.set(dateKey, nextSeq);

    const lane = resolveLane(app, input.priorityVerified);
    const ticketId = crypto.randomUUID();
    const ticket: InternalTicketRecord = {
      id: ticketId,
      applicationId: app.id,
      ownerUid: app.ownerUid,
      number: formatTicketNumber(nextSeq),
      lane,
      priorityVerified: input.priorityVerified,
      state: "waiting",
      counterId: null,
      queuedAt: now,
      queueOrderAt: now,
    };

    const updatedApp: Application = {
      ...app,
      status: "submitted",
      updatedAt: now,
    };

    db.applications.set(app.id, updatedApp);
    db.tickets.set(ticketId, ticket);
    db.activeTicketsByOwner.set(app.ownerUid, ticketId);
    recordSimAudit(officer, "application.check_in", "ticket", ticketId);
    persistSimulationDb();

    return { application: updatedApp, ticket: toPublicTicket(ticket) };
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }
  await ensureFirestoreCountersSeeded();

  return firestore.runTransaction(async (tx) => {
    const appRef = firestore
      .collection(FIRESTORE_COLLECTIONS.applications)
      .doc(applicationId);
    const appSnap = await tx.get(appRef);
    if (!appSnap.exists) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    const app = appSnap.data() as Application;
    if (app.status !== "draft") {
      throw new AppError(
        "STATE_CONFLICT",
        "Only draft applications can be checked in onsite.",
        409
      );
    }

    const activeRef = firestore
      .collection(FIRESTORE_COLLECTIONS.activeTickets)
      .doc(app.ownerUid);
    const activeSnap = await tx.get(activeRef);
    if (activeSnap.exists) {
      const activeTicketId = (activeSnap.data() as { ticketId: string })
        .ticketId;
      const existingTicketSnap = await tx.get(
        firestore
          .collection(FIRESTORE_COLLECTIONS.queueTickets)
          .doc(activeTicketId)
      );
      if (existingTicketSnap.exists) {
        const existingTicket = existingTicketSnap.data() as TicketRecord;
        if (isTicketActive(existingTicket.state)) {
          throw new AppError(
            "STATE_CONFLICT",
            `Applicant already has an active ticket (${existingTicket.number}).`,
            409
          );
        }
      }
    }

    const seqRef = firestore
      .collection(FIRESTORE_COLLECTIONS.sequences)
      .doc(dateKey);
    const seqSnap = await tx.get(seqRef);
    const nextSeq =
      (seqSnap.exists
        ? ((seqSnap.data() as { nextNumber: number }).nextNumber ?? 0)
        : 0) + 1;
    tx.set(seqRef, { nextNumber: nextSeq });

    const lane = resolveLane(app, input.priorityVerified);
    const ticketId = crypto.randomUUID();
    const ticket: InternalTicketRecord = {
      id: ticketId,
      applicationId: app.id,
      ownerUid: app.ownerUid,
      number: formatTicketNumber(nextSeq),
      lane,
      priorityVerified: input.priorityVerified,
      state: "waiting",
      counterId: null,
      queuedAt: now,
      queueOrderAt: now,
    };

    const updatedApp: Application = {
      ...app,
      status: "submitted",
      updatedAt: now,
    };

    tx.set(appRef, updatedApp);
    tx.set(
      firestore.collection(FIRESTORE_COLLECTIONS.queueTickets).doc(ticketId),
      ticket
    );
    tx.set(activeRef, { ticketId });
    tx.set(
      firestore.collection(FIRESTORE_COLLECTIONS.publicQueue).doc(ticketId),
      {
        number: ticket.number,
        counterLabel: null,
        state: ticket.state,
      }
    );

    const auditId = crypto.randomUUID();
    tx.set(
      firestore.collection(FIRESTORE_COLLECTIONS.auditLogs).doc(auditId),
      {
        id: auditId,
        actorUid: officer.uid,
        actorRole: officer.role,
        action: "application.check_in",
        entityType: "ticket",
        entityId: ticketId,
        timestamp: now,
      }
    );

    return { application: updatedApp, ticket: toPublicTicket(ticket) };
  });
}

export async function listQueueAndCounters(): Promise<{
  tickets: Ticket[];
  counters: Counter[];
}> {
  if (isSimulationMode()) {
    const db = getSimulationDb();
    const tickets = sortTicketsForQueue(Array.from(db.tickets.values())).map(
      toPublicTicket
    );
    const counters = Array.from(db.counters.values()).sort((a, b) =>
      a.id.localeCompare(b.id)
    );
    return { tickets, counters };
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }
  await ensureFirestoreCountersSeeded();

  const [ticketsSnap, countersSnap] = await Promise.all([
    firestore.collection(FIRESTORE_COLLECTIONS.queueTickets).get(),
    firestore.collection(FIRESTORE_COLLECTIONS.counters).get(),
  ]);

  const tickets = sortTicketsForQueue(
    ticketsSnap.docs.map((d) => d.data() as InternalTicketRecord)
  ).map(toPublicTicket);
  const counters = countersSnap.docs
    .map((d) => d.data() as Counter)
    .sort((a, b) => a.id.localeCompare(b.id));

  return { tickets, counters };
}

export async function performQueueAction(
  officer: AuthenticatedActor,
  input: QueueActionRequest
): Promise<Ticket> {
  const now = new Date().toISOString();

  if (isSimulationMode()) {
    const db = getSimulationDb();

    if (input.action === "call_next") {
      const counter = db.counters.get(input.counterId!);
      if (!counter) {
        throw new AppError("NOT_FOUND", "Counter not found.", 404);
      }
      if (!counter.enabled) {
        throw new AppError("STATE_CONFLICT", "Counter is disabled.", 409);
      }
      if (counter.activeTicketId) {
        throw new AppError(
          "STATE_CONFLICT",
          "Counter already has an active ticket.",
          409
        );
      }

      const waitingCompatible = sortTicketsForQueue(
        Array.from(db.tickets.values()).filter(
          (t) =>
            t.state === "waiting" && counter.supportedLanes.includes(t.lane)
        )
      );

      const nextTicket = waitingCompatible[0];
      if (!nextTicket) {
        throw new AppError(
          "STATE_CONFLICT",
          "No waiting tickets match this counter's supported lanes.",
          409
        );
      }

      const updatedTicket: InternalTicketRecord = {
        ...nextTicket,
        state: "called",
        counterId: counter.id,
        calledAt: now,
      };
      db.tickets.set(updatedTicket.id, updatedTicket);
      db.counters.set(counter.id, {
        ...counter,
        activeTicketId: updatedTicket.id,
      });

      recordSimAudit(officer, "queue.call_next", "ticket", updatedTicket.id);
      persistSimulationDb();
      return toPublicTicket(updatedTicket);
    }

    const ticket = db.tickets.get(input.ticketId!) as
      | InternalTicketRecord
      | undefined;
    if (!ticket) {
      throw new AppError("NOT_FOUND", "Ticket not found.", 404);
    }

    if (input.action === "serve") {
      if (!canTransitionTicket(ticket.state, "serving")) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot serve ticket from state "${ticket.state}".`,
          409
        );
      }
      const updatedTicket: InternalTicketRecord = {
        ...ticket,
        state: "serving",
        servingAt: now,
      };
      db.tickets.set(updatedTicket.id, updatedTicket);

      const app = db.applications.get(ticket.applicationId);
      if (app && app.status === "submitted") {
        db.applications.set(app.id, {
          ...app,
          status: "under_review",
          updatedAt: now,
        });
      }

      recordSimAudit(officer, "queue.serve", "ticket", updatedTicket.id);
      persistSimulationDb();
      return toPublicTicket(updatedTicket);
    }

    if (input.action === "skip") {
      if (!canTransitionTicket(ticket.state, "skipped")) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot skip ticket from state "${ticket.state}".`,
          409
        );
      }
      if (ticket.counterId) {
        const counter = db.counters.get(ticket.counterId);
        if (counter && counter.activeTicketId === ticket.id) {
          db.counters.set(counter.id, { ...counter, activeTicketId: null });
        }
      }
      const updatedTicket: InternalTicketRecord = {
        ...ticket,
        state: "skipped",
        counterId: null,
      };
      db.tickets.set(updatedTicket.id, updatedTicket);
      recordSimAudit(officer, "queue.skip", "ticket", updatedTicket.id);
      persistSimulationDb();
      return toPublicTicket(updatedTicket);
    }

    if (input.action === "requeue") {
      if (!canTransitionTicket(ticket.state, "waiting")) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot requeue ticket from state "${ticket.state}".`,
          409
        );
      }
      const updatedTicket: InternalTicketRecord = {
        ...ticket,
        state: "waiting",
        counterId: null,
        queueOrderAt: now,
      };
      db.tickets.set(updatedTicket.id, updatedTicket);
      recordSimAudit(officer, "queue.requeue", "ticket", updatedTicket.id);
      persistSimulationDb();
      return toPublicTicket(updatedTicket);
    }

    // cancel
    if (!canTransitionTicket(ticket.state, "cancelled")) {
      throw new AppError(
        "STATE_CONFLICT",
        `Cannot cancel ticket from state "${ticket.state}".`,
        409
      );
    }
    if (ticket.counterId) {
      const counter = db.counters.get(ticket.counterId);
      if (counter && counter.activeTicketId === ticket.id) {
        db.counters.set(counter.id, { ...counter, activeTicketId: null });
      }
    }
    if (db.activeTicketsByOwner.get(ticket.ownerUid) === ticket.id) {
      db.activeTicketsByOwner.delete(ticket.ownerUid);
    }
    const updatedTicket: InternalTicketRecord = {
      ...ticket,
      state: "cancelled",
      counterId: null,
      cancelledReason: input.reason,
    };
    db.tickets.set(updatedTicket.id, updatedTicket);
    recordSimAudit(
      officer,
      "queue.cancel",
      "ticket",
      updatedTicket.id,
      input.reason
    );
    persistSimulationDb();
    return toPublicTicket(updatedTicket);
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }
  await ensureFirestoreCountersSeeded();

  return firestore.runTransaction(async (tx) => {
    if (input.action === "call_next") {
      const counterRef = firestore
        .collection(FIRESTORE_COLLECTIONS.counters)
        .doc(input.counterId!);
      const counterSnap = await tx.get(counterRef);
      if (!counterSnap.exists) {
        throw new AppError("NOT_FOUND", "Counter not found.", 404);
      }
      const counter = counterSnap.data() as Counter;
      if (!counter.enabled) {
        throw new AppError("STATE_CONFLICT", "Counter is disabled.", 409);
      }
      if (counter.activeTicketId) {
        throw new AppError(
          "STATE_CONFLICT",
          "Counter already has an active ticket.",
          409
        );
      }

      const waitingSnap = await tx.get(
        firestore
          .collection(FIRESTORE_COLLECTIONS.queueTickets)
          .where("state", "==", "waiting")
      );
      const compatible = sortTicketsForQueue(
        waitingSnap.docs
          .map((d) => d.data() as InternalTicketRecord)
          .filter((t) => counter.supportedLanes.includes(t.lane))
      );

      const nextTicket = compatible[0];
      if (!nextTicket) {
        throw new AppError(
          "STATE_CONFLICT",
          "No waiting tickets match this counter's supported lanes.",
          409
        );
      }

      const updatedTicket: InternalTicketRecord = {
        ...nextTicket,
        state: "called",
        counterId: counter.id,
        calledAt: now,
      };
      tx.set(
        firestore
          .collection(FIRESTORE_COLLECTIONS.queueTickets)
          .doc(updatedTicket.id),
        updatedTicket
      );
      tx.set(counterRef, { ...counter, activeTicketId: updatedTicket.id });
      tx.set(
        firestore
          .collection(FIRESTORE_COLLECTIONS.publicQueue)
          .doc(updatedTicket.id),
        {
          number: updatedTicket.number,
          counterLabel: counter.label,
          state: updatedTicket.state,
        }
      );

      const auditId = crypto.randomUUID();
      tx.set(
        firestore.collection(FIRESTORE_COLLECTIONS.auditLogs).doc(auditId),
        {
          id: auditId,
          actorUid: officer.uid,
          actorRole: officer.role,
          action: "queue.call_next",
          entityType: "ticket",
          entityId: updatedTicket.id,
          timestamp: now,
        }
      );
      return toPublicTicket(updatedTicket);
    }

    const ticketRef = firestore
      .collection(FIRESTORE_COLLECTIONS.queueTickets)
      .doc(input.ticketId!);
    const ticketSnap = await tx.get(ticketRef);
    if (!ticketSnap.exists) {
      throw new AppError("NOT_FOUND", "Ticket not found.", 404);
    }
    const ticket = ticketSnap.data() as InternalTicketRecord;

    if (input.action === "serve") {
      if (!canTransitionTicket(ticket.state, "serving")) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot serve ticket from state "${ticket.state}".`,
          409
        );
      }
      const updatedTicket: InternalTicketRecord = {
        ...ticket,
        state: "serving",
        servingAt: now,
      };
      const appRef = firestore
        .collection(FIRESTORE_COLLECTIONS.applications)
        .doc(ticket.applicationId);
      const appSnap = await tx.get(appRef);
      const counterSnap = ticket.counterId
        ? await tx.get(
            firestore
              .collection(FIRESTORE_COLLECTIONS.counters)
              .doc(ticket.counterId)
          )
        : null;

      tx.set(ticketRef, updatedTicket);
      if (appSnap.exists) {
        const app = appSnap.data() as Application;
        if (app.status === "submitted") {
          tx.set(appRef, { ...app, status: "under_review", updatedAt: now });
        }
      }
      tx.set(
        firestore
          .collection(FIRESTORE_COLLECTIONS.publicQueue)
          .doc(updatedTicket.id),
        {
          number: updatedTicket.number,
          counterLabel: counterSnap?.exists
            ? (counterSnap.data() as Counter).label
            : null,
          state: updatedTicket.state,
        }
      );
      return toPublicTicket(updatedTicket);
    }

    if (input.action === "skip") {
      if (!canTransitionTicket(ticket.state, "skipped")) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot skip ticket from state "${ticket.state}".`,
          409
        );
      }
      if (ticket.counterId) {
        const cRef = firestore
          .collection(FIRESTORE_COLLECTIONS.counters)
          .doc(ticket.counterId);
        const cSnap = await tx.get(cRef);
        if (cSnap.exists) {
          const counter = cSnap.data() as Counter;
          if (counter.activeTicketId === ticket.id) {
            tx.set(cRef, { ...counter, activeTicketId: null });
          }
        }
      }
      const updatedTicket: InternalTicketRecord = {
        ...ticket,
        state: "skipped",
        counterId: null,
      };
      tx.set(ticketRef, updatedTicket);
      tx.set(
        firestore
          .collection(FIRESTORE_COLLECTIONS.publicQueue)
          .doc(updatedTicket.id),
        {
          number: updatedTicket.number,
          counterLabel: null,
          state: updatedTicket.state,
        }
      );
      return toPublicTicket(updatedTicket);
    }

    if (input.action === "requeue") {
      if (!canTransitionTicket(ticket.state, "waiting")) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot requeue ticket from state "${ticket.state}".`,
          409
        );
      }
      const updatedTicket: InternalTicketRecord = {
        ...ticket,
        state: "waiting",
        counterId: null,
        queueOrderAt: now,
      };
      tx.set(ticketRef, updatedTicket);
      tx.set(
        firestore
          .collection(FIRESTORE_COLLECTIONS.publicQueue)
          .doc(updatedTicket.id),
        {
          number: updatedTicket.number,
          counterLabel: null,
          state: updatedTicket.state,
        }
      );
      return toPublicTicket(updatedTicket);
    }

    // cancel
    if (!canTransitionTicket(ticket.state, "cancelled")) {
      throw new AppError(
        "STATE_CONFLICT",
        `Cannot cancel ticket from state "${ticket.state}".`,
        409
      );
    }
    if (ticket.counterId) {
      const cRef = firestore
        .collection(FIRESTORE_COLLECTIONS.counters)
        .doc(ticket.counterId);
      const cSnap = await tx.get(cRef);
      if (cSnap.exists) {
        const counter = cSnap.data() as Counter;
        if (counter.activeTicketId === ticket.id) {
          tx.set(cRef, { ...counter, activeTicketId: null });
        }
      }
    }
    tx.delete(
      firestore
        .collection(FIRESTORE_COLLECTIONS.activeTickets)
        .doc(ticket.ownerUid)
    );
    const updatedTicket: InternalTicketRecord = {
      ...ticket,
      state: "cancelled",
      counterId: null,
      cancelledReason: input.reason,
    };
    tx.set(ticketRef, updatedTicket);
    tx.delete(
      firestore
        .collection(FIRESTORE_COLLECTIONS.publicQueue)
        .doc(updatedTicket.id)
    );
    return toPublicTicket(updatedTicket);
  });
}

function closeSimTicketsForApplication(applicationId: string, now: string) {
  const db = getSimulationDb();
  for (const [ticketId, ticket] of db.tickets.entries()) {
    if (ticket.applicationId === applicationId && isTicketActive(ticket.state)) {
      if (ticket.counterId) {
        const counter = db.counters.get(ticket.counterId);
        if (counter && counter.activeTicketId === ticketId) {
          db.counters.set(counter.id, { ...counter, activeTicketId: null });
        }
      }
      if (db.activeTicketsByOwner.get(ticket.ownerUid) === ticketId) {
        db.activeTicketsByOwner.delete(ticket.ownerUid);
      }
      db.tickets.set(ticketId, {
        ...ticket,
        state: "completed",
        counterId: null,
        completedAt: now,
      });
    }
  }
}

export async function reviewApplication(
  officer: AuthenticatedActor,
  applicationId: string,
  input: ReviewApplicationRequest
): Promise<Application> {
  const now = new Date().toISOString();

  if (isSimulationMode()) {
    const db = getSimulationDb();
    const existing = db.applications.get(applicationId);
    if (!existing) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }

    const mergedVerification = {
      identityVerified:
        input.identityVerified ?? existing.verification?.identityVerified ?? false,
      residencyVerified:
        input.residencyVerified ?? existing.verification?.residencyVerified ?? false,
      recordsReviewed:
        input.recordsReviewed ?? existing.verification?.recordsReviewed ?? false,
      verifiedBy: officer.uid,
      verifiedAt: now,
    };
    const nextFeeStatus = input.feeStatus ?? existing.feeStatus;

    if (input.action === "verify") {
      if (
        existing.status !== "submitted" &&
        existing.status !== "under_review"
      ) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot verify application in status "${existing.status}".`,
          409
        );
      }
      const updated: Application = {
        ...existing,
        status: "under_review",
        verification: mergedVerification,
        feeStatus: nextFeeStatus,
        updatedAt: now,
      };
      db.applications.set(applicationId, updated);
      recordSimAudit(officer, "application.verify", "application", applicationId);
      persistSimulationDb();
      return updated;
    }

    if (input.action === "return" || input.action === "reject") {
      const targetStatus = input.action === "return" ? "returned" : "rejected";
      // Allow moving from submitted->under_review or under_review->target
      const effectiveFrom =
        existing.status === "submitted" ? "under_review" : existing.status;
      if (!canTransitionApplication(effectiveFrom, targetStatus)) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot ${input.action} application in status "${existing.status}".`,
          409
        );
      }
      closeSimTicketsForApplication(applicationId, now);
      const updated: Application = {
        ...existing,
        status: targetStatus,
        reviewReason: input.reason,
        verification: mergedVerification,
        feeStatus: nextFeeStatus,
        updatedAt: now,
      };
      db.applications.set(applicationId, updated);
      recordSimAudit(
        officer,
        `application.${input.action}`,
        "application",
        applicationId,
        input.reason
      );
      persistSimulationDb();
      return updated;
    }

    if (input.action === "approve") {
      const effectiveFrom =
        existing.status === "submitted" ? "under_review" : existing.status;
      if (!canTransitionApplication(effectiveFrom, "approved")) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot approve application in status "${existing.status}".`,
          409
        );
      }
      if (
        !mergedVerification.identityVerified ||
        !mergedVerification.residencyVerified
      ) {
        throw new AppError(
          "STATE_CONFLICT",
          "Identity and residency must be verified by an officer before approval.",
          409
        );
      }
      if (
        existing.service === "clearance" &&
        !mergedVerification.recordsReviewed
      ) {
        throw new AppError(
          "STATE_CONFLICT",
          "Barangay Clearance requires officer records review before approval.",
          409
        );
      }
      if (nextFeeStatus !== "paid" && nextFeeStatus !== "exempt") {
        throw new AppError(
          "STATE_CONFLICT",
          "Fee status must be marked paid or exempt before approval.",
          409
        );
      }

      const updated: Application = {
        ...existing,
        status: "approved",
        verification: mergedVerification,
        feeStatus: nextFeeStatus,
        approvedAt: now,
        updatedAt: now,
      };
      db.applications.set(applicationId, updated);
      recordSimAudit(officer, "application.approve", "application", applicationId);
      persistSimulationDb();
      return updated;
    }

    // issue
    if (!canTransitionApplication(existing.status, "issued")) {
      throw new AppError(
        "STATE_CONFLICT",
        "Application must be approved before it can be issued.",
        409
      );
    }
    closeSimTicketsForApplication(applicationId, now);
    const updated: Application = {
      ...existing,
      status: "issued",
      issuedAt: now,
      updatedAt: now,
    };
    db.applications.set(applicationId, updated);
    recordSimAudit(officer, "application.issue", "application", applicationId);
    persistSimulationDb();
    return updated;
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }

  return firestore.runTransaction(async (tx) => {
    const appRef = firestore
      .collection(FIRESTORE_COLLECTIONS.applications)
      .doc(applicationId);
    const appSnap = await tx.get(appRef);
    if (!appSnap.exists) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    const existing = appSnap.data() as Application;

    const mergedVerification = {
      identityVerified:
        input.identityVerified ?? existing.verification?.identityVerified ?? false,
      residencyVerified:
        input.residencyVerified ?? existing.verification?.residencyVerified ?? false,
      recordsReviewed:
        input.recordsReviewed ?? existing.verification?.recordsReviewed ?? false,
      verifiedBy: officer.uid,
      verifiedAt: now,
    };
    const nextFeeStatus = input.feeStatus ?? existing.feeStatus;

    const ticketSnap = await tx.get(
      firestore
        .collection(FIRESTORE_COLLECTIONS.queueTickets)
        .where("applicationId", "==", applicationId)
    );

    const closeActiveFirestoreTickets = async () => {
      for (const doc of ticketSnap.docs) {
        const ticket = doc.data() as TicketRecord;
        if (isTicketActive(ticket.state)) {
          if (ticket.counterId) {
            const cRef = firestore
              .collection(FIRESTORE_COLLECTIONS.counters)
              .doc(ticket.counterId);
            const cSnap = await tx.get(cRef);
            if (cSnap.exists) {
              const counter = cSnap.data() as Counter;
              if (counter.activeTicketId === ticket.id) {
                tx.set(cRef, { ...counter, activeTicketId: null });
              }
            }
          }
          tx.delete(
            firestore
              .collection(FIRESTORE_COLLECTIONS.activeTickets)
              .doc(ticket.ownerUid)
          );
          tx.delete(
            firestore
              .collection(FIRESTORE_COLLECTIONS.publicQueue)
              .doc(ticket.id)
          );
          tx.set(doc.ref, {
            ...ticket,
            state: "completed",
            counterId: null,
            completedAt: now,
          });
        }
      }
    };

    let updated: Application;
    if (input.action === "verify") {
      if (
        existing.status !== "submitted" &&
        existing.status !== "under_review"
      ) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot verify application in status "${existing.status}".`,
          409
        );
      }
      updated = {
        ...existing,
        status: "under_review",
        verification: mergedVerification,
        feeStatus: nextFeeStatus,
        updatedAt: now,
      };
    } else if (input.action === "return" || input.action === "reject") {
      const targetStatus = input.action === "return" ? "returned" : "rejected";
      const effectiveFrom =
        existing.status === "submitted" ? "under_review" : existing.status;
      if (!canTransitionApplication(effectiveFrom, targetStatus)) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot ${input.action} application in status "${existing.status}".`,
          409
        );
      }
      await closeActiveFirestoreTickets();
      updated = {
        ...existing,
        status: targetStatus,
        reviewReason: input.reason,
        verification: mergedVerification,
        feeStatus: nextFeeStatus,
        updatedAt: now,
      };
    } else if (input.action === "approve") {
      const effectiveFrom =
        existing.status === "submitted" ? "under_review" : existing.status;
      if (!canTransitionApplication(effectiveFrom, "approved")) {
        throw new AppError(
          "STATE_CONFLICT",
          `Cannot approve application in status "${existing.status}".`,
          409
        );
      }
      if (
        !mergedVerification.identityVerified ||
        !mergedVerification.residencyVerified
      ) {
        throw new AppError(
          "STATE_CONFLICT",
          "Identity and residency must be verified by an officer before approval.",
          409
        );
      }
      if (
        existing.service === "clearance" &&
        !mergedVerification.recordsReviewed
      ) {
        throw new AppError(
          "STATE_CONFLICT",
          "Barangay Clearance requires officer records review before approval.",
          409
        );
      }
      if (nextFeeStatus !== "paid" && nextFeeStatus !== "exempt") {
        throw new AppError(
          "STATE_CONFLICT",
          "Fee status must be marked paid or exempt before approval.",
          409
        );
      }
      updated = {
        ...existing,
        status: "approved",
        verification: mergedVerification,
        feeStatus: nextFeeStatus,
        approvedAt: now,
        updatedAt: now,
      };
    } else {
      if (!canTransitionApplication(existing.status, "issued")) {
        throw new AppError(
          "STATE_CONFLICT",
          "Application must be approved before it can be issued.",
          409
        );
      }
      await closeActiveFirestoreTickets();
      updated = {
        ...existing,
        status: "issued",
        issuedAt: now,
        updatedAt: now,
      };
    }

    tx.set(appRef, updated);
    const auditId = crypto.randomUUID();
    tx.set(
      firestore.collection(FIRESTORE_COLLECTIONS.auditLogs).doc(auditId),
      {
        id: auditId,
        actorUid: officer.uid,
        actorRole: officer.role,
        action: `application.${input.action}`,
        entityType: "application",
        entityId: applicationId,
        timestamp: now,
        ...(input.reason ? { reasonCode: input.reason } : {}),
      }
    );
    return updated;
  });
}

export async function getIssuedApplicationForPdf(
  actor: AuthenticatedActor,
  applicationId: string
): Promise<Application> {
  const { application } = await getApplicationWithTicket(actor, applicationId);
  if (application.status !== "issued") {
    throw new AppError(
      "STATE_CONFLICT",
      "Document PDF is only available after the application is issued.",
      409
    );
  }
  return application;
}

export async function listCounters(): Promise<Counter[]> {
  if (isSimulationMode()) {
    return Array.from(getSimulationDb().counters.values()).sort((a, b) =>
      a.id.localeCompare(b.id)
    );
  }
  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }
  await ensureFirestoreCountersSeeded();
  const snap = await firestore.collection(FIRESTORE_COLLECTIONS.counters).get();
  return snap.docs
    .map((d) => d.data() as Counter)
    .sort((a, b) => a.id.localeCompare(b.id));
}

export async function updateCounter(
  officer: AuthenticatedActor,
  counterId: string,
  patch: UpdateCounterRequest
): Promise<Counter> {
  const now = new Date().toISOString();

  if (isSimulationMode()) {
    const db = getSimulationDb();
    const existing = db.counters.get(counterId);
    if (!existing) {
      throw new AppError("NOT_FOUND", "Counter not found.", 404);
    }
    if (patch.enabled === false && existing.activeTicketId !== null) {
      throw new AppError(
        "STATE_CONFLICT",
        "Cannot disable a counter that is currently serving or calling a ticket.",
        409
      );
    }
    const updated: Counter = {
      ...existing,
      label: patch.label ?? existing.label,
      enabled: patch.enabled ?? existing.enabled,
      supportedLanes: patch.supportedLanes ?? existing.supportedLanes,
    };
    db.counters.set(counterId, updated);
    recordSimAudit(officer, "counter.update", "counter", counterId);
    persistSimulationDb();
    return updated;
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }
  await ensureFirestoreCountersSeeded();

  return firestore.runTransaction(async (tx) => {
    const ref = firestore
      .collection(FIRESTORE_COLLECTIONS.counters)
      .doc(counterId);
    const snap = await tx.get(ref);
    if (!snap.exists) {
      throw new AppError("NOT_FOUND", "Counter not found.", 404);
    }
    const existing = snap.data() as Counter;
    if (patch.enabled === false && existing.activeTicketId !== null) {
      throw new AppError(
        "STATE_CONFLICT",
        "Cannot disable a counter that is currently serving or calling a ticket.",
        409
      );
    }
    const updated: Counter = {
      ...existing,
      label: patch.label ?? existing.label,
      enabled: patch.enabled ?? existing.enabled,
      supportedLanes: patch.supportedLanes ?? existing.supportedLanes,
    };
    tx.set(ref, updated);
    const auditId = crypto.randomUUID();
    tx.set(
      firestore.collection(FIRESTORE_COLLECTIONS.auditLogs).doc(auditId),
      {
        id: auditId,
        actorUid: officer.uid,
        actorRole: officer.role,
        action: "counter.update",
        entityType: "counter",
        entityId: counterId,
        timestamp: now,
      }
    );
    return updated;
  });
}

export async function getPublicQueue(): Promise<{
  tickets: PublicQueueItem[];
  generatedAt: string;
}> {
  const stateRank: Record<string, number> = {
    serving: 0,
    called: 1,
    waiting: 2,
    skipped: 3,
  };

  if (isSimulationMode()) {
    const db = getSimulationDb();
    const items: PublicQueueItem[] = sortTicketsForQueue(
      Array.from(db.tickets.values()).filter(
        (t) =>
          t.state === "serving" ||
          t.state === "called" ||
          t.state === "waiting"
      )
    )
      .sort((a, b) => (stateRank[a.state] ?? 9) - (stateRank[b.state] ?? 9))
      .map((t) => ({
        number: t.number,
        counterLabel: t.counterId
          ? (db.counters.get(t.counterId)?.label ?? null)
          : null,
          state: t.state,
      }));

    return { tickets: items, generatedAt: new Date().toISOString() };
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }
  const snap = await firestore
    .collection(FIRESTORE_COLLECTIONS.publicQueue)
    .get();
  const items = snap.docs
    .map((d) => d.data() as PublicQueueItem)
    .filter(
      (t) =>
        t.state === "serving" ||
        t.state === "called" ||
        t.state === "waiting"
    )
    .sort((a, b) => (stateRank[a.state] ?? 9) - (stateRank[b.state] ?? 9));

  return { tickets: items, generatedAt: new Date().toISOString() };
}

export async function submitFeedback(
  citizen: AuthenticatedActor,
  applicationId: string,
  rating: 1 | 2 | 3 | 4 | 5
): Promise<{ ok: true }> {
  const now = new Date().toISOString();

  if (isSimulationMode()) {
    const db = getSimulationDb();
    const app = db.applications.get(applicationId);
    if (!app || app.ownerUid !== citizen.uid) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    if (app.status !== "issued") {
      throw new AppError(
        "STATE_CONFLICT",
        "Feedback can only be submitted after the document is issued.",
        409
      );
    }
    if (db.feedbackByApplication.has(applicationId)) {
      throw new AppError(
        "STATE_CONFLICT",
        "Feedback has already been submitted for this application.",
        409
      );
    }
    const entry: FeedbackEntry = { applicationId, rating, createdAt: now };
    db.feedbackByApplication.set(applicationId, entry);
    recordSimAudit(citizen, "feedback.submit", "feedback", applicationId);
    persistSimulationDb();
    return { ok: true };
  }

  const firestore = getAdminFirestore();
  if (!firestore) {
    throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
  }
  await firestore.runTransaction(async (tx) => {
    const appSnap = await tx.get(
      firestore
        .collection(FIRESTORE_COLLECTIONS.applications)
        .doc(applicationId)
    );
    if (!appSnap.exists) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    const app = appSnap.data() as Application;
    if (app.ownerUid !== citizen.uid) {
      throw new AppError("NOT_FOUND", "Application not found.", 404);
    }
    if (app.status !== "issued") {
      throw new AppError(
        "STATE_CONFLICT",
        "Feedback can only be submitted after the document is issued.",
        409
      );
    }
    const fbRef = firestore
      .collection(FIRESTORE_COLLECTIONS.feedback)
      .doc(applicationId);
    const fbSnap = await tx.get(fbRef);
    if (fbSnap.exists) {
      throw new AppError(
        "STATE_CONFLICT",
        "Feedback has already been submitted for this application.",
        409
      );
    }
    tx.set(fbRef, { applicationId, rating, createdAt: now });
  });
  return { ok: true };
}

export async function getOperationalMetrics(): Promise<OperationalMetrics> {
  let applications: Application[] = [];
  let tickets: TicketRecord[] = [];
  let feedbacks: FeedbackEntry[] = [];

  if (isSimulationMode()) {
    const db = getSimulationDb();
    applications = Array.from(db.applications.values());
    tickets = Array.from(db.tickets.values());
    feedbacks = Array.from(db.feedbackByApplication.values());
  } else {
    const firestore = getAdminFirestore();
    if (!firestore) {
      throw new AppError("DEPENDENCY_UNAVAILABLE", "Database unavailable.", 503);
    }
    const [appSnap, tickSnap, fbSnap] = await Promise.all([
      firestore.collection(FIRESTORE_COLLECTIONS.applications).get(),
      firestore.collection(FIRESTORE_COLLECTIONS.queueTickets).get(),
      firestore.collection(FIRESTORE_COLLECTIONS.feedback).get(),
    ]);
    applications = appSnap.docs.map((d) => d.data() as Application);
    tickets = tickSnap.docs.map((d) => d.data() as TicketRecord);
    feedbacks = fbSnap.docs.map((d) => d.data() as FeedbackEntry);
  }

  const byStatus: Record<string, number> = {};
  for (const app of applications) {
    byStatus[app.status] = (byStatus[app.status] ?? 0) + 1;
  }

  let waitingCount = 0;
  let calledCount = 0;
  let servingCount = 0;
  let completedCount = 0;
  const waitSamples: number[] = [];

  for (const ticket of tickets) {
    if (ticket.state === "waiting") waitingCount += 1;
    if (ticket.state === "called") calledCount += 1;
    if (ticket.state === "serving") servingCount += 1;
    if (ticket.state === "completed") completedCount += 1;

    const endIso = ticket.servingAt ?? ticket.calledAt;
    if (endIso) {
      const diffMs =
        new Date(endIso).getTime() - new Date(ticket.queuedAt).getTime();
      if (Number.isFinite(diffMs) && diffMs >= 0) {
        waitSamples.push(diffMs / 1000);
      }
    }
  }

  const averageWaitSeconds =
    waitSamples.length > 0
      ? Math.round(
          waitSamples.reduce((acc, v) => acc + v, 0) / waitSamples.length
        )
      : null;

  const averageRating =
    feedbacks.length > 0
      ? Number(
          (
            feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length
          ).toFixed(1)
        )
      : null;

  return {
    applicationsTotal: applications.length,
    byStatus,
    activeTicketsTotal: waitingCount + calledCount + servingCount,
    waitingCount,
    calledCount,
    servingCount,
    completedCount,
    averageWaitSeconds,
    averageRating,
    feedbackCount: feedbacks.length,
  };
}
