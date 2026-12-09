import type { ApplicationStatus, TicketState } from "./contracts";

/**
 * Application state machine (BUSINESS_RULES.md):
 * draft -> submitted -> under_review -> approved -> issued
 * under_review -> returned | rejected
 * returned -> draft (correction returns to draft, then fresh onsite submission)
 */
export const APPLICATION_TRANSITIONS: Record<
  ApplicationStatus,
  readonly ApplicationStatus[]
> = {
  draft: ["submitted"],
  submitted: ["under_review"],
  under_review: ["approved", "returned", "rejected"],
  returned: ["draft"],
  rejected: [],
  approved: ["issued"],
  issued: [],
};

/**
 * Queue ticket state machine (BUSINESS_RULES.md):
 * waiting -> called -> serving -> completed
 * called -> skipped -> waiting (requeued at tail of same class, retaining number)
 * waiting | called | serving -> cancelled (by officer with reason)
 */
export const TICKET_TRANSITIONS: Record<
  TicketState,
  readonly TicketState[]
> = {
  waiting: ["called", "cancelled"],
  called: ["serving", "skipped", "cancelled"],
  serving: ["completed", "cancelled"],
  skipped: ["waiting", "cancelled"],
  completed: [],
  cancelled: [],
};

export const ACTIVE_TICKET_STATES: readonly TicketState[] = [
  "waiting",
  "called",
  "serving",
  "skipped",
];

export const CLOSED_TICKET_STATES: readonly TicketState[] = [
  "completed",
  "cancelled",
];

export function canTransitionApplication(
  from: ApplicationStatus,
  to: ApplicationStatus
): boolean {
  return APPLICATION_TRANSITIONS[from].includes(to);
}

export function canTransitionTicket(
  from: TicketState,
  to: TicketState
): boolean {
  return TICKET_TRANSITIONS[from].includes(to);
}

export function isTicketActive(state: TicketState): boolean {
  return ACTIVE_TICKET_STATES.includes(state);
}
