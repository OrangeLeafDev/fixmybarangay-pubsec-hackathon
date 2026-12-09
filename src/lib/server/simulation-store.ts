import fs from "fs";
import path from "path";
import {
  DEFAULT_COUNTERS,
  SYNTHETIC_RESIDENTS,
  SYNTHETIC_SERVICES,
} from "@/data/synthetic-seed";
import type {
  Application,
  AuditLogEntry,
  Counter,
  FeedbackEntry,
  ServiceDefinition,
  SyntheticResident,
  TicketRecord,
  IdentityAssessmentRecord,
} from "@/types";

export interface SimulationDatabase {
  residents: SyntheticResident[];
  services: ServiceDefinition[];
  counters: Map<string, Counter>;
  applications: Map<string, Application>;
  tickets: Map<string, TicketRecord>;
  activeTicketsByOwner: Map<string, string>;
  dailySequenceByDate: Map<string, number>;
  auditLogs: AuditLogEntry[];
  feedbackByApplication: Map<string, FeedbackEntry>;
  idAssessments: Map<string, IdentityAssessmentRecord>;
}

interface SerializedSimulationDb {
  counters: [string, Counter][];
  applications: [string, Application][];
  tickets: [string, TicketRecord][];
  activeTicketsByOwner: [string, string][];
  dailySequenceByDate: [string, number][];
  auditLogs: AuditLogEntry[];
  feedbackByApplication: [string, FeedbackEntry][];
  idAssessments: [string, IdentityAssessmentRecord][];
}

const SIM_DB_DIR = path.join(process.cwd(), ".local-sim");
const SIM_DB_FILE = path.join(SIM_DB_DIR, "db.json");

const globalForSim = globalThis as unknown as {
  __barangaySimDb?: SimulationDatabase;
};

function createInitialSimulationDb(): SimulationDatabase {
  const counters = new Map<string, Counter>();
  for (const counter of DEFAULT_COUNTERS) {
    counters.set(counter.id, {
      ...counter,
      supportedLanes: [...counter.supportedLanes],
    });
  }

  return {
    residents: [...SYNTHETIC_RESIDENTS],
    services: [...SYNTHETIC_SERVICES],
    counters,
    applications: new Map(),
    tickets: new Map(),
    activeTicketsByOwner: new Map(),
    dailySequenceByDate: new Map(),
    auditLogs: [],
    feedbackByApplication: new Map(),
    idAssessments: new Map(),
  };
}

function loadFromDisk(): SimulationDatabase | null {
  try {
    if (!fs.existsSync(SIM_DB_FILE)) {
      return null;
    }
    const raw = fs.readFileSync(SIM_DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as SerializedSimulationDb;
    const base = createInitialSimulationDb();
    if (Array.isArray(parsed.counters) && parsed.counters.length > 0) {
      base.counters = new Map(parsed.counters);
    }
    if (Array.isArray(parsed.applications)) {
      base.applications = new Map(parsed.applications);
    }
    if (Array.isArray(parsed.tickets)) {
      base.tickets = new Map(parsed.tickets);
    }
    if (Array.isArray(parsed.activeTicketsByOwner)) {
      base.activeTicketsByOwner = new Map(parsed.activeTicketsByOwner);
    }
    if (Array.isArray(parsed.dailySequenceByDate)) {
      base.dailySequenceByDate = new Map(parsed.dailySequenceByDate);
    }
    if (Array.isArray(parsed.auditLogs)) {
      base.auditLogs = parsed.auditLogs;
    }
    if (Array.isArray(parsed.feedbackByApplication)) {
      base.feedbackByApplication = new Map(parsed.feedbackByApplication);
    }
    if (Array.isArray(parsed.idAssessments)) base.idAssessments = new Map(parsed.idAssessments);
    return base;
  } catch {
    return null;
  }
}

/**
 * Persists simulation state to git-ignored `.local-sim/db.json` so drafts,
 * tickets, and counters survive Next.js dev HMR reloads reliably.
 */
export function persistSimulationDb(): void {
  const db = getSimulationDb();
  try {
    fs.mkdirSync(SIM_DB_DIR, { recursive: true });
    const snapshot: SerializedSimulationDb = {
      counters: Array.from(db.counters.entries()),
      applications: Array.from(db.applications.entries()),
      tickets: Array.from(db.tickets.entries()),
      activeTicketsByOwner: Array.from(db.activeTicketsByOwner.entries()),
      dailySequenceByDate: Array.from(db.dailySequenceByDate.entries()),
      auditLogs: db.auditLogs,
      feedbackByApplication: Array.from(db.feedbackByApplication.entries()),
      idAssessments: Array.from(db.idAssessments.entries()),
    };
    fs.writeFileSync(SIM_DB_FILE, JSON.stringify(snapshot, null, 2), "utf8");
  } catch {
    // Non-fatal in read-only environments; memory store remains active
  }
}

export function getSimulationDb(): SimulationDatabase {
  if (!globalForSim.__barangaySimDb) {
    globalForSim.__barangaySimDb = loadFromDisk() ?? createInitialSimulationDb();
  }
  return globalForSim.__barangaySimDb;
}
