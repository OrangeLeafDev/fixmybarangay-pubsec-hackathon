"use client";

import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n/context";

export function LoadingState({ label }: { label?: string }) {
  const { t } = useI18n();
  return (
    <Card aria-busy="true" aria-live="polite">
      <CardContent className="space-y-3 pt-6">
        <p className="text-sm font-medium text-slate-600">
          {label ?? t.common.loading}
        </p>
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-10 text-center">
        <div className="mb-3 rounded-full bg-slate-100 p-3 text-[#0F3B7A]">
          <Inbox className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <p className="mt-1 max-w-md text-sm text-slate-600">{description}</p>
        {action ? <div className="mt-4">{action}</div> : null}
      </CardContent>
    </Card>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { t } = useI18n();
  return (
    <Card className="border-red-200 bg-red-50/40" role="alert">
      <CardContent className="flex flex-col items-start gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-red-700"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-bold text-red-900">
              {t.common.errorTitle}
            </h3>
            <p className="text-sm text-red-800">{message}</p>
          </div>
        </div>
        {onRetry ? (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>{t.common.retry}</span>
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
