export interface RuntimeCapabilities {
  firebaseAdminConfigured: boolean;
  firebaseClientConfigured: boolean;
  geminiConfigured: boolean;
  simulationMode: boolean;
  geminiModel: string;
}

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      (process.env.GOOGLE_APPLICATION_CREDENTIALS ||
        process.env.FIRESTORE_EMULATOR_HOST ||
        process.env.FIREBASE_AUTH_EMULATOR_HOST)
  );
}

export function isFirebaseClientConfiguredServer(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  );
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function isSimulationMode(): boolean {
  if (process.env.APP_DATA_MODE === "firebase") {
    return false;
  }
  return !isFirebaseAdminConfigured();
}

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
}

export function getRuntimeCapabilities(): RuntimeCapabilities {
  return {
    firebaseAdminConfigured: isFirebaseAdminConfigured(),
    firebaseClientConfigured: isFirebaseClientConfiguredServer(),
    geminiConfigured: isGeminiConfigured(),
    simulationMode: isSimulationMode(),
    geminiModel: getGeminiModel(),
  };
}
