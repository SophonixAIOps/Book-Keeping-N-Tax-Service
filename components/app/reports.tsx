"use client";

import { useMemo, useState } from "react";
import { ViewTransition } from "react";
import { cn } from "@/lib/cn";
import { CheckCircleIcon, CheckIcon, CloseIcon } from "@/components/icons";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  DownloadIcon,
  FileIcon,
  SparkleIcon,
} from "@/components/app-icons";
import {
  Badge,
  Card,
  CardHeader,
  MiniBars,
  Segmented,
  formatCurrency,
  useToast,
} from "@/components/app/ui";
import {
  cashFlow,
  cashFlowReport,
  reportInsights,
  reportRows,
  workspace,
} from "@/lib/demo-data";

type Scope = "month" | "quarter";
type View = "pnl" | "cash";

const scopes: { id: Scope; label: string; note: string }[] = [
  { id: "month", label: "November", note: "Nov 1 – Nov 30, 2026" },
  { id: "quarter", label: "Q4", note: "Oct 1 – Dec 31, 2026" },
];

const views: { id: View; label: string }[] = [
  { id: "pnl", label: "Profit & loss" },
  { id: "cash", label: "Cash flow" },
];

const rowTone: Record<string, string> = {
  positive: "bg-positive",
  negative: "bg-amber",
  subtotal: "bg-sky",
  total: "bg-accent",
};

export function ReportsPage() {
  const [scope, setScope] = useState<Scope>("month");
  const [view, setView] = useState<View>("pnl");
  const [approved, setApproved] = useState(false);
  const toast = useToast();

  const revenue = reportRows.find((row) => row.label === "Revenue")?.[scope] ?? 0;
  const rows = useMemo(
    () => reportRows.map((row) => ({ ...row, value: row[scope] })),
    [scope],
  );
  const max = Math.max(...rows.map((row) => Math.abs(row.value)));
  const cashRows = useMemo(
    () => cashFlowReport.map((row) => ({ ...row, value: row[scope] })),
    [scope],
  );
  const cashMax = Math.max(...cashRows.map((row) => Math.abs(row.value)));

  const exportCsv = () => {
    const header = ["Line item", scope === "month" ? "November 2026" : "Q4 2026"];
    const body = rows.map((row) => [row.label, row.value.toFixed(2)]);
    const csv = [header, ...body]
      .map((line) => line.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `clearledger-${scope === "month" ? "nov-2026" : "q4-2026"}-sample.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    toast({
      title: "Report exported",
      description: "A sample CSV downloaded to your device. No real financial data is included.",
      tone: "success",
    });
  };

  const toggleApproval = () => {
    if (approved) {
      setApproved(false);
      toast({
        title: "Report reopened",
        description: "The close is back in draft so edits can be made.",
        tone: "info",
      });
      return;
    }
    setApproved(true);
    toast({
      title: "Report approved",
      description: "November is signed off in the demo. Dana and ClearLedger were notified.",
      tone: "success",
    });
  };

  return (
    <ViewTransition enter="app-page" exit="app-page">
      <div className="space-y-6">
        {/* ---------------------------------------------------------------
            HEADER
            --------------------------------------------------------------- */}
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="fade-up-soft">
            <p className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-app-faint">
              <span className="size-1.5 rounded-full bg-accent" />
              {workspace.name} · {workspace.fiscalYear}
            </p>
            <h1 className="mt-2 font-serif text-[clamp(1.9rem,1.4rem+1.4vw,2.5rem)] leading-[1.1] tracking-[-0.02em] text-app-ink">
              Reports that explain themselves.
            </h1>
            <p className="mt-2 max-w-xl text-[0.86rem] leading-relaxed text-app-muted">
              A clean profit &amp; loss and cash-flow view, ready to hand to a
              lender or read over coffee. Every number ties back to the ledger.
            </p>
          </div>

          <div
            className="flex flex-col items-start gap-2 fade-up-soft xl:items-end"
            style={{ ["--delay" as string]: "90ms" }}
          >
            <Badge tone={approved ? "positive" : "amber"} dot>
              {approved ? "Approved" : "Draft · awaiting sign-off"}
            </Badge>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-app-border-strong bg-app-surface px-3.5 text-[0.78rem] font-medium text-app-ink transition-colors hover:bg-app-sunken"
              >
                <DownloadIcon size={14} />
                Export CSV
              </button>
              <button
                type="button"
                onClick={toggleApproval}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[0.78rem] font-medium shadow-[0_1px_2px_rgb(23_32_27_/_0.12)] transition-[background-color,translate] active:translate-y-px",
                  approved
                    ? "border border-app-border-strong bg-app-surface text-app-ink hover:bg-app-sunken"
                    : "bg-accent text-accent-foreground hover:bg-accent-hover",
                )}
              >
                {approved ? <CloseIcon size={14} /> : <CheckIcon size={14} />}
                {approved ? "Reopen report" : "Approve report"}
              </button>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------
            CONTROLS
            --------------------------------------------------------------- */}
        <Card
          className="fade-up-soft flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
          style={{ ["--delay" as string]: "120ms" }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Segmented
              options={scopes.map((item) => ({ id: item.id, label: item.label }))}
              value={scope}
              onChange={setScope}
              label="Report period"
              size="sm"
            />
            <span className="text-[0.72rem] text-app-faint">
              {scopes.find((item) => item.id === scope)?.note}
            </span>
          </div>

          <div
            className="inline-flex rounded-lg border border-app-border bg-app-sunken/60 p-1"
            role="tablist"
            aria-label="Report view"
          >
            {views.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={view === item.id}
                onClick={() => setView(item.id)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-[0.75rem] font-medium transition-all",
                  view === item.id
                    ? "bg-app-surface text-app-ink shadow-[0_1px_2px_rgb(23_32_27_/_0.08)]"
                    : "text-app-muted hover:text-app-ink",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </Card>

        {/* ---------------------------------------------------------------
            INSIGHT TILES
            --------------------------------------------------------------- */}
        <div className="grid gap-4 sm:grid-cols-3">
          {reportInsights.map((insight, index) => (
            <Card
              key={insight.label}
              hover
              className="fade-up-soft group p-5"
              style={{ ["--delay" as string]: `${160 + index * 60}ms` }}
            >
              <div className="flex items-start justify-between">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-app-faint">
                  {insight.label}
                </p>
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full",
                    insight.tone === "positive"
                      ? "bg-positive/10 text-positive"
                      : "bg-app-sunken text-app-muted",
                  )}
                >
                  {insight.tone === "positive" ? (
                    <ArrowUpRightIcon size={13} />
                  ) : (
                    <FileIcon size={13} />
                  )}
                </span>
              </div>
              <p className="mt-3 font-serif text-[1.7rem] leading-none tracking-[-0.02em] text-app-ink">
                {insight.value}
              </p>
              <p className="mt-2 text-[0.72rem] text-app-muted">{insight.note}</p>
            </Card>
          ))}
        </div>

        {/* ---------------------------------------------------------------
            STATEMENT + SIDEBAR
            --------------------------------------------------------------- */}
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="fade-up-soft overflow-hidden lg:col-span-8">
            <CardHeader
              title={view === "pnl" ? "Profit & loss" : "Cash flow statement"}
              description={
                view === "pnl"
                  ? `${scopes.find((item) => item.id === scope)?.note} · accrual basis`
                  : `${scopes.find((item) => item.id === scope)?.note} · cash basis`
              }
              action={
                <Badge tone="neutral">
                  {scope === "month" ? "Nov 2026" : "Q4 2026"}
                </Badge>
              }
            />

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse">
                <thead>
                  <tr className="border-y border-app-border bg-app-sunken/40 text-[0.64rem] uppercase tracking-[0.1em] text-app-faint">
                    <th className="px-5 py-2 text-left font-semibold">
                      {view === "pnl" ? "Line item" : "Movement"}
                    </th>
                    <th className="hidden px-3 py-2 text-left font-semibold sm:table-cell">
                      {view === "pnl" ? "% of revenue" : "Share"}
                    </th>
                    <th className="px-5 py-2 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {(view === "pnl" ? rows : cashRows).map((row, index) => {
                    const isPnl = view === "pnl";
                    const value = row.value;
                    const share = isPnl
                      ? revenue === 0
                        ? 0
                        : (value / revenue) * 100
                      : (Math.abs(value) / cashMax) * 100;
                    const width = (Math.abs(value) / (isPnl ? max : cashMax)) * 100;
                    const kind: string = isPnl
                      ? "kind" in row
                        ? String(row.kind)
                        : "negative"
                      : value >= 0
                        ? "positive"
                        : "negative";
                    const strong = isPnl && (kind === "subtotal" || kind === "total");

                    return (
                      <tr
                        key={`${scope}-${view}-${row.label}`}
                        className={cn(
                          "border-b border-app-border/60 text-[0.8rem] last:border-0",
                          strong && "bg-app-sunken/30",
                        )}
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "truncate",
                                strong
                                  ? "font-semibold text-app-ink"
                                  : "text-app-muted",
                              )}
                            >
                              {row.label}
                            </span>
                            {isPnl && kind === "total" && (
                              <Badge tone="sage" className="hidden sm:inline-flex">
                                Bottom line
                              </Badge>
                            )}
                          </div>
                          <div className="mt-1.5 h-1 w-full max-w-[180px] overflow-hidden rounded-full bg-app-sunken">
                            <span
                              className={cn(
                                "chart-bar block h-full rounded-full",
                                rowTone[kind] ?? "bg-accent",
                              )}
                              style={{
                                width: `${Math.max(3, width)}%`,
                                ["--bar-i" as string]: index,
                                opacity: strong ? 0.95 : 0.55,
                              }}
                            />
                          </div>
                        </td>
                        <td className="hidden px-3 py-3 text-[0.72rem] tabular-nums text-app-faint sm:table-cell">
                          {isPnl
                            ? `${share.toFixed(1)}%`
                            : `${share.toFixed(0)}%`}
                        </td>
                        <td
                          className={cn(
                            "px-5 py-3 text-right tabular-nums",
                            strong
                              ? "font-semibold text-app-ink"
                              : "font-medium text-app-muted",
                            isPnl && kind === "positive" && "text-positive",
                          )}
                        >
                          {formatCurrency(value, { signed: value > 0 && !isPnl })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-app-border px-5 py-3.5">
              <p className="text-[0.68rem] text-app-faint">
                Illustrative sample · not a filed statement
              </p>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new Event("cl:ask-ai"))
                }
                className="group inline-flex items-center gap-1 text-[0.72rem] font-medium text-accent transition-colors hover:text-accent-hover"
              >
                <SparkleIcon size={12} />
                Ask about this report
                <ArrowRightIcon
                  size={12}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </button>
            </div>
          </Card>

          {/* SIDEBAR */}
          <div className="space-y-4 lg:col-span-4">
            <Card
              className="fade-up-soft p-5"
              style={{ ["--delay" as string]: "260ms" }}
            >
              <CardHeader
                title={
                  <span className="flex items-center gap-2">
                    Revenue trend
                    <Badge tone="sage">+8.2%</Badge>
                  </span>
                }
                description="Last 6 months, from the ledger"
                className="px-0 pt-0"
              />
              <div className="mt-5">
                <MiniBars
                  data={cashFlow.slice(-6).map((point) => point.revenue)}
                  className="h-20 gap-1.5 [&>span]:bg-accent/30"
                />
                <div className="mt-2 flex justify-between text-[0.62rem] text-app-faint">
                  {cashFlow.slice(-6).map((point) => (
                    <span key={point.month} className="w-6 text-center">
                      {point.month}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-app-border pt-4">
                <div>
                  <p className="text-[0.64rem] uppercase tracking-[0.1em] text-app-faint">
                    November
                  </p>
                  <p className="mt-1 text-[0.9rem] font-semibold tabular-nums text-app-ink">
                    {formatCurrency(84240)}
                  </p>
                </div>
                <div>
                  <p className="text-[0.64rem] uppercase tracking-[0.1em] text-app-faint">
                    Best month
                  </p>
                  <p className="mt-1 text-[0.9rem] font-semibold tabular-nums text-app-ink">
                    {formatCurrency(84240)}
                  </p>
                </div>
              </div>
            </Card>

            <Card
              className="fade-up-soft overflow-hidden"
              style={{ ["--delay" as string]: "320ms" }}
            >
              <CardHeader
                title="Report readiness"
                description="November 2026"
                action={
                  <Badge tone={approved ? "positive" : "amber"}>
                    {approved ? "Signed off" : "2 left"}
                  </Badge>
                }
              />
              <ul className="mt-4 px-5 pb-5">
                {[
                  { label: "Ledger posted", done: true },
                  { label: "Bank activity imported", done: true },
                  { label: "Adjusting entries", done: true },
                  { label: "Profit & loss review", done: approved },
                  { label: "Owner sign-off", done: approved },
                ].map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2.5 border-b border-app-border/60 py-2.5 text-[0.76rem] last:border-0"
                  >
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full border",
                        item.done
                          ? "border-positive/30 bg-positive/10 text-positive"
                          : "border-app-border bg-app-sunken text-app-faint",
                      )}
                    >
                      {item.done ? (
                        <CheckIcon size={11} />
                      ) : (
                        <span className="size-1.5 rounded-full bg-current" />
                      )}
                    </span>
                    <span
                      className={cn(
                        "flex-1",
                        item.done ? "text-app-muted" : "text-app-ink",
                      )}
                    >
                      {item.label}
                    </span>
                    {item.done && (
                      <span className="text-[0.62rem] text-app-faint">Done</span>
                    )}
                  </li>
                ))}
              </ul>
            </Card>

            <div
              className="fade-up-soft flex items-start gap-3 rounded-xl border border-accent-border/60 bg-sage/30 px-4 py-3.5"
              style={{ ["--delay" as string]: "380ms" }}
            >
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-app-surface text-accent">
                <CheckCircleIcon size={16} />
              </span>
              <div>
                <p className="text-[0.78rem] font-semibold text-app-ink">
                  Ready for your lender?
                </p>
                <p className="mt-1 text-[0.72rem] leading-relaxed text-app-muted">
                  The demo report exports as a clean CSV. In the real product
                  you can also send a branded PDF straight from this page.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------
            FOOTNOTE
            --------------------------------------------------------------- */}
        <div className="fade-up-soft flex flex-wrap items-center justify-between gap-3 rounded-xl border border-app-border bg-app-surface/60 px-4 py-3">
          <p className="text-[0.72rem] text-app-muted">
            <span className="font-medium text-app-ink">Sample workspace.</span>{" "}
            {workspace.name} is fictional. Figures are illustrative and do not
            represent a real business.
          </p>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 text-[0.72rem] font-medium text-accent transition-opacity hover:opacity-75"
          >
            <DownloadIcon size={12} />
            Download the sample
          </button>
        </div>
      </div>
    </ViewTransition>
  );
}
