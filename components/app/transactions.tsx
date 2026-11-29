"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ViewTransition } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, CloseIcon } from "@/components/icons";
import {
  DownloadIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
  SparkleIcon,
  ArrowRightIcon,
  FileIcon,
  AlertIcon,
} from "@/components/app-icons";
import {
  Badge,
  Card,
  Drawer,
  EmptyState,
  Segmented,
  formatCurrency,
  useToast,
} from "@/components/app/ui";
import { AddTransactionModal } from "@/components/app/add-transaction";
import {
  transactions as baseTransactions,
  type Txn,
  type TxnStatus,
} from "@/lib/demo-data";

const categories = Array.from(
  new Set(baseTransactions.map((txn) => txn.category)),
).sort();

const statusTone = {
  matched: "positive",
  categorized: "sky",
  review: "amber",
} as const;

const statusLabel = {
  matched: "Matched",
  categorized: "Categorized",
  review: "Needs review",
} as const;

export function TransactionsPage() {
  const [rows, setRows] = useState<Txn[]>(baseTransactions);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [status, setStatus] = useState<"all" | TxnStatus>("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<"date" | "amount" | "merchant">("date");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<Txn | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const toast = useToast();

  const counts = useMemo(
    () => ({
      review: rows.filter((txn) => txn.status === "review").length,
      matched: rows.filter((txn) => txn.status === "matched").length,
      categorized: rows.filter((txn) => txn.status === "categorized").length,
    }),
    [rows],
  );

  const filtered = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase();
    const result = rows.filter((txn) => {
      if (status !== "all" && txn.status !== status) return false;
      if (category !== "all" && txn.category !== category) return false;
      if (!term) return true;
      return `${txn.merchant} ${txn.note} ${txn.category} ${txn.id} ${txn.account}`
        .toLowerCase()
        .includes(term);
    });

    return result.sort((a, b) => {
      if (sort === "amount") return Math.abs(b.amount) - Math.abs(a.amount);
      if (sort === "merchant") return a.merchant.localeCompare(b.merchant);
      return Number(b.id.replace(/\D/g, "")) - Number(a.id.replace(/\D/g, ""));
    });
  }, [rows, deferredQuery, status, category, sort]);

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((txn) => selected.has(txn.id));

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((current) => {
      const next = new Set(current);
      if (allVisibleSelected) {
        filtered.forEach((txn) => next.delete(txn.id));
      } else {
        filtered.forEach((txn) => next.add(txn.id));
      }
      return next;
    });
  };

  const updateRow = (id: string, patch: Partial<Txn>) => {
    setRows((current) =>
      current.map((txn) => (txn.id === id ? { ...txn, ...patch } : txn)),
    );
    setDetail((current) =>
      current && current.id === id ? { ...current, ...patch } : current,
    );
  };

  const applyCategory = (nextCategory: string) => {
    setRows((current) =>
      current.map((txn) =>
        selected.has(txn.id)
          ? { ...txn, category: nextCategory, status: "categorized" }
          : txn,
      ),
    );
    setDetail((current) =>
      current && selected.has(current.id)
        ? { ...current, category: nextCategory, status: "categorized" }
        : current,
    );
    toast({
      title: `${selected.size} transaction${selected.size === 1 ? "" : "s"} categorized`,
      description: `Moved to ${nextCategory}. The change is local to this demo.`,
    });
    setSelected(new Set());
  };

  const approveSelected = () => {
    setRows((current) =>
      current.map((txn) =>
        selected.has(txn.id) && txn.status === "review"
          ? { ...txn, status: "categorized" }
          : txn,
      ),
    );
    setDetail((current) =>
      current && selected.has(current.id) && current.status === "review"
        ? { ...current, status: "categorized" }
        : current,
    );
    toast({
      title: "Review queue updated",
      description: `${selected.size} item${selected.size === 1 ? "" : "s"} approved.`,
    });
    setSelected(new Set());
  };

  return (
    <ViewTransition enter="app-page" exit="app-page">
      <div className="space-y-5 pb-20">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="fade-up-soft">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-app-faint">
              Ledger
            </p>
            <h1 className="mt-2 font-serif text-[clamp(1.75rem,1.4rem+1.1vw,2.2rem)] leading-tight tracking-[-0.02em] text-app-ink">
              Transactions
            </h1>
            <p className="mt-1.5 text-[0.84rem] text-app-muted">
              {rows.length} entries this month ·{" "}
              <span className="font-medium text-amber">
                {counts.review} need review
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 fade-up-soft" style={{ ["--delay" as string]: "80ms" }}>
            <button
              type="button"
              onClick={() =>
                toast({
                  title: "Export prepared",
                  description:
                    "In the full product this downloads a CSV. This demo does not create files.",
                  tone: "info",
                })
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-app-border bg-app-surface px-3 text-[0.76rem] font-medium text-app-muted transition-colors hover:border-app-border-strong hover:text-app-ink"
            >
              <DownloadIcon size={14} />
              Export
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-[0.76rem] font-medium text-accent-foreground transition-[background-color,translate] hover:bg-accent-hover active:translate-y-px"
            >
              <PlusIcon size={14} />
              New transaction
            </button>
          </div>
        </div>

        {/* Review summary */}
        <div className="grid gap-3 sm:grid-cols-3">
          {(
            [
              { id: "review", label: "Needs review", count: counts.review, tone: "amber", hint: "Before the November close" },
              { id: "matched", label: "Matched to bank", count: counts.matched, tone: "positive", hint: "No action needed" },
              { id: "categorized", label: "Categorized", count: counts.categorized, tone: "sky", hint: "Ready for reporting" },
            ] as const
          ).map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setStatus((current) =>
                  current === item.id ? "all" : (item.id as TxnStatus),
                )
              }
              className={cn(
                "app-card app-card--hover fade-up-soft flex items-center gap-3 p-4 text-left",
                status === item.id && "ring-1 ring-accent/25",
              )}
              style={{ ["--delay" as string]: `${110 + index * 60}ms` }}
            >
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg",
                  item.tone === "amber" && "bg-amber/10 text-amber",
                  item.tone === "positive" && "bg-positive/10 text-positive",
                  item.tone === "sky" && "bg-sky/10 text-sky",
                )}
              >
                {item.id === "review" ? (
                  <AlertIcon size={16} />
                ) : item.id === "matched" ? (
                  <CheckIcon size={16} />
                ) : (
                  <FileIcon size={16} />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.7rem] uppercase tracking-[0.1em] text-app-faint">
                  {item.label}
                </span>
                <span className="mt-0.5 block text-[1.1rem] font-semibold leading-none text-app-ink">
                  {item.count}
                </span>
              </span>
              <span className="hidden text-right text-[0.64rem] leading-snug text-app-faint sm:block">
                {item.hint}
              </span>
            </button>
          ))}
        </div>

        {/* Filters */}
        <Card className="fade-up-soft p-3" style={{ ["--delay" as string]: "290ms" }}>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <SearchIcon
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-app-faint"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search merchant, note, ID…"
                aria-label="Search transactions"
                className="h-9 w-full rounded-lg border border-app-border bg-app-raised pl-9 pr-8 text-[0.8rem] text-app-ink outline-none transition-colors placeholder:text-app-faint focus:border-accent/40 focus:bg-app-surface"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-app-faint hover:text-app-ink"
                >
                  <CloseIcon size={13} />
                </button>
              )}
            </div>

            <Segmented
              options={[
                { id: "all", label: "All" },
                { id: "review", label: "Review" },
                { id: "matched", label: "Matched" },
              ]}
              value={status}
              onChange={setStatus}
              label="Filter by status"
              size="sm"
            />

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-1.5 text-[0.72rem] text-app-faint">
                <FilterIcon size={13} />
                <span className="sr-only">Category</span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="h-8 rounded-lg border border-app-border bg-app-surface px-2 text-[0.72rem] text-app-ink outline-none focus:border-accent/40"
                >
                  <option value="all">All categories</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1.5 text-[0.72rem] text-app-faint">
                <span className="sr-only">Sort</span>
                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as typeof sort)
                  }
                  className="h-8 rounded-lg border border-app-border bg-app-surface px-2 text-[0.72rem] text-app-ink outline-none focus:border-accent/40"
                >
                  <option value="date">Newest</option>
                  <option value="amount">Largest</option>
                  <option value="merchant">A–Z</option>
                </select>
              </label>
            </div>
          </div>
        </Card>

        {/* Table */}
        <Card className="fade-up-soft overflow-hidden" style={{ ["--delay" as string]: "350ms" }}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[58rem] text-left">
              <thead>
                <tr className="border-b border-app-border bg-app-raised/70 text-[0.62rem] uppercase tracking-[0.1em] text-app-faint">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleAll}
                      aria-label="Select all visible transactions"
                      className="size-3.5 accent-[var(--color-accent)]"
                    />
                  </th>
                  <th className="px-2 py-3 font-semibold">Date</th>
                  <th className="px-2 py-3 font-semibold">Merchant</th>
                  <th className="px-2 py-3 font-semibold">Category</th>
                  <th className="px-2 py-3 font-semibold">Account</th>
                  <th className="px-2 py-3 text-right font-semibold">Amount</th>
                  <th className="px-2 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((txn, index) => (
                  <tr
                    key={txn.id}
                    onClick={() => setDetail(txn)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") setDetail(txn);
                    }}
                    tabIndex={0}
                    className={cn(
                      "group cursor-pointer border-b border-app-border/60 text-[0.78rem] transition-colors last:border-b-0 hover:bg-app-raised/70 focus-visible:bg-app-raised",
                      selected.has(txn.id) && "bg-sage/25",
                    )}
                    style={{ ["--delay" as string]: `${Math.min(index, 8) * 30}ms` }}
                  >
                    <td className="px-4 py-3" onClick={(event) => event.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selected.has(txn.id)}
                        onChange={() => toggle(txn.id)}
                        aria-label={`Select ${txn.merchant}`}
                        className="size-3.5 accent-[var(--color-accent)]"
                      />
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 text-app-muted">
                      {txn.date}
                    </td>
                    <td className="px-2 py-3">
                      <span className="flex items-center gap-2.5">
                        <span
                          className="flex size-7 shrink-0 items-center justify-center rounded-md text-[0.58rem] font-semibold text-white"
                          style={{
                            backgroundColor:
                              txn.amount > 0 ? "#2e6b4f" : "#9aa39c",
                          }}
                        >
                          {txn.merchant.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="min-w-0">
                          <span className="block max-w-[16rem] truncate font-medium text-app-ink">
                            {txn.merchant}
                          </span>
                          <span className="block max-w-[16rem] truncate text-[0.66rem] text-app-faint">
                            {txn.note}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="px-2 py-3">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-app-border bg-app-surface px-1.5 py-0.5 text-[0.68rem] text-app-muted">
                        <span
                          className="size-1.5 rounded-full"
                          style={{
                            backgroundColor:
                              txn.category === "Uncategorized"
                                ? "#b9b3a5"
                                : txn.amount > 0
                                  ? "#2e6b4f"
                                  : "#557585",
                          }}
                        />
                        {txn.category}
                      </span>
                    </td>
                    <td className="px-2 py-3 text-[0.72rem] text-app-muted">
                      {txn.account}
                    </td>
                    <td
                      className={cn(
                        "whitespace-nowrap px-2 py-3 text-right font-semibold tabular-nums",
                        txn.amount > 0 ? "text-positive" : "text-app-ink",
                      )}
                    >
                      {formatCurrency(txn.amount, { signed: txn.amount > 0 })}
                    </td>
                    <td className="px-2 py-3">
                      <Badge tone={statusTone[txn.status]} dot>
                        {statusLabel[txn.status]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {txn.status === "review" ? (
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            updateRow(txn.id, { status: "categorized" });
                            toast({
                              title: "Transaction approved",
                              description: `${txn.merchant} moved to ${txn.category}.`,
                            });
                          }}
                          className="rounded-md border border-app-border bg-app-surface px-2 py-1 text-[0.66rem] font-medium text-app-muted opacity-0 transition-[opacity,border-color,color] group-hover:opacity-100 hover:border-accent/40 hover:text-accent focus-visible:opacity-100"
                        >
                          Approve
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[0.66rem] text-app-faint">
                          <CheckIcon size={12} className="text-positive" />
                          Done
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <EmptyState
              icon={<SearchIcon size={19} />}
              title="No transactions match"
              description="Try a different search term, or clear the status and category filters."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setStatus("all");
                    setCategory("all");
                  }}
                  className="rounded-lg border border-app-border bg-app-surface px-3 py-1.5 text-[0.74rem] font-medium text-app-muted transition-colors hover:text-app-ink"
                >
                  Clear filters
                </button>
              }
            />
          )}
        </Card>

        <p className="px-1 text-[0.66rem] text-app-faint">
          {filtered.length} of {rows.length} transactions · Sample data, updated
          locally as you work.
        </p>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-60 flex justify-center px-4">
          <div className="flex w-full max-w-2xl flex-wrap items-center gap-3 rounded-xl border border-app-border bg-app-surface px-4 py-2.5 shadow-float [animation:toast-in_260ms_var(--ease-expo)_both]">
            <span className="text-[0.78rem] font-medium text-app-ink">
              {selected.size} selected
            </span>
            <span className="hidden h-4 w-px bg-app-border sm:block" />
            <label className="flex items-center gap-2 text-[0.72rem] text-app-muted">
              Categorize as
              <select
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value) applyCategory(event.target.value);
                }}
                className="h-8 rounded-lg border border-app-border bg-app-raised px-2 text-[0.72rem] text-app-ink outline-none focus:border-accent/40"
              >
                <option value="" disabled>
                  Choose…
                </option>
                {categories
                  .filter((item) => item !== "Income")
                  .map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
              </select>
            </label>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="rounded-lg px-2.5 py-1.5 text-[0.72rem] font-medium text-app-muted transition-colors hover:bg-app-raised hover:text-app-ink"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={approveSelected}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-[0.72rem] font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                <CheckIcon size={13} />
                Approve
              </button>
            </div>
          </div>
        </div>
      )}

      <TransactionDrawer
        txn={detail}
        onClose={() => setDetail(null)}
        onUpdate={updateRow}
      />

      <AddTransactionModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={(txn) => {
          setRows((current) => [txn, ...current]);
          setAddOpen(false);
          toast({
            title: "Transaction added",
            description: `${txn.merchant} · ${formatCurrency(txn.amount, { signed: txn.amount > 0 })}`,
          });
        }}
      />
    </ViewTransition>
  );
}

function TransactionDrawer({
  txn,
  onClose,
  onUpdate,
}: {
  txn: Txn | null;
  onClose: () => void;
  onUpdate: (id: string, patch: Partial<Txn>) => void;
}) {
  const toast = useToast();

  return (
    <Drawer
      open={txn !== null}
      onClose={onClose}
      title={txn?.merchant ?? "Transaction"}
      description={txn ? `${txn.id} · ${txn.date}` : undefined}
    >
      {txn && (
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p
                className={cn(
                  "font-serif text-[2rem] leading-none tracking-[-0.02em]",
                  txn.amount > 0 ? "text-positive" : "text-app-ink",
                )}
              >
                {formatCurrency(txn.amount, { signed: txn.amount > 0 })}
              </p>
              <p className="mt-2 max-w-xs text-[0.8rem] leading-relaxed text-app-muted">
                {txn.note}
              </p>
            </div>
            <Badge tone={statusTone[txn.status]} dot>
              {statusLabel[txn.status]}
            </Badge>
          </div>

          <div className="rounded-xl border border-app-border bg-app-raised p-4">
            <div className="flex items-start gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sage text-accent">
                <SparkleIcon size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.76rem] font-semibold text-app-ink">
                  Suggested category: {txn.category}
                </p>
                <p className="mt-0.5 text-[0.7rem] leading-relaxed text-app-muted">
                  Based on the merchant and the last six months of similar
                  entries. Confidence 96%.
                </p>
                {txn.status === "review" && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdate(txn.id, { status: "categorized" });
                      toast({
                        title: "Category accepted",
                        description: `${txn.merchant} is now categorized.`,
                      });
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-[0.72rem] font-medium text-accent hover:underline"
                  >
                    Accept suggestion
                    <ArrowRightIcon size={12} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <dl className="divide-y divide-app-border/70 text-[0.78rem]">
            {[
              { label: "Category", value: txn.category },
              { label: "Account", value: txn.account },
              { label: "Method", value: txn.method },
              { label: "Transaction ID", value: txn.id },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-app-muted">{row.label}</dt>
                <dd className="font-medium text-app-ink">{row.value}</dd>
              </div>
            ))}
          </dl>

          <label className="block">
            <span className="text-[0.72rem] font-medium text-app-muted">
              Change category
            </span>
            <select
              value={txn.category}
              onChange={(event) =>
                onUpdate(txn.id, {
                  category: event.target.value,
                  status: "categorized",
                })
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-app-border bg-app-raised px-3 text-[0.82rem] text-app-ink outline-none focus:border-accent/50"
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <div className="rounded-xl border border-dashed border-app-border-strong bg-app-raised/60 p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-app-sunken text-app-muted">
                <FileIcon size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.76rem] font-medium text-app-ink">
                  {txn.receipt ? "receipt-nov.pdf" : "No receipt attached"}
                </p>
                <p className="mt-0.5 text-[0.66rem] text-app-faint">
                  {txn.receipt
                    ? "84 KB · uploaded Nov 26"
                    : "Ask the client or attach a photo before close."}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  toast({
                    title: "Upload simulated",
                    description:
                      "File uploads are disabled in the demo workspace.",
                    tone: "info",
                  })
                }
                className="rounded-lg border border-app-border bg-app-surface px-2.5 py-1.5 text-[0.68rem] font-medium text-app-muted transition-colors hover:text-app-ink"
              >
                {txn.receipt ? "Replace" : "Attach"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-app-border pt-4">
            <button
              type="button"
              onClick={() => {
                onUpdate(txn.id, { status: "categorized" });
                toast({
                  title: "Transaction approved",
                  description: `${txn.merchant} is ready for reporting.`,
                });
              }}
              className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent px-3 text-[0.76rem] font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              <CheckIcon size={14} />
              Approve
            </button>
            <button
              type="button"
              onClick={() =>
                toast({
                  title: "Flagged for follow-up",
                  description: "Dana will see this in the review queue.",
                  tone: "info",
                })
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-app-border px-3 text-[0.76rem] font-medium text-app-muted transition-colors hover:border-app-border-strong hover:text-app-ink"
            >
              Flag
            </button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
