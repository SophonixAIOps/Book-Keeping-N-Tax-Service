"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Modal } from "@/components/app/ui";
import type { Txn } from "@/lib/demo-data";

/** Shared "add transaction" dialog. Used by the overview and the ledger so a
 *  new entry behaves the same wherever it is created. */
export function AddTransactionModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (txn: Txn) => void;
}) {
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Software");
  const [account, setAccount] = useState("Business credit");
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = Number.parseFloat(amount.replace(/[^0-9.-]/g, ""));
    if (!merchant.trim() || !Number.isFinite(parsed) || parsed === 0) {
      setError("Add a merchant and a non-zero amount.");
      return;
    }
    onAdd({
      id: `TX-${2050 + Math.floor(Math.random() * 40)}`,
      date: "Nov 27",
      merchant: merchant.trim(),
      note: "Added from the demo workspace",
      category,
      account,
      amount: parsed,
      status: "review",
      method: account === "Business credit" ? "Card" : "ACH",
      receipt: false,
    });
    setMerchant("");
    setAmount("");
    setError(null);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a transaction"
      description="New entries land in the review queue, exactly as they would from a bank feed."
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-[0.72rem] font-medium text-app-muted">
              Merchant
            </span>
            <input
              data-autofocus
              value={merchant}
              onChange={(event) => setMerchant(event.target.value)}
              placeholder="e.g. Northwest Natural"
              className="mt-1.5 h-10 w-full rounded-lg border border-app-border bg-app-raised px-3 text-[0.82rem] text-app-ink outline-none transition-colors focus:border-accent/50"
            />
          </label>
          <label className="block">
            <span className="text-[0.72rem] font-medium text-app-muted">
              Amount
            </span>
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              inputMode="decimal"
              placeholder="-214.70"
              className="mt-1.5 h-10 w-full rounded-lg border border-app-border bg-app-raised px-3 text-[0.82rem] text-app-ink outline-none transition-colors focus:border-accent/50"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-[0.72rem] font-medium text-app-muted">
              Category
            </span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-app-border bg-app-raised px-3 text-[0.82rem] text-app-ink outline-none transition-colors focus:border-accent/50"
            >
              {[
                "Software",
                "Payroll",
                "Rent",
                "Marketing",
                "Travel",
                "Meals",
                "Equipment",
                "Utilities",
                "Professional fees",
                "Income",
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[0.72rem] font-medium text-app-muted">
              Account
            </span>
            <select
              value={account}
              onChange={(event) => setAccount(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-app-border bg-app-raised px-3 text-[0.82rem] text-app-ink outline-none transition-colors focus:border-accent/50"
            >
              {["Business credit", "Business checking"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <p role="alert" className="text-[0.74rem] text-clay">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-app-border px-3.5 text-[0.78rem] font-medium text-app-muted transition-colors hover:bg-app-raised hover:text-app-ink"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-9 rounded-lg bg-accent px-3.5 text-[0.78rem] font-medium text-accent-foreground transition-[background-color,translate] hover:bg-accent-hover active:translate-y-px"
          >
            Add transaction
          </button>
        </div>
      </form>
    </Modal>
  );
}
