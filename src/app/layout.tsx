import type { Metadata } from "next";
import { AppProviders } from "@/components/shared/app-providers";
import { APP_CONFIG } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: `${APP_CONFIG.appName} — ${APP_CONFIG.barangayName}`,
  description:
    "Fictional public-sector hackathon prototype for pre-screened barangay clearance and residency certificates with human-controlled issuance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
