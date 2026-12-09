"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  Languages,
  LogIn,
  LogOut,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { APP_CONFIG } from "@/lib/config";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";
import { useAuthSession } from "./auth-session";

export function CivicShell({
  children,
  minimal = false,
}: {
  children: React.ReactNode;
  minimal?: boolean;
}) {
  const pathname = usePathname();
  const { language, toggleLanguage, t } = useI18n();
  const { user, simulationMode, signOut } = useAuthSession();

  const allNavItems = [
    { href: "/", label: t.nav.home },
    { href: "/apply", label: t.nav.apply },
    { href: "/track", label: t.nav.track },
    { href: "/kiosk", label: t.nav.kiosk },
    { href: "/display", label: t.nav.display },
    { href: "/admin", label: t.nav.admin },
  ];
  const navItems = allNavItems.filter((item) => user?.role === "officer"
    ? ["/", "/admin", "/display"].includes(item.href)
    : ["/", "/apply", "/track"].includes(item.href));

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6FA] text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0F3B7A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        {t.common.skipToContent}
      </a>

      {/* Subtle Filipino-inspired geometric tri-color civic accent strip (not an official seal) */}
      <div className="flex h-1.5 w-full" aria-hidden="true">
        <div className="w-1/2 bg-[#0F3B7A]" />
        <div className="w-1/4 bg-[#FBBF24]" />
        <div className="w-1/4 bg-[#F97316]" />
      </div>

      {/* Mandatory Synthetic-Only Compliance Banner */}
      <div className="border-b border-amber-200 bg-[#FFF9ED] px-4 py-2 text-xs text-amber-950">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-2 font-medium">
            <AlertTriangle
              className="h-4 w-4 shrink-0 text-[#F97316]"
              aria-hidden="true"
            />
            <span>
              <strong className="font-bold">
                {t.common.syntheticBannerTitle}:
              </strong>{" "}
              {t.common.syntheticBannerBody}
            </span>
          </p>
          {simulationMode ? (
            <Badge variant="warning">{t.common.simulationBanner}</Badge>
          ) : null}
        </div>
      </div>

      {!minimal ? (
        <header className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F3B7A] text-[#FBBF24] shadow-xs">
                <Sun className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="block text-base font-bold leading-tight text-[#0F3B7A]">
                  {APP_CONFIG.appName}
                </span>
                <span className="block text-xs font-medium text-slate-600">
                  {APP_CONFIG.barangayName} • Prototype
                </span>
              </div>
            </Link>

            <nav aria-label="Primary" className="flex flex-wrap items-center gap-1">
              {navItems.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                      active
                        ? "bg-[#0F3B7A] text-white shadow-sm"
                        : "text-slate-700 hover:bg-slate-100 hover:text-[#0F3B7A]"
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={toggleLanguage}
                aria-label={`${t.common.languageLabel}: ${language === "en" ? "Switch to Filipino" : "Switch to English"}`}
              >
                <Languages className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>
                  {language === "en" ? t.common.english : t.common.filipino}
                </span>
              </Button>

              {user ? (
                <div className="flex items-center gap-2">
                  <Badge variant={user.role === "officer" ? "navy" : "blue"}>
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{user.displayName}</span>
                  </Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => void signOut()}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only">
                      {t.common.signOut}
                    </span>
                  </Button>
                </div>
              ) : (
                <Button asChild variant="secondary" size="sm">
                  <Link href="/login">
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>{t.common.signIn}</span>
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </header>
      ) : null}

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
      >
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-5 text-xs text-slate-600 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>{t.common.disclaimer}</p>
          {user?.role !== "officer" ? <Link href="/login" className="shrink-0 underline">Staff access</Link> : null}
          <span className="shrink-0 font-semibold text-[#0F3B7A]">
            {APP_CONFIG.watermarkText}
          </span>
        </div>
      </footer>
    </div>
  );
}
