"use client";

import React, { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Download,
  FileCheck2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useAuthSession } from "@/components/shared/auth-session";
import { CivicShell } from "@/components/shared/civic-shell";
import { ErrorState, LoadingState } from "@/components/shared/state-feedback";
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
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n/context";
import type {
  Application,
  ApplicationDetailResponse,
  ApplicationResponse,
  FeeStatus,
  ReviewActionType,
  Ticket,
} from "@/types";

export default function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t } = useI18n();
  const { user, loading: authLoading, simulationMode, signInSimulation } =
    useAuthSession();

  const [application, setApplication] = useState<Application | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [identityVerified, setIdentityVerified] = useState(false);
  const [residencyVerified, setResidencyVerified] = useState(false);
  const [recordsReviewed, setRecordsReviewed] = useState(false);
  const [feeStatus, setFeeStatus] = useState<FeeStatus>("exempt");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isOfficer = user?.role === "officer";

  const loadDetail = useCallback(async () => {
    if (!user || user.role !== "officer") {
      setLoading(false);
      return;
    }
    try {
      const res = await apiFetch<ApplicationDetailResponse>(
        `/api/applications/${id}`,
        { token: user.token }
      );
      setApplication(res.application);
      setTicket(res.ticket);
      setIdentityVerified(
        res.application.verification?.identityVerified ?? false
      );
      setResidencyVerified(
        res.application.verification?.residencyVerified ?? false
      );
      setRecordsReviewed(
        res.application.verification?.recordsReviewed ?? false
      );
      setFeeStatus(
        res.application.feeStatus === "pending"
          ? "exempt"
          : res.application.feeStatus
      );
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load application."
      );
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  async function runReviewAction(action: ReviewActionType) {
    if (!user || !application) return;
    setBusy(true);
    setError(null);
    setNotice(null);

    try {
      const res = await apiFetch<ApplicationResponse>(
        `/api/applications/${application.id}/review`,
        {
          method: "POST",
          token: user.token,
          body: JSON.stringify({
            action,
            identityVerified,
            residencyVerified,
            recordsReviewed,
            feeStatus,
            reason: reason.trim() || undefined,
          }),
        }
      );
      setApplication(res.application);
      setNotice(`Application updated to "${res.application.status}".`);
      await loadDetail();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Review action failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDownloadPdf() {
    if (!user || !application) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/applications/${application.id}/pdf`, {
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
      link.download = `${application.service}-${application.id.slice(0, 8)}-SAMPLE-NOT-VALID.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to download PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <CivicShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F3B7A] sm:text-3xl">
              {t.routes.adminDetailTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {t.routes.adminDetailSubtitle}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Officer Desk</span>
            </Link>
          </Button>
        </div>

        {authLoading || loading ? (
          <LoadingState />
        ) : !isOfficer ? (
          <Card className="border-amber-300 bg-amber-50/50">
            <CardHeader>
              <CardTitle>Authorized Officer Role Required</CardTitle>
              <CardDescription>
                Only authorized barangay officers can verify and issue
                applications.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {simulationMode ? (
                <Button
                  type="button"
                  onClick={() => signInSimulation("sim-officer-1")}
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Sign in as Officer Demo</span>
                </Button>
              ) : null}
              <Button asChild variant="outline">
                <Link href="/login">Go to Sign In</Link>
              </Button>
            </CardContent>
          </Card>
        ) : !application ? (
          <ErrorState
            message={error ?? "Application not found."}
            onRetry={() => void loadDetail()}
          />
        ) : (
          <div className="space-y-6">
            {error ? (
              <Alert variant="danger" role="alert">
                <AlertTitle>Review Validation Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            {notice ? (
              <Alert variant="success">
                <AlertTitle>Review Updated</AlertTitle>
                <AlertDescription>{notice}</AlertDescription>
              </Alert>
            ) : null}

            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <CardTitle>
                      {application.name} —{" "}
                      {application.service === "clearance"
                        ? "Barangay Clearance"
                        : "Certificate of Residency"}
                    </CardTitle>
                    <CardDescription>
                      ID: <code className="font-mono">{application.id}</code> •
                      Pathway: {application.applicantType} • Document:{" "}
                      {application.documentType}
                    </CardDescription>
                  </div>
                  <ApplicationStatusBadge status={application.status} />
                </div>
              </CardHeader>

              <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
                  <p className="text-xs font-bold uppercase text-slate-500">
                    Applicant Record
                  </p>
                  <p>
                    <strong>Address:</strong> {application.address}
                  </p>
                  <p>
                    <strong>Purpose:</strong> {application.purpose}
                  </p>
                  <p>
                    <strong>Age Band:</strong>{" "}
                    {application.ageBand ?? "unspecified"}
                  </p>
                  {application.guardianName ? (
                    <p>
                      <strong>Guardian:</strong> {application.guardianName}
                    </p>
                  ) : null}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <p className="text-xs font-bold uppercase text-slate-500">
                    Screening &amp; Queue Ticket
                  </p>
                  <p>
                    <strong>Registry Match:</strong>{" "}
                    {application.screening.registryMatch ? "Yes" : "No"}
                  </p>
                  <p>
                    <strong>Requires Assistance:</strong>{" "}
                    {application.screening.requiresAssistance ? "Yes" : "No"}
                  </p>
                  {ticket ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Badge variant="navy">
                        <span className="font-mono">{ticket.number}</span>
                      </Badge>
                      <LaneBadge lane={ticket.lane} />
                      <TicketStateBadge state={ticket.state} />
                    </div>
                  ) : (
                    <p className="text-xs text-slate-600">No ticket linked.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {application.formalPurpose ? <p className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm"><strong>Citizen-confirmed formal purpose:</strong> {application.formalPurpose}</p> : null}
            <p className="text-sm text-slate-600">Submission: {application.submissionChannel ?? "onsite draft"} · Collection: {application.deliveryMethod === "pickup" ? "Hall pickup" : "Sample download"}</p>
            {/* Officer Verification & Decision Controls */}
            <Card>
              <CardHeader>
                <CardTitle>Officer Verification &amp; Human Issuance</CardTitle>
                <CardDescription>
                  Approval requires officer-verified identity, residency,
                  records review (for Clearance), and resolved fee status.
                  Issuance is separate from approval.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 p-3 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={identityVerified}
                      onChange={(e) => setIdentityVerified(e.target.checked)}
                      className="h-4 w-4 accent-[#0F3B7A]"
                    />
                    <span>Identity Verified</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 p-3 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={residencyVerified}
                      onChange={(e) => setResidencyVerified(e.target.checked)}
                      className="h-4 w-4 accent-[#0F3B7A]"
                    />
                    <span>Residency Verified</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 p-3 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={recordsReviewed}
                      onChange={(e) => setRecordsReviewed(e.target.checked)}
                      className="h-4 w-4 accent-[#0F3B7A]"
                    />
                    <span>
                      Records Reviewed
                      {application.service === "clearance"
                        ? " (Required)"
                        : " (N/A for Residency)"}
                    </span>
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="fee-status-select">
                      Simulated Fee Status (No Actual Payment)
                    </Label>
                    <Select
                      id="fee-status-select"
                      value={feeStatus}
                      onChange={(e) =>
                        setFeeStatus(e.target.value as FeeStatus)
                      }
                    >
                      <option value="exempt">Exempt (PHP 0 Demo Default)</option>
                      <option value="paid">Simulated Paid</option>
                      <option value="pending">Pending</option>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="review-reason">
                      Return / Rejection Reason (Required for Return or Reject)
                    </Label>
                    <Textarea
                      id="review-reason"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g., Please confirm the address spelling"
                    />
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={
                    busy ||
                    (application.status !== "submitted" &&
                      application.status !== "under_review")
                  }
                  onClick={() => void runReviewAction("verify")}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Save Verification</span>
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  disabled={
                    busy ||
                    (application.status !== "submitted" &&
                      application.status !== "under_review")
                  }
                  onClick={() => void runReviewAction("approve")}
                >
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  <span>Approve</span>
                </Button>

                <Button
                  type="button"
                  disabled={busy || application.status !== "approved"}
                  onClick={() => void runReviewAction("issue")}
                >
                  <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                  <span>Issue Document</span>
                </Button>

                <Button
                  type="button"
                  variant="accent"
                  disabled={
                    busy ||
                    !reason.trim() ||
                    (application.status !== "submitted" &&
                      application.status !== "under_review")
                  }
                  onClick={() => void runReviewAction("return")}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>Return for Correction</span>
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  disabled={
                    busy ||
                    !reason.trim() ||
                    (application.status !== "submitted" &&
                      application.status !== "under_review")
                  }
                  onClick={() => void runReviewAction("reject")}
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Reject</span>
                </Button>

                {application.status === "issued" ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => void handleDownloadPdf()}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download SAMPLE — NOT VALID PDF</span>
                  </Button>
                ) : null}
              </CardFooter>
            </Card>
          </div>
        )}
      </div>
    </CivicShell>
  );
}
