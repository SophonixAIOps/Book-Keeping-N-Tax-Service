"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { CheckIcon, TrendUpIcon } from "@/components/icons";
import {
  GridIcon,
  ReceiptIcon,
  ReportIcon,
  ScaleIcon,
  SparkleIcon,
} from "@/components/app-icons";
import { Container } from "@/components/ui/container";
import { Heading, Text } from "@/components/ui/typography";
import { closeTasks } from "@/lib/demo-data";

const closePercent = Math.round(
  (closeTasks.filter((task) => task.done).length / closeTasks.length) * 100,
);

type TourId = "overview" | "transactions" | "reconcile" | "reports";

const tabs: {
  id: TourId;
  label: string;
  href: string;
  icon: (props: { className?: string; size?: number }) => ReactNode;
  title: string;
  body: string;
  points: string[];
}[] = [
  {
    id: "overview",
    label: "Overview",
    href: "/app",
    icon: GridIcon,
    title: "The whole month, on one screen.",
    body: "Cash, revenue, and profit update as the books do. The close checklist tells you what is actually left — not a wall of numbers.",
    points: [
      "Cash flow against spend, month by month",
      "A close checklist you can click through",
      "Plain-English notes on what changed",
    ],
  },
  {
    id: "transactions",
    label: "Transactions",
    href: "/app/transactions",
    icon: ReceiptIcon,
    title: "Every dollar, already sorted.",
    body: "The bank feed arrives categorized. Search it, filter it, bulk-approve it, and open any line to see the receipt behind it.",
    points: [
      "AI categories with a confidence score",
      "Bulk actions for the obvious ones",
      "Receipts and notes attached to the line",
    ],
  },
  {
    id: "reconcile",
    label: "Reconcile",
    href: "/app/reconcile",
    icon: ScaleIcon,
    title: "Month-end, without the dread.",
    body: "Match bank lines to ledger entries, or let auto-match take the easy ones. The demo rejects pairs whose amounts don't agree.",
    points: [
      "Click a bank line, then its match",
      "Auto-match with a visible progress state",
      "A clean, signed-off close at the end",
    ],
  },
  {
    id: "reports",
    label: "Reports",
    href: "/app/reports",
    icon: ReportIcon,
    title: "Statements a lender can read.",
    body: "Profit & loss and cash flow, ready to export. Every figure ties back to the ledger, and the margins explain themselves.",
    points: [
      "Monthly and quarterly views",
      "Export a clean CSV in one click",
      "Margin, runway, and spend insights",
    ],
  },
];

export function ProductTour() {
  const [active, setActive] = useState<TourId>("overview");
  const tab = tabs.find((item) => item.id === active) ?? tabs[0];

  return (
    <section
      id="product"
      className="section-md relative overflow-hidden border-t border-border bg-surface-muted/60"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(50% 50% at 78% 10%, color-mix(in oklab, var(--color-sage) 50%, transparent), transparent 70%)",
        }}
      />

      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="text-eyebrow uppercase text-ink-tertiary">
              The workspace
            </p>
            <Heading as="h2" variant="h2" className="mt-3">
              A real demo, not a slideshow.
            </Heading>
            <Text className="mt-4" tone="secondary" measure>
              Four screens, one fictional studio, and every control wired up.
              Switch tabs here, then open the live demo and try the same things
              yourself.
            </Text>
          </div>

          <Link
            href="/app"
            className="group inline-flex shrink-0 items-center gap-2 text-[0.82rem] font-medium text-accent transition-colors hover:text-accent-hover"
          >
            Open the full workspace
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Demo screens"
          className="mt-9 flex flex-wrap gap-2"
        >
          {tabs.map((item) => {
            const Icon = item.icon;
            const selected = item.id === active;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`tour-panel-${item.id}`}
                onClick={() => setActive(item.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[0.78rem] font-medium transition-[background-color,border-color,color,translate] duration-200 active:translate-y-px",
                  selected
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-surface/70 text-ink-secondary hover:border-border-strong hover:text-ink",
                )}
              >
                <Icon size={15} />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Preview */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-raised">
              <div className="flex items-center gap-3 border-b border-border bg-surface-muted/70 px-4 py-2.5">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="size-2 rounded-full bg-border-strong" />
                  <span className="size-2 rounded-full bg-border-strong" />
                  <span className="size-2 rounded-full bg-border-strong" />
                </span>
                <span className="mx-auto rounded-md border border-border bg-surface px-3 py-1 text-[0.6rem] text-ink-tertiary">
                  app.clearledger.example{tab.href === "/app" ? "" : tab.href.slice(4)}
                </span>
                <span className="hidden items-center gap-1 text-[0.58rem] text-positive sm:flex">
                  <span className="size-1.5 rounded-full bg-positive" />
                  Sample
                </span>
              </div>

              <div
                key={active}
                id={`tour-panel-${active}`}
                role="tabpanel"
                className="fade-up-soft grid min-h-[330px] grid-cols-[52px_1fr] sm:min-h-[360px]"
              >
                {/* Mini rail */}
                <div className="flex flex-col items-center gap-2 border-r border-app-border bg-rail py-4">
                  <span className="mb-2 flex size-7 items-center justify-center rounded-md bg-accent text-[0.5rem] font-semibold text-accent-foreground">
                    CL
                  </span>
                  {tabs.map((item) => {
                    const Icon = item.icon;
                    return (
                      <span
                        key={item.id}
                        className={cn(
                          "flex size-7 items-center justify-center rounded-md",
                          item.id === active
                            ? "bg-white/12 text-rail-ink"
                            : "text-rail-muted",
                        )}
                      >
                        <Icon size={13} />
                      </span>
                    );
                  })}
                </div>

                <div className="min-w-0 bg-app-canvas p-4 sm:p-5">
                  <Preview id={active} />
                </div>
              </div>
            </div>
          </div>

          {/* Copy */}
          <div className="lg:col-span-5 lg:pl-2">
            <div key={active} className="fade-up-soft">
              <p className="text-eyebrow uppercase text-ink-tertiary">
                {tab.label}
              </p>
              <h3 className="mt-2 font-serif text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-[1.1] tracking-[-0.02em] text-ink">
                {tab.title}
              </h3>
              <p className="mt-3 text-[0.92rem] leading-relaxed text-ink-secondary">
                {tab.body}
              </p>

              <ul className="mt-6 space-y-3">
                {tab.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-[0.85rem] text-ink-secondary"
                  >
                    <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                      <CheckIcon className="size-2.5" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>

              <Link
                href={tab.href}
                className="group mt-7 inline-flex items-center gap-2 rounded-md border border-border-strong bg-surface px-4 py-2.5 text-[0.8rem] font-medium text-ink transition-[border-color,background-color,translate] hover:border-ink hover:bg-surface-muted active:translate-y-px"
              >
                Try {tab.label.toLowerCase()} yourself
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>

              <p className="mt-5 flex items-center gap-1.5 text-[0.7rem] text-ink-tertiary">
                <SparkleIcon size={12} className="text-amber" />
                All data is fictional and clearly labelled in the workspace.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------
   PREVIEWS
   ------------------------------------------------------------------------- */

function Preview({ id }: { id: TourId }) {
  if (id === "transactions") return <TransactionsPreview />;
  if (id === "reconcile") return <ReconcilePreview />;
  if (id === "reports") return <ReportsPreview />;
  return <OverviewPreview />;
}

function OverviewPreview() {
  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-app-faint">
            Good morning, Maya
          </p>
          <p className="mt-1 font-serif text-[1.15rem] leading-none text-app-ink">
            November is {closePercent}% closed.
          </p>
        </div>
        <span className="rounded-full bg-positive/10 px-2 py-1 text-[0.55rem] font-medium text-positive">
          On track
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          ["Cash", "$128,450"],
          ["Revenue", "$84,240"],
          ["Net", "$52,420"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-app-border bg-app-surface px-2.5 py-2"
          >
            <p className="text-[0.48rem] uppercase tracking-[0.08em] text-app-faint">
              {label}
            </p>
            <p className="mt-1 text-[0.72rem] font-semibold tabular-nums text-app-ink">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-app-border bg-app-surface p-3">
        <div className="flex items-center justify-between">
          <p className="text-[0.58rem] font-medium text-app-ink">Cash flow</p>
          <p className="flex items-center gap-1 text-[0.5rem] text-positive">
            <TrendUpIcon className="size-2.5" /> +12.4%
          </p>
        </div>
        <div className="mt-3 flex h-[70px] items-end gap-1.5">
          {[38, 44, 41, 52, 49, 58, 55, 66, 62, 74, 71, 86].map(
            (height, index) => (
              <span
                key={index}
                className="chart-bar w-full rounded-sm"
                style={{
                  height: `${height}%`,
                  background:
                    index === 11
                      ? "var(--color-accent)"
                      : "color-mix(in oklab, var(--color-accent) 20%, transparent)",
                  ["--bar-i" as string]: index,
                }}
              />
            ),
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        {[
          ["Reconcile bank accounts", "2 accounts · 6 lines left", false],
          ["Review payroll journal", "2 runs · posted", true],
          ["Owner review & sign-off", "Maya signs the close", false],
        ].map(([label, detail, done]) => (
          <div
            key={label as string}
            className="flex items-center gap-2 rounded-md border border-app-border/70 bg-app-surface px-2.5 py-1.5"
          >
            <span
              className={cn(
                "flex size-3.5 items-center justify-center rounded-full border",
                done
                  ? "border-positive/30 bg-positive/10 text-positive"
                  : "border-app-border text-app-faint",
              )}
            >
              {done ? (
                <CheckIcon className="size-2" />
              ) : (
                <span className="size-1 rounded-full bg-current" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.56rem] font-medium text-app-ink">
                {label}
              </span>
              <span className="block truncate text-[0.48rem] text-app-faint">
                {detail}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TransactionsPreview() {
  const rows = [
    ["Stripe payout", "Income", "+$12,400", true],
    ["Adobe Creative Cloud", "Software", "−$329.94", true],
    ["Alaska Airlines", "Travel", "−$486.20", false],
    ["Gusto payroll", "Payroll", "−$6,040", true],
    ["Fieldwork Coffee", "Meals", "−$84.60", false],
    ["Cascade Web Co.", "Income", "+$9,400", true],
  ] as const;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-[0.78rem] font-semibold text-app-ink">Transactions</p>
        <span className="rounded-md bg-accent px-2 py-1 text-[0.5rem] font-medium text-accent-foreground">
          + New
        </span>
      </div>
      <div className="flex items-center gap-2 rounded-md border border-app-border bg-app-surface px-2.5 py-1.5 text-[0.55rem] text-app-faint">
        <span className="size-2 rounded-full border border-app-border-strong" />
        Search merchants, notes, amounts…
        <span className="ml-auto rounded border border-app-border px-1 py-0.5 text-[0.45rem]">
          ⌘K
        </span>
      </div>
      <div className="overflow-hidden rounded-lg border border-app-border bg-app-surface">
        {rows.map(([name, category, amount, matched]) => (
          <div
            key={name}
            className="flex items-center gap-2 border-b border-app-border/60 px-2.5 py-2 last:border-0"
          >
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-md text-[0.45rem] font-semibold text-white",
                amount.startsWith("+") ? "bg-positive" : "bg-app-faint",
              )}
            >
              {name.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[0.56rem] font-medium text-app-ink">
                {name}
              </span>
              <span className="block truncate text-[0.48rem] text-app-faint">
                {category} · Nov 26
              </span>
            </span>
            <span
              className={cn(
                "text-[0.55rem] font-semibold tabular-nums",
                amount.startsWith("+") ? "text-positive" : "text-app-ink",
              )}
            >
              {amount}
            </span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[0.42rem] font-medium",
                matched
                  ? "bg-positive/10 text-positive"
                  : "bg-amber/10 text-amber",
              )}
            >
              {matched ? "Matched" : "Review"}
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between rounded-lg border border-amber/25 bg-amber/[0.06] px-2.5 py-2">
        <p className="text-[0.52rem] text-app-muted">
          2 selected · categorize in bulk
        </p>
        <span className="rounded bg-amber px-1.5 py-0.5 text-[0.45rem] font-medium text-white">
          Apply
        </span>
      </div>
    </div>
  );
}

function ReconcilePreview() {
  const rows = [
    ["STRIPE TRANSFER 8841", "+$12,400", true],
    ["ADOBE *CREATIVE CLOUD", "−$329.94", true],
    ["ALASKA AIR 0271", "−$486.20", false],
    ["GUSTO PAYROLL 1182", "−$6,040", true],
  ] as const;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-app-faint">
            November close
          </p>
          <p className="mt-1 font-serif text-[1.1rem] leading-none text-app-ink">
            Reconcile the bank.
          </p>
        </div>
        <span className="rounded-full border border-positive/25 bg-positive/10 px-2 py-1 text-[0.5rem] font-medium text-positive">
          4 of 6 matched
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-app-sunken">
        <span className="block h-full w-2/3 rounded-full bg-positive" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="overflow-hidden rounded-lg border border-app-border bg-app-surface">
          <p className="border-b border-app-border bg-app-raised px-2 py-1.5 text-[0.5rem] font-semibold uppercase tracking-[0.08em] text-app-faint">
            Bank feed
          </p>
          {rows.map(([name, amount, matched]) => (
            <div
              key={name}
              className={cn(
                "flex items-center gap-1.5 border-b border-app-border/50 px-2 py-1.5 last:border-0",
                matched && "bg-positive/[0.04]",
              )}
            >
              <span
                className={cn(
                  "flex size-3.5 shrink-0 items-center justify-center rounded-full border",
                  matched
                    ? "border-positive/30 bg-positive/10 text-positive"
                    : "border-app-border text-app-faint",
                )}
              >
                {matched ? (
                  <CheckIcon className="size-2" />
                ) : (
                  <span className="size-1 rounded-full bg-current" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-[0.46rem] text-app-ink">
                {name}
              </span>
              <span className="shrink-0 text-[0.46rem] font-medium tabular-nums text-app-muted">
                {amount}
              </span>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-lg border border-app-border bg-app-surface">
          <p className="border-b border-app-border bg-app-raised px-2 py-1.5 text-[0.5rem] font-semibold uppercase tracking-[0.08em] text-app-faint">
            Ledger
          </p>
          {[
            ["Invoice #1184 · Meridian", "+$12,400"],
            ["Adobe · 6 seats", "−$329.94"],
            ["Alaska · SFO → PDX", "−$486.20"],
            ["Payroll · 4 employees", "−$6,040"],
          ].map(([name, amount], index) => (
            <div
              key={name}
              className={cn(
                "flex items-center gap-1.5 border-b border-app-border/50 px-2 py-1.5 last:border-0",
                index !== 2 && "bg-positive/[0.04]",
              )}
            >
              <span
                className={cn(
                  "flex size-3.5 shrink-0 items-center justify-center rounded-full border",
                  index !== 2
                    ? "border-positive/30 bg-positive/10 text-positive"
                    : "border-sky/30 bg-sky/10 text-sky",
                )}
              >
                {index !== 2 ? (
                  <CheckIcon className="size-2" />
                ) : (
                  <span className="size-1 rounded-full bg-current" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-[0.46rem] text-app-ink">
                {name}
              </span>
              <span className="shrink-0 text-[0.46rem] font-medium tabular-nums text-app-muted">
                {amount}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="rounded-md border border-sky/20 bg-sky/[0.06] px-2.5 py-1.5 text-[0.5rem] text-app-muted">
        Click a bank line, then its ledger entry. Amounts must agree.
      </p>
    </div>
  );
}

function ReportsPreview() {
  const rows = [
    ["Revenue", "$84,240", 100],
    ["Cost of services", "−$9,800", 12],
    ["Gross profit", "$74,440", 88],
    ["Payroll", "−$12,080", 14],
    ["Software", "−$5,090", 6],
    ["Rent", "−$3,820", 5],
    ["Net profit", "$52,420", 62],
  ] as const;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-app-faint">
            November 2026
          </p>
          <p className="mt-1 font-serif text-[1.1rem] leading-none text-app-ink">
            Profit &amp; loss
          </p>
        </div>
        <span className="rounded-md border border-app-border bg-app-surface px-2 py-1 text-[0.5rem] font-medium text-app-ink">
          Export CSV
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border border-app-border bg-app-surface">
        {rows.map(([label, amount, width], index) => {
          const strong = label === "Net profit" || label === "Gross profit";
          return (
            <div
              key={label}
              className={cn(
                "border-b border-app-border/60 px-2.5 py-1.5 last:border-0",
                strong && "bg-app-sunken/40",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-[0.52rem]",
                    strong ? "font-semibold text-app-ink" : "text-app-muted",
                  )}
                >
                  {label}
                </span>
                <span
                  className={cn(
                    "text-[0.52rem] font-medium tabular-nums",
                    strong ? "text-app-ink" : "text-app-muted",
                  )}
                >
                  {amount}
                </span>
              </div>
              <div className="mt-1 h-[3px] w-full overflow-hidden rounded-full bg-app-sunken">
                <span
                  className={cn(
                    "chart-bar block h-full rounded-full",
                    index === rows.length - 1
                      ? "bg-accent"
                      : amount.startsWith("−")
                        ? "bg-amber/60"
                        : "bg-positive/60",
                  )}
                  style={{
                    width: `${width}%`,
                    ["--bar-i" as string]: index,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          ["Gross margin", "88.4%"],
          ["Operating", "60.1%"],
          ["Runway", "7.2 mo"],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-lg border border-app-border bg-app-surface px-2 py-1.5"
          >
            <p className="text-[0.44rem] uppercase tracking-[0.06em] text-app-faint">
              {label}
            </p>
            <p className="mt-0.5 text-[0.62rem] font-semibold text-app-ink">
              {value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
