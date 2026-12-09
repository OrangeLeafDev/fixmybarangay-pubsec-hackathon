"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Ban,
  BellRing,
  CheckCircle2,
  Play,
  Power,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SkipForward,
  Ticket as TicketIcon,
  UserCheck,
} from "lucide-react";
import { useAuthSession } from "@/components/shared/auth-session";
import { CivicShell } from "@/components/shared/civic-shell";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/state-feedback";
import {
  ApplicationStatusBadge,
  LaneBadge,
  TicketStateBadge,
} from "@/components/shared/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api-client";
import { APP_CONFIG } from "@/lib/config";
import { useI18n } from "@/lib/i18n/context";
import type { OperationalMetrics } from "@/lib/server/repositories/barangay-repo";
import { formatManilaTime } from "@/lib/utils";
import type {
  Application,
  ApplicationsListResponse,
  CheckInResponse,
  Counter,
  QueueActionResponse,
  QueueListResponse,
  Ticket,
  UpdateCounterResponse,
} from "@/types";

export default function AdminPage() {
  const { t } = useI18n();
  const { user, loading: authLoading, simulationMode, signInSimulation } =
    useAuthSession();

  const [applications, setApplications] = useState<Application[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [counters, setCounters] = useState<Counter[]>([]);
  const [metrics, setMetrics] = useState<OperationalMetrics | null>(null);
  const [priorityChecks, setPriorityChecks] = useState<Record<string, boolean>>(
    {}
  );
  const [cancelReasons, setCancelReasons] = useState<Record<string, string>>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isOfficer = user?.role === "officer";

  const loadDashboard = useCallback(async () => {
    if (!user || user.role !== "officer") {
      setLoading(false);
      return;
    }
    try {
      const [appsRes, queueRes, metricsRes] = await Promise.all([
        apiFetch<ApplicationsListResponse>("/api/applications", {
          token: user.token,
        }),
        apiFetch<QueueListResponse>("/api/queue", { token: user.token }),
        apiFetch<OperationalMetrics>("/api/metrics", { token: user.token }),
      ]);
      setApplications(appsRes.applications);
      setTickets(queueRes.tickets);
      setCounters(queueRes.counters);
      setMetrics(metricsRes);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load officer dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadDashboard();
    if (!isOfficer) return;
    const timer = setInterval(() => {
      void loadDashboard();
    }, APP_CONFIG.pollingIntervalMs);
    return () => clearInterval(timer);
  }, [loadDashboard, isOfficer]);

  async function handleCheckIn(app: Application) {
    if (!user) return;
    setBusyKey(`checkin-${app.id}`);
    setError(null);
    setFeedback(null);
    try {
      const priorityVerified =
        priorityChecks[app.id] ?? app.priorityRequested;
      const res = await apiFetch<CheckInResponse>(
        `/api/applications/${app.id}/check-in`,
        {
          method: "POST",
          token: user.token,
          body: JSON.stringify({ priorityVerified }),
        }
      );
      setFeedback(
        `Checked in ${res.application.name} — issued ticket ${res.ticket.number} (${res.ticket.lane} lane).`
      );
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Check-in failed.");
    } finally {
      setBusyKey(null);
    }
  }

  async function handleQueueAction(
    action: "call_next" | "serve" | "skip" | "requeue" | "cancel",
    opts: { counterId?: string; ticketId?: string; reason?: string }
  ) {
    if (!user) return;
    setBusyKey(`${action}-${opts.counterId ?? opts.ticketId}`);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiFetch<QueueActionResponse>("/api/queue/actions", {
        method: "POST",
        token: user.token,
        body: JSON.stringify({ action, ...opts }),
      });
      setFeedback(
        `Ticket ${res.ticket.number} updated to "${res.ticket.state}".`
      );
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Queue action failed.");
    } finally {
      setBusyKey(null);
    }
  }

  async function handleToggleCounter(counter: Counter) {
    if (!user) return;
    setBusyKey(`counter-${counter.id}`);
    setError(null);
    setFeedback(null);
    try {
      const res = await apiFetch<UpdateCounterResponse>(
        `/api/counters/${counter.id}`,
        {
          method: "PATCH",
          token: user.token,
          body: JSON.stringify({ enabled: !counter.enabled }),
        }
      );
      setFeedback(
        `${res.counter.label} ${res.counter.enabled ? "enabled" : "disabled"}.`
      );
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Counter update failed.");
    } finally {
      setBusyKey(null);
    }
  }

  const draftApps = applications.filter((a) => a.status === "draft");
  const onlineApps = applications.filter((a) => a.submissionChannel === "online" && ["submitted", "under_review"].includes(a.status));
  const waitingTickets = tickets.filter((tk) => tk.state === "waiting");
  const skippedTickets = tickets.filter((tk) => tk.state === "skipped");

  return (
    <CivicShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F3B7A] sm:text-3xl">
              {t.routes.adminTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t.routes.adminSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!isOfficer}
              onClick={() => void loadDashboard()}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Refresh</span>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link href="/display">Open Public Display</Link>
            </Button>
          </div>
        </div>

        {authLoading || loading ? (
          <LoadingState />
        ) : !isOfficer ? (
          <Card className="border-amber-300 bg-amber-50/50">
            <CardHeader>
              <CardTitle>Authorized Officer Role Required</CardTitle>
              <CardDescription>
                Citizen accounts cannot access officer queue or verification
                endpoints.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {simulationMode ? (
                <Button
                  type="button"
                  onClick={() => signInSimulation("sim-officer-1")}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Sign in as Officer Demo (Simulation)</span>
                </Button>
              ) : null}
              <Button asChild variant="outline">
                <Link href="/login">Go to Sign In</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {error ? (
              <ErrorState
                message={error}
                onRetry={() => void loadDashboard()}
              />
            ) : null}

            {feedback ? (
              <Alert variant="success">
                <AlertTitle>Action Recorded</AlertTitle>
                <AlertDescription>{feedback}</AlertDescription>
              </Alert>
            ) : null}

            {/* Live Counts & Measured Operational Metrics */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <Card>
                <CardContent className="pt-5">
                  <p className="text-xs font-semibold text-slate-500">
                    Waiting
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0F3B7A]">
                    {metrics?.waitingCount ?? 0}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5">
                  <p className="text-xs font-semibold text-slate-500">Called</p>
                  <p className="mt-1 text-2xl font-extrabold text-[#F97316]">
                    {metrics?.calledCount ?? 0}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5">
                  <p className="text-xs font-semibold text-slate-500">
                    Serving
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#2563EB]">
                    {metrics?.servingCount ?? 0}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5">
                  <p className="text-xs font-semibold text-slate-500">
                    Completed
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                    {metrics?.completedCount ?? 0}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5">
                  <p className="text-xs font-semibold text-slate-500">
                    Measured Avg Wait
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {metrics?.averageWaitSeconds !== null &&
                    metrics?.averageWaitSeconds !== undefined
                      ? `${metrics.averageWaitSeconds}s`
                      : "—"}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-5">
                  <p className="text-xs font-semibold text-slate-500">
                    Satisfaction ({metrics?.feedbackCount ?? 0})
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {metrics?.averageRating !== null &&
                    metrics?.averageRating !== undefined
                      ? `${metrics.averageRating}/5`
                      : "—"}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Counter Management & Queue Calling */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#0F3B7A]">
                Service Counters
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {counters.map((counter) => {
                  const activeTicket = counter.activeTicketId
                    ? tickets.find((tk) => tk.id === counter.activeTicketId)
                    : undefined;

                  return (
                    <Card key={counter.id}>
                      <CardHeader>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <CardTitle>{counter.label}</CardTitle>
                            <CardDescription>
                              Lanes: {counter.supportedLanes.join(", ")}
                            </CardDescription>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busyKey === `counter-${counter.id}`}
                            onClick={() => void handleToggleCounter(counter)}
                          >
                            <Power className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {counter.enabled ? "Disable" : "Enable"}
                            </span>
                          </Button>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        {activeTicket ? (
                          <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <Badge variant="navy">
                                  <TicketIcon
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span className="font-mono text-sm">
                                    {activeTicket.number}
                                  </span>
                                </Badge>
                                <LaneBadge lane={activeTicket.lane} />
                              </div>
                              <TicketStateBadge state={activeTicket.state} />
                            </div>

                            <div className="flex flex-wrap gap-2">
                              {activeTicket.state === "called" ? (
                                <>
                                  <Button
                                    type="button"
                                    size="sm"
                                    disabled={
                                      busyKey === `serve-${activeTicket.id}`
                                    }
                                    onClick={() =>
                                      void handleQueueAction("serve", {
                                        ticketId: activeTicket.id,
                                      })
                                    }
                                  >
                                    <Play
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    <span>Serve Ticket</span>
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={
                                      busyKey === `skip-${activeTicket.id}`
                                    }
                                    onClick={() =>
                                      void handleQueueAction("skip", {
                                        ticketId: activeTicket.id,
                                      })
                                    }
                                  >
                                    <SkipForward
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    <span>Skip</span>
                                  </Button>
                                </>
                              ) : null}

                              <Button asChild variant="secondary" size="sm">
                                <Link
                                  href={`/admin/applications/${activeTicket.applicationId}`}
                                >
                                  <span>Review &amp; Verify Application</span>
                                  <ArrowRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </Link>
                              </Button>
                            </div>

                            <div className="flex gap-2 pt-1">
                              <Input
                                placeholder="Cancel reason (if cancelling)"
                                value={cancelReasons[activeTicket.id] ?? ""}
                                onChange={(e) =>
                                  setCancelReasons((prev) => ({
                                    ...prev,
                                    [activeTicket.id]: e.target.value,
                                  }))
                                }
                                aria-label="Cancel ticket reason"
                              />
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                disabled={
                                  !(cancelReasons[activeTicket.id] ?? "").trim()
                                }
                                onClick={() =>
                                  void handleQueueAction("cancel", {
                                    ticketId: activeTicket.id,
                                    reason:
                                      cancelReasons[activeTicket.id]?.trim(),
                                  })
                                }
                              >
                                <Ban className="h-4 w-4" aria-hidden="true" />
                                <span>Cancel</span>
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 p-4">
                            <span className="text-sm text-slate-600">
                              {counter.enabled
                                ? "Counter idle and ready."
                                : "Counter disabled."}
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              disabled={
                                !counter.enabled ||
                                busyKey === `call_next-${counter.id}`
                              }
                              onClick={() =>
                                void handleQueueAction("call_next", {
                                  counterId: counter.id,
                                })
                              }
                            >
                              <BellRing
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                              <span>Call Next</span>
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3" aria-labelledby="online-inbox-heading">
              <h2 id="online-inbox-heading" className="text-lg font-bold text-[#0F3B7A]">Online review inbox ({onlineApps.length})</h2>
              <p className="text-sm text-slate-600">Remote submissions need human verification. No physical queue ticket is created.</p>
              {onlineApps.map((app) => <Card key={app.id}><CardContent className="flex flex-wrap items-center justify-between gap-3 pt-5"><div><p className="font-bold text-[#0F3B7A]">{app.name} · {app.service === "clearance" ? "Barangay Clearance" : "Residency"}</p><p className="text-xs text-slate-600">{app.deliveryMethod === "pickup" ? "Hall pickup" : "Sample download"} · {app.screening.requiresAssistance ? "Assistance / evidence review needed" : "ID pre-check complete"}</p></div><Button asChild size="sm"><Link href={`/admin/applications/${app.id}`}>Review online request</Link></Button></CardContent></Card>)}
              {onlineApps.length === 0 ? <p className="text-sm text-slate-500">No online requests awaiting review.</p> : null}
            </section>

            {/* Onsite Check-In (Drafts Awaiting Physical Arrival) */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#0F3B7A]">
                Onsite Arrival Check-In (Drafts Ready for Ticket)
              </h2>
              {draftApps.length === 0 ? (
                <EmptyState
                  title="No draft applications awaiting check-in"
                  description="When a citizen saves a draft on /apply or /kiosk, it appears here for officer arrival confirmation."
                />
              ) : (
                <div className="grid gap-3">
                  {draftApps.map((app) => (
                    <Card key={app.id}>
                      <CardContent className="flex flex-col gap-4 pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-[#0F3B7A]">
                              {app.name}
                            </span>
                            <Badge variant="default">
                              {app.service === "clearance"
                                ? "Barangay Clearance"
                                : "Certificate of Residency"}
                            </Badge>
                            {app.screening.requiresAssistance ? (
                              <Badge variant="orange">Assistance Needed</Badge>
                            ) : null}
                          </div>
                          <p className="text-xs text-slate-600">
                            {app.address} • Pathway: {app.applicantType} •
                            Registry match:{" "}
                            {app.screening.registryMatch ? "Yes" : "No"}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                            <input
                              type="checkbox"
                              checked={
                                priorityChecks[app.id] ?? app.priorityRequested
                              }
                              onChange={(e) =>
                                setPriorityChecks((prev) => ({
                                  ...prev,
                                  [app.id]: e.target.checked,
                                }))
                              }
                              className="h-4 w-4 accent-[#0F3B7A]"
                            />
                            <span>Priority Verified</span>
                          </label>
                          <Button
                            type="button"
                            size="sm"
                            disabled={busyKey === `checkin-${app.id}`}
                            onClick={() => void handleCheckIn(app)}
                          >
                            <UserCheck className="h-4 w-4" aria-hidden="true" />
                            <span>Confirm Onsite &amp; Issue Ticket</span>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            {/* Waiting & Skipped Queue */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Waiting Queue ({waitingTickets.length})
                  </CardTitle>
                  <CardDescription>
                    Priority-first, then FIFO within compatible lane.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {waitingTickets.length === 0 ? (
                    <p className="text-sm text-slate-500">No waiting tickets.</p>
                  ) : (
                    waitingTickets.map((tk) => (
                      <div
                        key={tk.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#0F3B7A]">
                            {tk.number}
                          </span>
                          <LaneBadge lane={tk.lane} />
                          {tk.priorityVerified ? (
                            <Badge variant="warning">Priority Verified</Badge>
                          ) : null}
                        </div>
                        <span className="text-xs text-slate-500">
                          {formatManilaTime(tk.queuedAt)}
                        </span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Skipped Tickets ({skippedTickets.length})
                  </CardTitle>
                  <CardDescription>
                    Requeue returns a skipped ticket to the tail of its lane,
                    keeping its original number.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {skippedTickets.length === 0 ? (
                    <p className="text-sm text-slate-500">No skipped tickets.</p>
                  ) : (
                    skippedTickets.map((tk) => (
                      <div
                        key={tk.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[#0F3B7A]">
                            {tk.number}
                          </span>
                          <LaneBadge lane={tk.lane} />
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busyKey === `requeue-${tk.id}`}
                          onClick={() =>
                            void handleQueueAction("requeue", {
                              ticketId: tk.id,
                            })
                          }
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Requeue</span>
                        </Button>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

            {/* All Applications List */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#0F3B7A]">
                All Applications ({applications.length})
              </h2>
              {applications.length === 0 ? (
                <p className="text-sm text-slate-500">No applications yet.</p>
              ) : (
                <div className="space-y-2">
                  {applications.map((app) => (
                    <Card key={app.id}>
                      <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-4">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900">
                              {app.name}
                            </span>
                            <ApplicationStatusBadge status={app.status} />
                            <Badge variant="default">{app.service}</Badge>
                          </div>
                          <p className="text-xs text-slate-600">
                            {app.purpose} • Fee: {app.feeStatus.toUpperCase()}
                          </p>
                        </div>
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/admin/applications/${app.id}`}>
                            <CheckCircle2
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                            <span>Open Review</span>
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </CivicShell>
  );
}
