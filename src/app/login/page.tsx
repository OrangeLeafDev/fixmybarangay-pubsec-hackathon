"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { ArrowRight, LogIn, ShieldCheck, UserCheck } from "lucide-react";
import { useAuthSession } from "@/components/shared/auth-session";
import { CivicShell } from "@/components/shared/civic-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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

export default function LoginPage() {
  const router = useRouter();
  const { t } = useI18n();
  const { user, simulationMode, availablePersonas, signInSimulation, signOut } =
    useAuthSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFirebaseLogin(e: React.FormEvent) {
    e.preventDefault();
    const auth = getFirebaseClientAuth();
    if (!auth) {
      setError("Firebase Client Auth is not configured; use simulation mode below.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push("/track");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid email or password."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <CivicShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F3B7A] sm:text-3xl">
            {t.routes.loginTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.routes.loginSubtitle}</p>
        </div>

        {user ? (
          <Alert variant="success">
            <AlertTitle>Signed in as {user.displayName}</AlertTitle>
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span>
                Role: <strong className="uppercase">{user.role}</strong>{" "}
                {user.isSimulated ? "(Local Simulation)" : "(Firebase Auth)"}
              </span>
              <span className="flex flex-wrap gap-2">
                {user.role === "officer" ? (
                  <Button asChild size="sm">
                    <Link href="/admin">
                      <span>Open Officer Desk</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="sm">
                      <Link href="/apply">Start Application</Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href="/track">Open My Tracker</Link>
                    </Button>
                  </>
                )}
              </span>
            </AlertDescription>
          </Alert>
        ) : null}

        {simulationMode ? (
          <Card className="border-amber-300 bg-amber-50/40">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Badge variant="warning">Local Simulation Mode</Badge>
              </div>
              <CardTitle>Choose a demo account</CardTitle>
              <CardDescription>
                Firebase Auth credentials are not configured. Pick a sample
                citizen or officer persona to test the complete workflow locally.
                Server authorization strictly checks the persona&apos;s role.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                {availablePersonas.map((persona) => {
                  const active = user?.uid === persona.uid;
                  return (
                    <div
                      key={persona.uid}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                    >
                      <div className="space-y-1.5">
                        <Badge
                          variant={
                            persona.role === "officer" ? "navy" : "blue"
                          }
                        >
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          <span>{persona.role.toUpperCase()}</span>
                        </Badge>
                        <p className="text-sm font-bold text-[#0F3B7A]">
                          {persona.displayName}
                        </p>
                        <p className="text-xs text-slate-500">{persona.email}</p>
                        <p className="text-xs text-slate-600">
                          {persona.description}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant={active ? "outline" : "default"}
                        className="mt-4 w-full"
                        onClick={() => {
                          signInSimulation(persona.uid);
                          router.push(
                            persona.role === "officer" ? "/admin" : "/apply"
                          );
                        }}
                      >
                        <UserCheck className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {active
                            ? "Active (Continue)"
                            : `Sign in as ${persona.role}`}
                        </span>
                      </Button>
                    </div>
                  );
                })}
              </div>
              {user ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void signOut()}
                >
                  Sign Out Current Session
                </Button>
              ) : null}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Email &amp; Password Sign In</CardTitle>
              <CardDescription>
                Authenticate with your Firebase citizen or officer account.
              </CardDescription>
            </CardHeader>
            <form onSubmit={(e) => void handleFirebaseLogin(e)}>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex.demo@halimbawa.example"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {error ? (
                  <Alert variant="danger" role="alert">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                ) : null}
              </CardContent>
              <CardFooter className="flex flex-wrap justify-between gap-3">
                <Button type="submit" disabled={busy}>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{busy ? "Signing in..." : "Sign In"}</span>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/register">Create Citizen Account</Link>
                </Button>
              </CardFooter>
            </form>
          </Card>
        )}
      </div>
    </CivicShell>
  );
}
