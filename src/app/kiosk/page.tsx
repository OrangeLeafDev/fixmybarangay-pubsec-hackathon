"use client";

import { GuidedApplicationForm } from "@/components/citizen/guided-application-form";
import { CivicShell } from "@/components/shared/civic-shell";
import { useI18n } from "@/lib/i18n/context";

export default function KioskPage() {
  const { t } = useI18n();

  return (
    <CivicShell minimal>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F3B7A] sm:text-3xl">
            {t.routes.kioskTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.routes.kioskSubtitle}</p>
        </div>

        <GuidedApplicationForm mode="kiosk" />
      </div>
    </CivicShell>
  );
}
