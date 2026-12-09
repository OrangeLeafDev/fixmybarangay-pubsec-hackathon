"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Monitor, RefreshCw } from "lucide-react";
import { CivicShell } from "@/components/shared/civic-shell";
import { EmptyState, ErrorState } from "@/components/shared/state-feedback";
import { TicketStateBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api-client";
import { APP_CONFIG } from "@/lib/config";
import { useI18n } from "@/lib/i18n/context";
import { formatManilaTime } from "@/lib/utils";
import type { PublicQueueItem, PublicQueueResponse } from "@/types";

export default function PublicDisplayPage() {
  const { t } = useI18n();
  const [tickets, setTickets] = useState<PublicQueueItem[]>([]);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    try {
      const res = await apiFetch<PublicQueueResponse>("/api/public-queue");
      setTickets(res.tickets);
      setGeneratedAt(res.generatedAt);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load public queue."
      );
    }
  }, []);

  useEffect(() => {
    void loadQueue();
    const timer = setInterval(() => {
      void loadQueue();
    }, APP_CONFIG.pollingIntervalMs);
    return () => clearInterval(timer);
  }, [loadQueue]);

  return (
    <CivicShell minimal>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#0F3B7A] p-5 text-white">
          <div className="flex items-center gap-3">
            <Monitor className="h-8 w-8 text-[#FBBF24]" aria-hidden="true" />
            <div>
              <h1 className="text-2xl font-bold">{t.routes.displayTitle}</h1>
              <p className="text-xs text-blue-100">
                {APP_CONFIG.barangayName} • Sanitized monitor (ticket number
                and counter only — zero PII)
                {generatedAt ? ` • Updated ${formatManilaTime(generatedAt)}` : ""}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              onClick={() => void loadQueue()}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Refresh</span>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-white/30 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Portal Home</span>
              </Link>
            </Button>
          </div>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={() => void loadQueue()} />
        ) : tickets.length === 0 ? (
          <EmptyState
            title="No active tickets in the queue"
            description="When an officer confirms a citizen's onsite arrival on /admin, their anonymized ticket number appears here."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tickets.map((item) => (
              <Card
                key={item.number}
                className={
                  item.state === "serving" || item.state === "called"
                    ? "border-2 border-[#0F3B7A] shadow-sm"
                    : ""
                }
              >
                <CardContent className="flex items-center justify-between gap-4 py-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Ticket Number
                    </p>
                    <p className="mt-1 font-mono text-4xl font-extrabold tracking-tight text-[#0F3B7A]">
                      {item.number}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-700">
                      {item.counterLabel ?? "Waiting for counter"}
                    </p>
                  </div>
                  <TicketStateBadge state={item.state} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </CivicShell>
  );
}
