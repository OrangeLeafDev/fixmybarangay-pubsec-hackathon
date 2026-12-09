"use client";

import Link from "next/link";
import { ArrowRight, Code2, Lock } from "lucide-react";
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

export function RoutePlaceholder({
  title,
  subtitle,
  ownerBadge,
  ownerNotice,
  contractEndpoints,
  nextActions,
}: {
  title: string;
  subtitle: string;
  ownerBadge: "Developer 1" | "Developer 2";
  ownerNotice: string;
  contractEndpoints: readonly string[];
  nextActions?: readonly { href: string; label: string }[];
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="navy">
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ownerBadge} Scope</span>
          </Badge>
          <Badge variant="blue">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Shared Foundation Ready</span>
          </Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F3B7A] sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-3xl text-sm text-slate-600 sm:text-base">
          {subtitle}
        </p>
      </div>

      <Alert variant="info">
        <AlertTitle>Feature Module Placeholder</AlertTitle>
        <AlertDescription>{ownerNotice}</AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Connected Shared Contracts</CardTitle>
          <CardDescription>
            Implement against <code className="font-mono">src/types</code> and{" "}
            <code className="font-mono">API_CONTRACT.md</code> without modifying
            shared layout or other developer ownership areas.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm text-slate-700">
            {contractEndpoints.map((endpoint) => (
              <li
                key={endpoint}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800"
              >
                {endpoint}
              </li>
            ))}
          </ul>

          {nextActions && nextActions.length > 0 ? (
            <div className="flex flex-wrap gap-3 pt-2">
              {nextActions.map((action) => (
                <Button key={action.href} asChild variant="outline">
                  <Link href={action.href}>
                    <span>{action.label}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
