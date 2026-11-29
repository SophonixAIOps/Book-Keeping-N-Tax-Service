import type { Metadata } from "next";
import { ReportsPage } from "@/components/app/reports";

export const metadata: Metadata = {
  title: "Reports",
};

export default function WorkspaceReportsPage() {
  return <ReportsPage />;
}
