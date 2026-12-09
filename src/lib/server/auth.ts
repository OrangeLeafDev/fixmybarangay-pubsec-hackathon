import type { NextRequest } from "next/server";
import { SIMULATION_PERSONAS } from "@/data/synthetic-seed";
import { AppError } from "@/lib/errors";
import type { UserRole } from "@/types";
import { isSimulationMode } from "./env";
import { getAdminAuth } from "./firebase-admin";

export interface AuthenticatedActor {
  uid: string;
  role: UserRole;
  displayName?: string;
  isSimulated: boolean;
}

const SIMULATION_TOKEN_PREFIX = "sim:";

function extractBearerToken(request: NextRequest | Request): string {
  const header = request.headers.get("authorization");
  if (!header) {
    throw new AppError("UNAUTHENTICATED", "Missing Authorization header.", 401);
  }
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token?.trim()) {
    throw new AppError(
      "UNAUTHENTICATED",
      "Authorization header must use Bearer token format.",
      401
    );
  }
  return token.trim();
}

/**
 * Verifies the caller's identity on the server.
 * - When Firebase Admin is configured: verifies Firebase ID token and reads
 *   server-managed `officer` custom claim (never trusts client headers/body).
 * - When Firebase Admin is not configured and simulation mode is active:
 *   validates `sim:<uid>` against the server-side SIMULATION_PERSONAS list.
 */
export async function requireAuth(
  request: NextRequest | Request
): Promise<AuthenticatedActor> {
  const token = extractBearerToken(request);

  if (isSimulationMode()) {
    if (!token.startsWith(SIMULATION_TOKEN_PREFIX)) {
      throw new AppError(
        "UNAUTHENTICATED",
        "Invalid simulation session token.",
        401
      );
    }
    const uid = token.slice(SIMULATION_TOKEN_PREFIX.length);
    const persona = SIMULATION_PERSONAS.find((p) => p.uid === uid);
    if (!persona) {
      throw new AppError(
        "UNAUTHENTICATED",
        "Unknown simulation persona.",
        401
      );
    }
    return {
      uid: persona.uid,
      role: persona.role,
      displayName: persona.displayName,
      isSimulated: true,
    };
  }

  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    throw new AppError(
      "DEPENDENCY_UNAVAILABLE",
      "Authentication service is not configured.",
      503
    );
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token, true);
    const isOfficer =
      decoded.officer === true || decoded.role === "officer";

    return {
      uid: decoded.uid,
      role: isOfficer ? "officer" : "citizen",
      displayName: typeof decoded.name === "string" ? decoded.name : undefined,
      isSimulated: false,
    };
  } catch {
    throw new AppError(
      "UNAUTHENTICATED",
      "Invalid or expired authentication token.",
      401
    );
  }
}

export async function requireOfficer(
  request: NextRequest | Request
): Promise<AuthenticatedActor> {
  const actor = await requireAuth(request);
  if (actor.role !== "officer") {
    throw new AppError(
      "FORBIDDEN",
      "Authorized barangay officer role is required.",
      403
    );
  }
  return actor;
}

export function assertApplicationAccess(
  actor: AuthenticatedActor,
  ownerUid: string
): void {
  if (actor.role === "officer") {
    return;
  }
  if (actor.uid !== ownerUid) {
    throw new AppError(
      "NOT_FOUND",
      "Application not found or access denied.",
      404
    );
  }
}
