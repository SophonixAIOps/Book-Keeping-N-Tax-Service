import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app/app-shell";

export const metadata: Metadata = {
  title: "Live Demo Workspace",
  description:
    "A working ClearLedger workspace with sample data: bookkeeping dashboard, transactions, reconciliation, reports and an AI assistant.",
  robots: { index: false, follow: false },
};

export default function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
