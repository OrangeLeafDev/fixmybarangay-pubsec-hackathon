"use client";

import React from "react";
import { I18nProvider } from "@/lib/i18n/context";
import { AuthSessionProvider } from "./auth-session";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <AuthSessionProvider>{children}</AuthSessionProvider>
    </I18nProvider>
  );
}
