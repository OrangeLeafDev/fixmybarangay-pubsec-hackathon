"use client";

import {
  AlertTriangle,
  BadgeCheck,
  BellRing,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileEdit,
  HandHelping,
  RotateCcw,
  ShieldAlert,
  SkipForward,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n/context";
import type { ApplicationStatus, Lane, TicketState } from "@/types";

export function ApplicationStatusBadge({
  status,
}: {
  status: ApplicationStatus;
}) {
  const { t } = useI18n();
  const label = t.statuses[status];

  switch (status) {
    case "draft":
      return (
        <Badge variant="default">
          <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "submitted":
      return (
        <Badge variant="blue">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "under_review":
      return (
        <Badge variant="navy">
          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "returned":
      return (
        <Badge variant="warning">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "rejected":
      return (
        <Badge variant="danger">
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "approved":
      return (
        <Badge variant="blue">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "issued":
      return (
        <Badge variant="success">
          <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
  }
}

export function TicketStateBadge({ state }: { state: TicketState }) {
  const { t } = useI18n();
  const label = t.ticketStates[state];

  switch (state) {
    case "waiting":
      return (
        <Badge variant="default">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "called":
      return (
        <Badge variant="orange">
          <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "serving":
      return (
        <Badge variant="blue">
          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "skipped":
      return (
        <Badge variant="warning">
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "completed":
      return (
        <Badge variant="success">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "cancelled":
      return (
        <Badge variant="danger">
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
  }
}

export function LaneBadge({ lane }: { lane: Lane }) {
  const { t } = useI18n();
  const label = t.lanes[lane];

  switch (lane) {
    case "standard":
      return (
        <Badge variant="navy">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "priority":
      return (
        <Badge variant="warning">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
    case "assistance":
      return (
        <Badge variant="orange">
          <HandHelping className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
        </Badge>
      );
  }
}

export function SyntheticDataBadge() {
  return (
    <Badge variant="warning">
      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
      <span>SYNTHETIC DEMO</span>
    </Badge>
  );
}
