"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Download,
  FileEdit,
  PlusCircle,
  RefreshCw,
  Star,
  Ticket as TicketIcon,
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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiFetch } from "@/lib/api-client";
import { APP_CONFIG } from "@/lib/config";
import { useI18n } from "@/lib/i18n/context";
import { formatManilaTime } from "@/lib/utils";
import type {
  Application,
  ApplicationDetailResponse,
  ApplicationsListResponse,
  FeedbackResponse,
  Ticket,
} from "@/types";

interface ApplicationWithTicket {
  application: Application;
  ticket: Ticket | null;
}

export default function TrackPage() {
  const { t } = useI18n();
  const { user, loading: authLoading } = useAuthSession();

  const [items, setItems] = useState<ApplicationWithTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [ratedIds, setRatedIds] = useState<Record<string, number>>({});
  const [ratingBusyId, setRatingBusyId] = useState<string | null>(null);

  const loadApplications = useCallback(async () => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return;
    }
    try {
      const listRes = await apiFetch<ApplicationsListResponse>(
        "/api/applications",
        { token: user.token }
      );
      const details = await Promise.all(
        listRes.applications.map((app) =>
          apiFetch<ApplicationDetailResponse>(`/api/applications/${app.id}`, {
            token: user.token,
          })
        )
      );
      setItems(details);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load applications."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadApplications();
    if (!user) return;
    const timer = setInterval(() => {
      void loadApplications();
    }, APP_CONFIG.pollingIntervalMs);
    return () => clearInterval(timer);
  }, [loadApplications, user]);

  async function handleDownloadPdf(app: Application) {
    if (!user) return;
    setDownloadingId(app.id);
    setError(null);
    try {
      const response = await fetch(`/api/applications/${app.id}/pdf`, {
        headers: { Authorization: `Bearer ${user.token}` },
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`PDF download failed (${response.status})`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${app.service}-${app.id.slice(0, 8)}-SAMPLE-NOT-VALID.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to download PDF.");
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleSubmitRating(
    applicationId: string,
    rating: 1 | 2 | 3 | 4 | 5
  ) {
    if (!user) return;
    setRatingBusyId(applicationId);
    try {
      await apiFetch<FeedbackResponse>(
        `/api/applications/${applicationId}/feedback`,
        {
          method: "POST",
          token: user.token,
          body: JSON.stringify({ rating }),
        }
      );
      setRatedIds((prev) => ({ ...prev, [applicationId]: rating }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save rating.");
    } finally {
      setRatingBusyId(null);
    }
  }

  return (
    <CivicShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F3B7A] sm:text-3xl">
              {t.routes.trackTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t.routes.trackSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void loadApplications()}
              disabled={!user}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Refresh</span>
            </Button>
            <Button asChild size="sm">
              <Link href="/apply">
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>New Application</span>
              </Link>
            </Button>
          </div>
        </div>

        {authLoading || loading ? (
          <LoadingState />
        ) : !user ? (
          <EmptyState
            title="Sign in to view your private applications"
            description="Applications and queue tickets are owner-only. Sign in on /login (or choose a demo account in local simulation mode)."
            action={
              <Button asChild>
                <Link href="/login">Go to Sign In</Link>
              </Button>
            }
          />
        ) : error ? (
          <ErrorState
            message={error}
            onRetry={() => void loadApplications()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="No applications yet"
            description="Prepare a Barangay Clearance or Certificate of Residency draft to see your screening status and onsite ticket here."
            action={
              <Button asChild>
                <Link href="/apply">Start New Application</Link>
              </Button>
            }
          />
        ) : (
          <div className="space-y-4">
            {items.map(({ application, ticket }) => (
              <Card key={application.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle>
                        {application.service === "clearance"
                          ? "Barangay Clearance"
                          : "Certificate of Residency"}{" "}
                        — {application.name}
                      </CardTitle>
                      <CardDescription>
                        ID: <code className="font-mono">{application.id}</code>{" "}
                        • Updated {formatManilaTime(application.updatedAt)}
                      </CardDescription>
                    </div>
                    <ApplicationStatusBadge status={application.status} />
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 text-sm">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-500">
                        Purpose &amp; Address
                      </p>
                      <p className="mt-1 font-medium text-slate-900">
                        {application.purpose}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {application.address}
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-500">
                        Pre-Screening &amp; Fee
                      </p>
                      <p className="mt-1 font-medium text-slate-900">
                        {application.screening.requiresAssistance
                          ? "Assistance Pathway"
                          : "Pre-check complete; officer decides"}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Fee Status:{" "}
                        <span className="font-semibold uppercase">
                          {application.feeStatus}
                        </span>
                      </p>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-500">
                        Onsite Queue Ticket
                      </p>
                      {ticket ? (
                        <div className="mt-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="navy">
                              <TicketIcon
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span className="font-mono">{ticket.number}</span>
                            </Badge>
                            <TicketStateBadge state={ticket.state} />
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <LaneBadge lane={ticket.lane} />
                            {ticket.counterId ? (
                              <span className="text-xs font-semibold text-[#0F3B7A]">
                                Counter: {ticket.counterId}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      ) : (
                        <p className="mt-1 text-xs text-slate-600">
                          {application.submissionChannel === "online" ? "Submitted online. An onsite queue ticket is not required." : "No onsite ticket. An officer confirms your arrival if you visit the hall."}
                        </p>
                      )}
                    </div>
                  </div>

                  {application.reviewReason ? (
                    <Alert
                      variant={
                        application.status === "rejected" ? "danger" : "warning"
                      }
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <div>
                          <AlertTitle>Officer Note</AlertTitle>
                          <AlertDescription>
                            {application.reviewReason}
                          </AlertDescription>
                        </div>
                      </div>
                    </Alert>
                  ) : null}

                  {application.status === "issued" ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="mb-3 text-sm font-semibold text-[#0F3B7A]">{application.deliveryMethod === "pickup" ? "Ready for barangay hall pickup. You may also download the issued sample for printing." : "Your issued sample PDF is ready to download and print."}</p>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                        Optional Satisfaction Rating
                      </p>
                      {ratedIds[application.id] ? (
                        <p className="mt-1 text-xs font-semibold text-emerald-800">
                          Thank you! Recorded {ratedIds[application.id]}/5 stars.
                        </p>
                      ) : (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {([1, 2, 3, 4, 5] as const).map((star) => (
                            <Button
                              key={star}
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={ratingBusyId === application.id}
                              onClick={() =>
                                void handleSubmitRating(application.id, star)
                              }
                            >
                              <Star
                                className="h-3.5 w-3.5 text-[#FBBF24]"
                                aria-hidden="true"
                              />
                              <span>{star}</span>
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : null}
                </CardContent>

                <CardFooter className="flex flex-wrap gap-3">
                  {application.status === "draft" ||
                  application.status === "returned" ? (
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/apply?edit=${application.id}`}>
                        <FileEdit className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {application.status === "returned"
                            ? "Fix Returned Application"
                            : "Edit Draft"}
                        </span>
                      </Link>
                    </Button>
                  ) : null}

                  {application.status === "issued" ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={downloadingId === application.id}
                      onClick={() => void handleDownloadPdf(application)}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {downloadingId === application.id
                          ? "Generating PDF..."
                          : "Download SAMPLE — NOT VALID PDF"}
                      </span>
                    </Button>
                  ) : null}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </CivicShell>
  );
}
