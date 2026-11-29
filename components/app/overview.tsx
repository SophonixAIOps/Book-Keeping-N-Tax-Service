"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ViewTransition } from "react";
import { cn } from "@/lib/cn";
import {
  CheckIcon,
  CheckCircleIcon,
  CloseIcon,
  TrendUpIcon,
} from "@/components/icons";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ClockIcon,
  PlusIcon,
  ReceiptIcon,
  SparkleIcon,
  WalletIcon,
  AlertIcon,
} from "@/components/app-icons";
import {
  AnimatedNumber,
  AreaChart,
  Avatar,
  Badge,
  Card,
  CardHeader,
  Delta,
  Donut,
  ProgressRing,
  Segmented,
  Sparkline,
  formatCurrency,
  useToast,
} from "@/components/app/ui";
import { AddTransactionModal } from "@/components/app/add-transaction";
import {
  activity,
  cashFlow,
  closeTasks,
  expenseSplit,
  insights as baseInsights,
  invoices,
  kpisByPeriod,
  periods,
  transactions as baseTransactions,
  workspace,
  type Period,
  type Txn,
} from "@/lib/demo-data";

const statusLabel: Record<string, string> = {
  matched: "Matched",
  categorized: "Categorized",
  review: "Needs review",
};

export function OverviewPage() {
  const [period, setPeriod] = useState<Period>("month");
  const [tasks, setTasks] = useState(closeTasks);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [extra, setExtra] = useState<Txn[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const toast = useToast();

  const kpis = kpisByPeriod[period];
  const chartData = useMemo(() => {
    if (period === "month") return cashFlow.slice(-6);
    if (period === "last") return cashFlow.slice(-7, -1);
    return cashFlow;
  }, [period]);

  const done = tasks.filter((task) => task.done).length;
  const percent = Math.round((done / tasks.length) * 100);
  const insights = baseInsights.filter((item) => !dismissed.includes(item.id));
  const recent = [...extra, ...baseTransactions].slice(0, 5);

  const average = (key: "revenue" | "expenses") =>
    Math.round(chartData.reduce((total, point) => total + point[key], 0) / chartData.length);

  const askAi = () => window.dispatchEvent(new Event("cl:ask-ai"));

  return (
    <ViewTransition enter="app-page" exit="app-page">
      <div className="space-y-6">
        {/* ---------------------------------------------------------------
            HEADER
            --------------------------------------------------------------- */}
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="fade-up-soft">
            <p className="flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-app-faint">
              <span className="size-1.5 rounded-full bg-positive" />
              Friday, November 27 · Updated 2 minutes ago
            </p>
            <h1 className="mt-2 font-serif text-[clamp(1.9rem,1.4rem+1.4vw,2.5rem)] leading-[1.1] tracking-[-0.02em] text-app-ink">
              Good morning, Maya.
            </h1>
            <p className="mt-2 max-w-xl text-[0.86rem] leading-relaxed text-app-muted">
              Here is where {workspace.name} stands this month — and the three
              things worth your attention before the November close.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 fade-up-soft" style={{ ["--delay" as string]: "90ms" }}>
            <Segmented
              options={periods.map((item) => ({ id: item.id, label: item.label }))}
              value={period}
              onChange={setPeriod}
              label="Reporting period"
            />
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-[0.78rem] font-medium text-accent-foreground shadow-[0_1px_2px_rgb(23_32_27_/_0.12)] transition-[background-color,translate] hover:bg-accent-hover active:translate-y-px"
            >
              <PlusIcon size={15} />
              New transaction
            </button>
          </div>
        </div>

        {/* ---------------------------------------------------------------
            DEMO NOTICE
            --------------------------------------------------------------- */}
        <div className="fade-up-soft flex flex-col gap-3 rounded-xl border border-amber/20 bg-amber/[0.06] px-4 py-3 sm:flex-row sm:items-center sm:justify-between" style={{ ["--delay" as string]: "120ms" }}>
          <p className="flex items-start gap-2 text-[0.76rem] leading-relaxed text-app-muted">
            <SparkleIcon size={15} className="mt-0.5 shrink-0 text-amber" />
            <span>
              <span className="font-medium text-app-ink">You are in the live demo.</span>{" "}
              Every figure, client and transaction is sample data — nothing here
              is connected to a real bank or filing system.
            </span>
          </p>
          <button
            type="button"
            onClick={askAi}
            className="inline-flex shrink-0 items-center gap-1.5 text-[0.74rem] font-medium text-amber transition-opacity hover:opacity-75"
          >
            Ask the demo assistant
            <ArrowUpRightIcon size={13} />
          </button>
        </div>

        {/* ---------------------------------------------------------------
            KPI CARDS
            --------------------------------------------------------------- */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi, index) => (
            <Card
              key={`${period}-${kpi.id}`}
              hover
              className="fade-up-soft group overflow-hidden p-5"
              style={{ ["--delay" as string]: `${150 + index * 60}ms` }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-10 size-28 rounded-full bg-sage/40 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
              />
              <div className="flex items-start justify-between gap-3">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-app-faint">
                  {kpi.label}
                </p>
                <span className="flex size-7 items-center justify-center rounded-lg bg-app-sunken text-app-muted">
                  {kpi.id === "cash" ? (
                    <WalletIcon size={14} />
                  ) : kpi.id === "revenue" ? (
                    <TrendUpIcon size={14} />
                  ) : kpi.id === "expenses" ? (
                    <ReceiptIcon size={14} />
                  ) : (
                    <SparkleIcon size={14} />
                  )}
                </span>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3">
                <AnimatedNumber
                  value={kpi.value}
                  className="font-serif text-[1.75rem] leading-none tracking-[-0.02em] text-app-ink"
                />
                <Sparkline
                  data={kpi.spark}
                  className="h-8 w-20 opacity-70 transition-opacity group-hover:opacity-100"
                />
              </div>

              <div className="mt-3.5 flex items-center gap-2">
                <Delta
                  value={kpi.delta}
                  good={kpi.id !== "expenses"}
                  className="rounded-full bg-app-sunken/80 px-1.5 py-0.5"
                />
                <span className="text-[0.68rem] text-app-faint">{kpi.deltaLabel}</span>
                <span className="ml-auto hidden text-[0.66rem] text-app-faint sm:block">
                  {kpi.hint}
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* ---------------------------------------------------------------
            CASH FLOW + CLOSE
            --------------------------------------------------------------- */}
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="fade-up-soft overflow-hidden lg:col-span-8" style={{ ["--delay" as string]: "380ms" }}>
            <CardHeader
              title="Cash flow"
              description={`Revenue against spend · ${periods.find((item) => item.id === period)?.note}`}
              action={
                <Link
                  href="/app/reports"
                  className="group inline-flex items-center gap-1 text-[0.72rem] font-medium text-accent transition-colors hover:text-accent-hover"
                >
                  Open report
                  <ArrowRightIcon
                    size={13}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              }
            />

            <div className="px-3 pb-4 pt-5 sm:px-5">
              <div className="mb-3 flex flex-wrap items-center gap-4 px-2">
                <span className="flex items-center gap-1.5 text-[0.7rem] text-app-muted">
                  <span className="size-2 rounded-full bg-accent" />
                  Revenue
                </span>
                <span className="flex items-center gap-1.5 text-[0.7rem] text-app-muted">
                  <span className="size-2 rounded-full bg-amber" />
                  Expenses
                </span>
                <span className="ml-auto rounded-full bg-app-sunken px-2 py-0.5 text-[0.64rem] font-medium text-app-muted">
                  {period === "quarter" ? "12 months" : "6 months"}
                </span>
              </div>

              <AreaChart data={chartData} height={240} />

              <div className="mt-5 grid gap-3 border-t border-app-border pt-4 sm:grid-cols-3">
                <div>
                  <p className="text-[0.66rem] uppercase tracking-[0.1em] text-app-faint">
                    Avg. revenue
                  </p>
                  <p className="mt-1 text-[0.9rem] font-semibold text-app-ink">
                    {formatCurrency(average("revenue"))}
                  </p>
                </div>
                <div>
                  <p className="text-[0.66rem] uppercase tracking-[0.1em] text-app-faint">
                    Avg. spend
                  </p>
                  <p className="mt-1 text-[0.9rem] font-semibold text-app-ink">
                    {formatCurrency(average("expenses"))}
                  </p>
                </div>
                <div>
                  <p className="text-[0.66rem] uppercase tracking-[0.1em] text-app-faint">
                    Net this period
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-[0.9rem] font-semibold text-positive">
                    {formatCurrency(kpis[3].value)}
                    <span className="rounded-full bg-positive/10 px-1.5 py-0.5 text-[0.62rem] font-medium">
                      {kpis[3].delta > 0 ? "+" : ""}
                      {kpis[3].delta}%
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card id="close" className="fade-up-soft flex flex-col lg:col-span-4" style={{ ["--delay" as string]: "440ms" }}>
            <CardHeader
              title="November close"
              description="5 steps · due Nov 30"
              action={<ProgressRing value={percent} size={46} stroke={5} />}
            />

            <ul className="mt-4 flex-1 px-3">
              {tasks.map((task) => (
                <li key={task.id}>
                  <button
                    type="button"
                    onClick={() =>
                      setTasks((current) =>
                        current.map((item) =>
                          item.id === task.id ? { ...item, done: !item.done } : item,
                        ),
                      )
                    }
                    className="group flex w-full items-start gap-3 rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-app-raised"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,scale] duration-200",
                        task.done
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-app-border-strong bg-app-surface text-transparent group-hover:border-accent/50",
                      )}
                    >
                      <CheckIcon size={12} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block text-[0.78rem] font-medium leading-snug transition-colors",
                          task.done ? "text-app-faint line-through" : "text-app-ink",
                        )}
                      >
                        {task.label}
                      </span>
                      <span className="mt-0.5 block text-[0.68rem] text-app-faint">
                        {task.detail} · {task.owner}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-auto border-t border-app-border px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.7rem] text-app-muted">
                  <span className="font-semibold text-app-ink">{done}</span> of{" "}
                  {tasks.length} complete
                </p>
                <Link
                  href="/app/reconcile"
                  className="group inline-flex items-center gap-1 text-[0.72rem] font-medium text-accent transition-colors hover:text-accent-hover"
                >
                  Reconcile now
                  <ArrowRightIcon
                    size={13}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
          </Card>
        </div>

        {/* ---------------------------------------------------------------
            SPENDING + RECENT + INSIGHTS
            --------------------------------------------------------------- */}
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="fade-up-soft p-5 lg:col-span-4" style={{ ["--delay" as string]: "500ms" }}>
            <CardHeader
              title="Where the money went"
              description="November spend by category"
              className="px-0 pt-0"
              action={<Badge tone="neutral">Nov</Badge>}
            />
            <div className="mt-5 flex flex-col items-center gap-6">
              <Donut
                segments={expenseSplit}
                centerLabel="Total spend"
                centerValue={formatCurrency(31820)}
                size={164}
              />
              <ul className="w-full flex-1 space-y-2.5">
                {expenseSplit.map((item) => (
                  <li key={item.label} className="flex items-center gap-2.5">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="flex-1 truncate text-[0.74rem] text-app-muted">
                      {item.label}
                    </span>
                    <span className="text-[0.72rem] font-medium tabular-nums text-app-ink">
                      {formatCurrency(item.value)}
                    </span>
                    <span className="w-7 text-right text-[0.64rem] tabular-nums text-app-faint">
                      {item.share}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card className="fade-up-soft overflow-hidden lg:col-span-5" style={{ ["--delay" as string]: "560ms" }}>
            <CardHeader
              title="Recent transactions"
              description={`${recent.filter((item) => item.status === "review").length} need review`}
              action={
                <Link
                  href="/app/transactions"
                  className="group inline-flex items-center gap-1 text-[0.72rem] font-medium text-accent transition-colors hover:text-accent-hover"
                >
                  View all
                  <ArrowRightIcon
                    size={13}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              }
            />
            <ul className="mt-3 px-3 pb-3">
              {recent.map((txn) => (
                <li key={txn.id}>
                  <Link
                    href="/app/transactions"
                    className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-app-raised"
                  >
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[0.66rem] font-semibold text-white"
                      style={{
                        backgroundColor:
                          txn.amount > 0 ? "#2e6b4f" : "#8b958e",
                      }}
                    >
                      {txn.merchant.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.78rem] font-medium text-app-ink">
                        {txn.merchant}
                      </span>
                      <span className="mt-0.5 block truncate text-[0.66rem] text-app-faint">
                        {txn.date} · {txn.category}
                      </span>
                    </span>
                    <span className="text-right">
                      <span
                        className={cn(
                          "block text-[0.78rem] font-semibold tabular-nums",
                          txn.amount > 0 ? "text-positive" : "text-app-ink",
                        )}
                      >
                        {formatCurrency(txn.amount, { signed: txn.amount > 0 })}
                      </span>
                      <span className="mt-0.5 flex items-center justify-end gap-1 text-[0.62rem] text-app-faint">
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            txn.status === "review"
                              ? "bg-amber"
                              : txn.status === "matched"
                                ? "bg-positive"
                                : "bg-sky",
                          )}
                        />
                        {statusLabel[txn.status]}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <div className="fade-up-soft space-y-3 lg:col-span-3" style={{ ["--delay" as string]: "620ms" }}>
            <div className="flex items-center justify-between px-1">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-app-faint">
                AI insights
              </p>
              <button
                type="button"
                onClick={askAi}
                className="inline-flex items-center gap-1 text-[0.68rem] font-medium text-accent transition-opacity hover:opacity-75"
              >
                <SparkleIcon size={12} />
                Ask
              </button>
            </div>

            {insights.length === 0 ? (
              <Card className="p-5 text-center">
                <p className="text-[0.78rem] font-medium text-app-ink">
                  All caught up
                </p>
                <p className="mt-1 text-[0.72rem] text-app-muted">
                  You have dismissed every insight for this period.
                </p>
                <button
                  type="button"
                  onClick={() => setDismissed([])}
                  className="mt-3 text-[0.72rem] font-medium text-accent hover:underline"
                >
                  Restore insights
                </button>
              </Card>
            ) : (
              insights.map((insight, index) => (
                <Card
                  key={insight.id}
                  className="group relative overflow-hidden p-4 fade-up-soft"
                  style={{ ["--delay" as string]: `${660 + index * 60}ms` }}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md",
                        insight.kind === "warning"
                          ? "bg-amber/10 text-amber"
                          : insight.kind === "opportunity"
                            ? "bg-sky/10 text-sky"
                            : "bg-sage text-accent",
                      )}
                    >
                      {insight.kind === "warning" ? (
                        <AlertIcon size={13} />
                      ) : insight.kind === "opportunity" ? (
                        <TrendUpIcon size={13} />
                      ) : (
                        <SparkleIcon size={13} />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="pr-5 text-[0.76rem] font-semibold leading-snug text-app-ink">
                        {insight.title}
                      </p>
                      <p className="mt-1 text-[0.7rem] leading-relaxed text-app-muted">
                        {insight.body}
                      </p>
                      <Link
                        href={insight.href}
                        className="mt-2 inline-flex items-center gap-1 text-[0.68rem] font-medium text-accent transition-opacity hover:opacity-75"
                      >
                        {insight.action}
                        <ArrowRightIcon size={11} />
                      </Link>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDismissed((current) => [...current, insight.id])
                    }
                    aria-label={`Dismiss insight: ${insight.title}`}
                    className="absolute right-2 top-2 rounded p-1 text-app-faint opacity-0 transition-opacity hover:bg-app-sunken hover:text-app-ink group-hover:opacity-100"
                  >
                    <CloseIcon size={13} />
                  </button>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* ---------------------------------------------------------------
            INVOICES + ACTIVITY
            --------------------------------------------------------------- */}
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="fade-up-soft overflow-hidden lg:col-span-7" style={{ ["--delay" as string]: "700ms" }}>
            <CardHeader
              title="Invoices"
              description="6 open or recently paid"
              action={
                <button
                  type="button"
                  onClick={() =>
                    toast({
                      title: "Reminder queued",
                      description:
                        "This is a demo — no email was actually sent.",
                      tone: "info",
                    })
                  }
                  className="text-[0.72rem] font-medium text-accent transition-opacity hover:opacity-75"
                >
                  Send reminders
                </button>
              }
            />
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[34rem] text-left">
                <thead>
                  <tr className="border-y border-app-border bg-app-raised/60 text-[0.62rem] uppercase tracking-[0.1em] text-app-faint">
                    <th className="px-5 py-2 font-semibold">Invoice</th>
                    <th className="px-3 py-2 font-semibold">Client</th>
                    <th className="px-3 py-2 font-semibold">Due</th>
                    <th className="px-3 py-2 text-right font-semibold">Amount</th>
                    <th className="px-5 py-2 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr
                      key={invoice.id}
                      className="border-b border-app-border/60 text-[0.76rem] transition-colors last:border-b-0 hover:bg-app-raised/60"
                    >
                      <td className="px-5 py-3 font-medium text-app-ink">
                        {invoice.id}
                      </td>
                      <td className="px-3 py-3 text-app-muted">{invoice.client}</td>
                      <td className="px-3 py-3 text-app-muted">{invoice.due}</td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-app-ink">
                        {formatCurrency(invoice.amount)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Badge
                          tone={
                            invoice.status === "paid"
                              ? "positive"
                              : invoice.status === "overdue"
                                ? "clay"
                                : invoice.status === "draft"
                                  ? "neutral"
                                  : "amber"
                          }
                          dot
                        >
                          {invoice.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="fade-up-soft p-5 lg:col-span-5" style={{ ["--delay" as string]: "760ms" }}>
            <CardHeader
              title="Team activity"
              description="What changed in the workspace"
              className="px-0 pt-0"
              action={<ClockIcon size={16} className="text-app-faint" />}
            />
            <ol className="mt-5 space-y-4">
              {activity.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <Avatar initials={item.initials} tone={item.tone} size={28} />
                    <span className="mt-1 w-px flex-1 bg-app-border last:hidden" />
                  </div>
                  <div className="pb-1">
                    <p className="text-[0.74rem] leading-relaxed text-app-muted">
                      <span className="font-medium text-app-ink">{item.who}</span>{" "}
                      {item.what}
                    </p>
                    <p className="mt-0.5 text-[0.64rem] text-app-faint">
                      {item.when}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-app-border bg-app-raised px-3 py-2.5">
              <CheckCircleIcon size={15} className="text-positive" />
              <p className="text-[0.68rem] text-app-muted">
                Bank feed synced {workspace.lastSync} · 2 accounts
              </p>
            </div>
          </Card>
        </div>

        <AddTransactionModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          onAdd={(txn) => {
            setExtra((current) => [txn, ...current]);
            setAddOpen(false);
            toast({
              title: "Transaction added",
              description: `${txn.merchant} · ${formatCurrency(txn.amount, { signed: txn.amount > 0 })}`,
            });
          }}
        />
      </div>
    </ViewTransition>
  );
}
