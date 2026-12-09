"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onIdTokenChanged, signOut as firebaseSignOut } from "firebase/auth";
import { SIMULATION_PERSONAS, type DemoPersona } from "@/data/synthetic-seed";
import {
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
import type { UserRole } from "@/types";

export interface SessionUser {
  uid: string;
  email: string | null;
  displayName: string;
  role: UserRole;
  token: string;
  isSimulated: boolean;
}

interface AuthSessionContextValue {
  user: SessionUser | null;
  loading: boolean;
  simulationMode: boolean;
  geminiConfigured: boolean;
  signInSimulation: (personaUid: string) => void;
  signOut: () => Promise<void>;
  availablePersonas: readonly DemoPersona[];
}

const SIM_STORAGE_KEY = "bds_sim_persona_uid";

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [simulationMode, setSimulationMode] = useState<boolean>(
    !isFirebaseClientConfigured()
  );
  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const res = await fetch("/api/health", { cache: "no-store" });
        if (res.ok && active) {
          const data = (await res.json()) as {
            mode: "simulation" | "firebase";
            geminiConfigured: boolean;
          };
          setSimulationMode(data.mode === "simulation");
          setGeminiConfigured(Boolean(data.geminiConfigured));
        }
      } catch {
        // Default to client detection if health request fails
      }

      const auth = getFirebaseClientAuth();
      if (!auth) {
        if (typeof window !== "undefined") {
          const storedUid = window.sessionStorage.getItem(SIM_STORAGE_KEY);
          const persona = SIMULATION_PERSONAS.find((p) => p.uid === storedUid);
          if (persona && active) {
            setUser({
              uid: persona.uid,
              email: persona.email,
              displayName: persona.displayName,
              role: persona.role,
              token: `sim:${persona.uid}`,
              isSimulated: true,
            });
          }
        }
        if (active) {
          setLoading(false);
        }
        return;
      }

      const unsubscribe = onIdTokenChanged(auth, async (fbUser) => {
        if (!active) return;
        if (!fbUser) {
          setUser(null);
          setLoading(false);
          return;
        }
        const tokenResult = await fbUser.getIdTokenResult();
        const role: UserRole =
          tokenResult.claims.officer === true ||
          tokenResult.claims.role === "officer"
            ? "officer"
            : "citizen";

        if (active) {
          setUser({
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName ?? fbUser.email ?? "Citizen",
            role,
            token: tokenResult.token,
            isSimulated: false,
          });
          setLoading(false);
        }
      });

      return unsubscribe;
    }

    let cleanup: (() => void) | undefined;
    init().then((fn) => {
      cleanup = fn;
    });

    return () => {
      active = false;
      cleanup?.();
    };
  }, []);

  const signInSimulation = (personaUid: string) => {
    if (!simulationMode) return;
    const persona = SIMULATION_PERSONAS.find((p) => p.uid === personaUid);
    if (!persona) return;
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(SIM_STORAGE_KEY, persona.uid);
    }
    setUser({
      uid: persona.uid,
      email: persona.email,
      displayName: persona.displayName,
      role: persona.role,
      token: `sim:${persona.uid}`,
      isSimulated: true,
    });
  };

  const signOut = async () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(SIM_STORAGE_KEY);
    }
    const auth = getFirebaseClientAuth();
    if (auth) {
      await firebaseSignOut(auth);
    }
    setUser(null);
  };

  return (
    <AuthSessionContext.Provider
      value={{
        user,
        loading,
        simulationMode,
        geminiConfigured,
        signInSimulation,
        signOut,
        availablePersonas: SIMULATION_PERSONAS,
      }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession(): AuthSessionContextValue {
  const ctx = useContext(AuthSessionContext);
  if (!ctx) {
    throw new Error("useAuthSession must be used within AuthSessionProvider");
  }
  return ctx;
}
