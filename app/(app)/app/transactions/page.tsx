import type { Metadata } from "next";
import { TransactionsPage } from "@/components/app/transactions";

export const metadata: Metadata = {
  title: "Transactions",
};

export default function WorkspaceTransactionsPage() {
  return <TransactionsPage />;
}
