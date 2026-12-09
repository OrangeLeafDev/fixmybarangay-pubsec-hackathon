"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { GuidedApplicationForm } from "@/components/citizen/guided-application-form";
import { CivicShell } from "@/components/shared/civic-shell";
import { LoadingState } from "@/components/shared/state-feedback";
import { useI18n } from "@/lib/i18n/context";
import type { Service } from "@/types";

function ApplyContent() {
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("service");
  const editParam = searchParams.get("edit") ?? undefined;
  const initialService: Service | undefined =
    serviceParam === "clearance" || serviceParam === "residency"
      ? serviceParam
      : undefined;

  return (
    <GuidedApplicationForm
      mode="standard"
      initialService={initialService}
      editApplicationId={editParam}
    />
  );
}

export default function ApplyPage() {
  const { t } = useI18n();

  return (
    <CivicShell>
      <div className="space-y-6 sm:space-y-7">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F3B7A] sm:text-3xl">
            {t.routes.applyTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.routes.applySubtitle}</p>
        </div>

        <Suspense fallback={<LoadingState />}>
          <ApplyContent />
        </Suspense>
      </div>
    </CivicShell>
  );
}
