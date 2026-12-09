"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { UserPlus } from "lucide-react";
import { useAuthSession } from "@/components/shared/auth-session";
import { CivicShell } from "@/components/shared/civic-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { useI18n } from "@/lib/i18n/context";

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { simulationMode, availablePersonas, signInSimulation } =
    useAuthSession();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!acknowledged) {
      setError("Please acknowledge the demo notice first.");
      return;
    }
    const auth = getFirebaseClientAuth();
    if (!auth) {
      setError(
        "Firebase Auth is not configured. Use a sample account below."
      );
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim() });
      }
      router.push("/apply");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <CivicShell>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F3B7A] sm:text-3xl">
            {t.routes.registerTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {t.routes.registerSubtitle}
          </p>
        </div>

        {simulationMode ? (
          <Card className="border-amber-300 bg-amber-50/40">
            <CardHeader>
              <CardTitle>Local Simulation Mode Active</CardTitle>
              <CardDescription>
                Firebase Auth is not configured, so new accounts are not written
                to an external identity provider. Use a sample account
                to test citizen workflows immediately:
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {availablePersonas
                .filter((p) => p.role === "citizen")
                .map((persona) => (
                  <Button
                    key={persona.uid}
                    type="button"
                    onClick={() => {
                      signInSimulation(persona.uid);
                      router.push("/apply");
                    }}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Continue as {persona.displayName}</span>
                  </Button>
                ))}
              <Button asChild variant="outline">
                <Link href="/login">Back to Sign In</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Citizen Account Registration</CardTitle>
              <CardDescription>
                Standard citizen role only. Officer accounts cannot be
                self-assigned.
              </CardDescription>
            </CardHeader>
            <form onSubmit={(e) => void handleRegister(e)}>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-name">Name</Label>
                  <Input
                    id="reg-name"
                    required
                    minLength={2}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Alex Demo"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">Email</Label>
                  <Input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex.demo@halimbawa.example"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-password">Password</Label>
                  <Input
                    id="reg-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <Alert variant="info">
                  <AlertTitle>Privacy &amp; Mock Processing Notice</AlertTitle>
                  <AlertDescription>
                    Only service-specific demo fields are stored. Do not enter
                    real personal data, actual IDs, or real children&apos;s
                    records. Acknowledgment confirms notice of mock processing
                    only.
                  </AlertDescription>
                </Alert>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={acknowledged}
                    onChange={(e) => setAcknowledged(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#0F3B7A]"
                  />
                  <span>
                    I understand this is a fictional demo portal and will enter
                    synthetic data only.
                  </span>
                </label>

                {error ? (
                  <Alert variant="danger" role="alert">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                ) : null}
              </CardContent>
              <CardFooter className="flex flex-wrap justify-between gap-3">
                <Button type="submit" disabled={busy}>
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{busy ? "Creating..." : "Create Citizen Account"}</span>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/login">Already have an account?</Link>
                </Button>
              </CardFooter>
            </form>
          </Card>
        )}
      </div>
    </CivicShell>
  );
}
