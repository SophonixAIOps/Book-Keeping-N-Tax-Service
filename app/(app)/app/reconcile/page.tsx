import type { Metadata } from "next";
import { ReconcilePage } from "@/components/app/reconcile";

export const metadata: Metadata = {
  title: "Reconcile",
};

export default function WorkspaceReconcilePage() {
  return <ReconcilePage />;
}
