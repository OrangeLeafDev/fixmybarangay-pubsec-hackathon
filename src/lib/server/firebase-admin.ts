import {
  applicationDefault,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { isFirebaseAdminConfigured } from "./env";

let cachedAdminApp: App | null = null;

/**
 * Server-only Firebase Admin SDK initializer.
 * Returns null when Firebase Admin credentials/emulator are not configured so
 * callers can fall back to the clearly labeled Local Simulation adapter.
 */
export function getFirebaseAdminApp(): App | null {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }
  if (cachedAdminApp) {
    return cachedAdminApp;
  }
  const existing = getApps()[0];
  if (existing) {
    cachedAdminApp = existing;
    return cachedAdminApp;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const usesEmulator = Boolean(
    process.env.FIRESTORE_EMULATOR_HOST ||
      process.env.FIREBASE_AUTH_EMULATOR_HOST
  );

  cachedAdminApp = initializeApp(
    usesEmulator
      ? { projectId }
      : {
          credential: applicationDefault(),
          projectId,
        }
  );

  return cachedAdminApp;
}

export function getAdminAuth(): Auth | null {
  const app = getFirebaseAdminApp();
  return app ? getAuth(app) : null;
}

export function getAdminFirestore(): Firestore | null {
  const app = getFirebaseAdminApp();
  return app ? getFirestore(app) : null;
}
