import { NextResponse } from "next/server";
import { getRuntimeCapabilities } from "@/lib/server/env";

export async function GET() {
  const capabilities = getRuntimeCapabilities();
  return NextResponse.json(
    {
      ok: true,
      mode: capabilities.simulationMode ? "simulation" : "firebase",
      firebaseConfigured: capabilities.firebaseAdminConfigured,
      geminiConfigured: capabilities.geminiConfigured,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
