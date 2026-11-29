"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ViewTransition } from "react";
import { cn } from "@/lib/cn";
import { CheckCircleIcon, CheckIcon, CloseIcon } from "@/components/icons";
import {
  AlertIcon,
  ArrowRightIcon,
  LinkIcon,
  SparkleIcon,
  SyncIcon,
} from "@/components/app-icons";
import {
  Badge,
  Card,
  CardHeader,
  EmptyState,
  ProgressBar,
  ProgressRing,
  formatCurrency,
  useToast,
} from "@/components/app/ui";
import {
  bankLines,
  ledgerLines,
  workspace,
  type BankLine,
  type LedgerLine,
} from "@/lib/demo-data";

const accounts = [
  { id: "checking", label: "Business checking", note: "•••• 4821", lines: bankLines.length },
  { id: "savings", label: "Business savings", note: "•••• 9074", lines: 0 },
] as const;

type AccountId = (typeof accounts)[number]["id"];

const initialMatches: Record<string, string> = {
  "B-901": "L-501",
  "B-902": "L-502",
};

function money(value: number) {
  return formatCurrency(value, {
    decimals: Math.abs(value) % 1 === 0 ? 0 : 2,
    signed: value > 0,
  });
}

export function ReconcilePage() {
  const [account, setAccount] = useState<AccountId>("checking");
  const [matched, setMatched] = useState<Record<string, string>>(initialMatches);
  const [selectedBank, setSelectedBank] = useState<string | null>(null);
  const [selectedLedger, setSelectedLedger] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [shake, setShake] = useState<string[]>([]);
  const timers = useRef<number[]>([]);
  const toast = useToast();

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const matchedLedger = useMemo(
    () => new Set(Object.values(matched)),
    [matched],
  );
  const matchedCount = Object.keys(matched).length;
  const total = bankLines.length;
  const percent = Math.round((matchedCount / total) * 100);
  const allMatched = matchedCount === total;

  const matchOf = (bankId: string) =>
    ledgerLines.find((line) => line.id === matched[bankId]);

  const clearSelection = () => {
    setSelectedBank(null);
    setSelectedLedger(null);
  };

  const attemptMatch = (bankId: string, ledgerId: string) => {
    const bank = bankLines.find((line) => line.id === bankId);
    const ledger = ledgerLines.find((line) => line.id === ledgerId);
    if (!bank || !ledger) return;

    if (bank.matchKey === ledger.matchKey) {
      setMatched((current) => ({ ...current, [bankId]: ledgerId }));
      clearSelection();
      toast({
        title: "Matched",
        description: `${bank.description} → ${ledger.account}`,
        tone: "success",
      });
      return;
    }

    setShake([bankId, ledgerId]);
    clearSelection();
    window.setTimeout(() => setShake([]), 600);
    toast({
      title: "Those two don't agree",
      description: `${bank.description} is ${money(bank.amount)}, but ${ledger.description} is ${money(ledger.amount)}. Try the line with the same amount.`,
      tone: "error",
    });
  };

  const selectBank = (line: BankLine) => {
    if (matched[line.id] || scanning) return;
    if (selectedBank === line.id) {
      setSelectedBank(null);
      return;
    }
    if (selectedLedger) {
      attemptMatch(line.id, selectedLedger);
      return;
    }
    setSelectedBank(line.id);
  };

  const selectLedger = (line: LedgerLine) => {
    if (matchedLedger.has(line.id) || scanning) return;
    if (selectedLedger === line.id) {
      setSelectedLedger(null);
      return;
    }
    if (selectedBank) {
      attemptMatch(selectedBank, line.id);
      return;
    }
    setSelectedLedger(line.id);
  };

  const autoMatch = () => {
    if (scanning) return;

    const pending = bankLines.filter(
      (line) =>
        !matched[line.id] &&
        ledgerLines.some(
          (ledger) =>
            ledger.matchKey === line.matchKey && !matchedLedger.has(ledger.id),
        ),
    );

    if (pending.length === 0) {
      toast({
        title: "Nothing left to match",
        description: "Every bank line already has a ledger entry.",
        tone: "info",
      });
      return;
    }

    clearSelection();
    setScanning(true);

    pending.forEach((line, index) => {
      const timer = window.setTimeout(() => {
        const ledger = ledgerLines.find(
          (item) => item.matchKey === line.matchKey,
        );
        if (ledger) {
          setMatched((current) => ({ ...current, [line.id]: ledger.id }));
        }

        if (index === pending.length - 1) {
          setScanning(false);
          toast({
            title: "Auto-match complete",
            description: `${total} of ${total} lines reconciled. The November checking account is balanced.`,
            tone: "success",
          });
        }
      }, 620 + index * 460);
      timers.current.push(timer);
    });
  };

  const unmatch = (bankId: string) => {
    setMatched((current) => {
      const next = { ...current };
      delete next[bankId];
      return next;
    });
    toast({
      title: "Match removed",
      description: "That line is back in the queue for review.",
      tone: "info",
    });
  };

  const reset = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    setMatched(initialMatches);
    setScanning(false);
    clearSelection();
    toast({
      title: "Demo reset",
      description: "Back to the two matches the demo starts with.",
      tone: "info",
    });
  };

  const rowBase =
    "group relative flex w-full items-center gap-3 border-b border-app-border/60 px-4 py-3 text-left transition-colors last:border-0";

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
              November close · bank feed synced 2 minutes ago
            </p>
            <h1 className="mt-2 font-serif text-[clamp(1.9rem,1.4rem+1.4vw,2.5rem)] leading-[1.1] tracking-[-0.02em] text-app-ink">
              Reconcile the bank.
            </h1>
            <p className="mt-2 max-w-xl text-[0.86rem] leading-relaxed text-app-muted">
              Click a bank line, then its ledger entry. When the amounts agree,
              the pair locks and the close gets one step closer.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-2 fade-up-soft"
            style={{ ["--delay" as string]: "90ms" }}
          >
            {allMatched ? (
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-app-border-strong bg-app-surface px-3.5 text-[0.78rem] font-medium text-app-ink transition-colors hover:bg-app-sunken"
              >
                <SyncIcon size={14} />
                Reset demo
              </button>
            ) : (
              <button
                type="button"
                onClick={autoMatch}
                disabled={scanning}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-[0.78rem] font-medium text-accent-foreground shadow-[0_1px_2px_rgb(23_32_27_/_0.12)] transition-[background-color,translate] hover:bg-accent-hover active:translate-y-px disabled:cursor-wait disabled:opacity-70"
              >
                <SyncIcon size={14} className={cn(scanning && "animate-spin")} />
                {scanning ? "Matching…" : "Auto-match remaining"}
              </button>
            )}
          </div>
        </div>

        {/* ---------------------------------------------------------------
            ACCOUNT TABS + PROGRESS
            --------------------------------------------------------------- */}
        <Card
          className="fade-up-soft overflow-hidden"
          style={{ ["--delay" as string]: "120ms" }}
        >
          <div className="grid gap-5 p-5 lg:grid-cols-[1.1fr_auto_auto] lg:items-center">
            <div className="min-w-0">
              <div
                className="inline-flex rounded-lg border border-app-border bg-app-sunken/60 p-1"
                role="tablist"
                aria-label="Bank accounts"
              >
                {accounts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={account === item.id}
                    onClick={() => setAccount(item.id)}
                    className={cn(
                      "rounded-md px-3 py-1.5 text-[0.75rem] font-medium transition-all",
                      account === item.id
                        ? "bg-app-surface text-app-ink shadow-[0_1px_2px_rgb(23_32_27_/_0.08)]"
                        : "text-app-muted hover:text-app-ink",
                    )}
                  >
                    {item.label}
                    <span className="ml-1.5 text-[0.66rem] text-app-faint">
                      {item.note}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.74rem] text-app-muted">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-positive" />
                  {matchedCount} matched
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-amber" />
                  {total - matchedCount} waiting
                </span>
                <span className="flex items-center gap-1.5">
                  <LinkIcon size={12} />
                  {workspace.lastSync}
                </span>
              </div>
            </div>

            <div className="min-w-[180px]">
              <div className="flex items-baseline justify-between">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-app-faint">
                  Reconciled
                </p>
                <p className="text-[0.78rem] font-semibold tabular-nums text-app-ink">
                  {matchedCount}/{total}
                </p>
              </div>
              <ProgressBar
                value={percent}
                tone={allMatched ? "accent" : "amber"}
                className="mt-2"
                height={7}
              />
              <p className="mt-2 text-[0.68rem] text-app-faint">
                {allMatched
                  ? "Balanced to the penny."
                  : `${formatCurrency(
                      bankLines
                        .filter((line) => !matched[line.id])
                        .reduce((sum, line) => sum + line.amount, 0),
                    )} still unexplained`}
              </p>
            </div>

            <div className="flex items-center gap-3 lg:justify-end">
              <ProgressRing
                value={percent}
                size={64}
                tone={allMatched ? "var(--color-positive)" : "var(--color-amber)"}
                label={`${percent}%`}
              />
              <div className="text-[0.7rem] leading-relaxed text-app-muted">
                <p className="font-medium text-app-ink">November close</p>
                <p>{allMatched ? "Ready for sign-off" : "In progress"}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* ---------------------------------------------------------------
            SUCCESS BANNER
            --------------------------------------------------------------- */}
        {allMatched && (
          <div className="relative overflow-hidden rounded-xl border border-positive/25 bg-positive/[0.07] px-5 py-4">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 opacity-60"
              style={{
                background:
                  "radial-gradient(60% 100% at 50% 0%, color-mix(in oklab, var(--color-positive) 22%, transparent), transparent 70%)",
              }}
            />
            {[12, 28, 44, 61, 78, 90].map((left, index) => (
              <span
                key={left}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 size-1.5 rounded-full"
                style={{
                  left: `${left}%`,
                  background:
                    index % 3 === 0
                      ? "var(--color-amber)"
                      : index % 3 === 1
                        ? "var(--color-positive)"
                        : "var(--color-sky)",
                  animation: `confetti-fall ${1.4 + index * 0.18}s var(--ease-expo) ${index * 0.08}s both`,
                }}
              />
            ))}
            <div className="relative flex flex-wrap items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-positive text-white">
                <CheckIcon size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.9rem] font-semibold text-app-ink">
                  Checking is reconciled through November.
                </p>
                <p className="mt-0.5 text-[0.78rem] text-app-muted">
                  All {total} bank lines agree with the ledger. Dana can attach
                  the statement and Maya can sign off the close.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new Event("cl:ask-ai"))
                }
                className="inline-flex shrink-0 items-center gap-1.5 text-[0.75rem] font-medium text-accent transition-opacity hover:opacity-75"
              >
                Ask what&apos;s next
                <ArrowRightIcon size={13} />
              </button>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------
            MATCHING COLUMNS
            --------------------------------------------------------------- */}
        {account === "savings" ? (
          <Card className="fade-up-soft">
            <EmptyState
              icon={<CheckCircleIcon size={20} />}
              title="Business savings is already reconciled"
              description="Every line through November 30 matches the ledger. Nothing to review on this account."
              action={
                <button
                  type="button"
                  onClick={() => setAccount("checking")}
                  className="inline-flex items-center gap-1.5 text-[0.78rem] font-medium text-accent transition-opacity hover:opacity-75"
                >
                  Back to checking
                  <ArrowRightIcon size={13} />
                </button>
              }
            />
          </Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {/* BANK FEED */}
            <Card className="fade-up-soft overflow-hidden">
              <CardHeader
                title="Bank feed"
                description="Business checking · •••• 4821"
                action={
                  <Badge tone={scanning ? "amber" : "neutral"} dot>
                    {scanning ? "Scanning…" : `${total - matchedCount} open`}
                  </Badge>
                }
              />
              <div className="mt-4">
                {bankLines.map((line) => {
                  const linked = matchOf(line.id);
                  const isMatched = Boolean(linked);
                  const isSelected = selectedBank === line.id;
                  const isShaking = shake.includes(line.id);

                  return (
                    <div
                      key={`${line.id}-${isMatched}`}
                      role={isMatched ? undefined : "button"}
                      tabIndex={isMatched ? undefined : 0}
                      aria-pressed={isMatched ? undefined : isSelected}
                      onClick={() => selectBank(line)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          selectBank(line);
                        }
                      }}
                      className={cn(
                        rowBase,
                        !isMatched &&
                          "cursor-pointer hover:bg-app-sunken/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        isSelected && "bg-accent/[0.06]",
                        isMatched && "bg-positive/[0.035]",
                        isShaking && "shake",
                        isMatched && "match-pop",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full border text-[0.6rem] font-semibold tabular-nums",
                          isMatched
                            ? "border-positive/30 bg-positive/10 text-positive"
                            : isSelected
                              ? "border-accent bg-accent text-accent-foreground"
                              : "border-app-border bg-app-sunken text-app-faint",
                        )}
                      >
                        {isMatched ? <CheckIcon size={14} /> : line.date.split(" ")[1]}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block truncate text-[0.82rem] font-medium",
                            isMatched ? "text-app-muted" : "text-app-ink",
                          )}
                        >
                          {line.description}
                        </span>
                        <span className="mt-0.5 block truncate text-[0.68rem] text-app-faint">
                          {isMatched && linked ? (
                            <span className="inline-flex items-center gap-1 text-positive">
                              <LinkIcon size={10} />
                              {linked.id} · {linked.account}
                            </span>
                          ) : (
                            `${line.date} · ${line.id}`
                          )}
                        </span>
                      </span>

                      <span
                        className={cn(
                          "shrink-0 text-[0.8rem] font-semibold tabular-nums",
                          line.amount > 0 ? "text-positive" : "text-app-ink",
                          isMatched && "text-app-muted",
                        )}
                      >
                        {money(line.amount)}
                      </span>

                      {isMatched && (
                        <button
                          type="button"
                          aria-label={`Unmatch ${line.description}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            unmatch(line.id);
                          }}
                          className="ml-1 flex size-6 shrink-0 items-center justify-center rounded-full text-app-faint opacity-100 transition-opacity hover:bg-app-sunken hover:text-clay sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                        >
                          <CloseIcon size={12} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* LEDGER */}
            <Card className="fade-up-soft overflow-hidden">
              <CardHeader
                title="Ledger entries"
                description="Posted by Dana · November 2026"
                action={<Badge tone="sky">{ledgerLines.length - matchedLedger.size} open</Badge>}
              />
              <div className="mt-4">
                {ledgerLines.map((line) => {
                  const isMatched = matchedLedger.has(line.id);
                  const isSelected = selectedLedger === line.id;
                  const isShaking = shake.includes(line.id);

                  return (
                    <div
                      key={`${line.id}-${isMatched}`}
                      role={isMatched ? undefined : "button"}
                      tabIndex={isMatched ? undefined : 0}
                      aria-pressed={isMatched ? undefined : isSelected}
                      onClick={() => selectLedger(line)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          selectLedger(line);
                        }
                      }}
                      className={cn(
                        rowBase,
                        !isMatched &&
                          "cursor-pointer hover:bg-app-sunken/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                        isSelected && "bg-sky/[0.07]",
                        isMatched && "bg-positive/[0.035]",
                        isShaking && "shake",
                        isMatched && "match-pop",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-full border",
                          isMatched
                            ? "border-positive/30 bg-positive/10 text-positive"
                            : isSelected
                              ? "border-sky bg-sky text-white"
                              : "border-app-border bg-app-sunken text-app-faint",
                        )}
                      >
                        {isMatched ? (
                          <CheckIcon size={14} />
                        ) : (
                          <span className="text-[0.6rem] font-semibold tabular-nums">
                            {line.date.split(" ")[1]}
                          </span>
                        )}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block truncate text-[0.82rem] font-medium",
                            isMatched ? "text-app-muted" : "text-app-ink",
                          )}
                        >
                          {line.description}
                        </span>
                        <span className="mt-0.5 block truncate text-[0.68rem] text-app-faint">
                          {line.account} · {line.id}
                        </span>
                      </span>

                      <span
                        className={cn(
                          "shrink-0 text-[0.8rem] font-semibold tabular-nums",
                          line.amount > 0 ? "text-positive" : "text-app-ink",
                          isMatched && "text-app-muted",
                        )}
                      >
                        {money(line.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        )}

        {/* ---------------------------------------------------------------
            HELP STRIP
            --------------------------------------------------------------- */}
        <div className="fade-up-soft grid gap-3 sm:grid-cols-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-app-border bg-app-surface/60 px-4 py-3">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-sage/50 text-accent">
              <LinkIcon size={14} />
            </span>
            <p className="text-[0.72rem] leading-relaxed text-app-muted">
              <span className="font-medium text-app-ink">Match by amount.</span>{" "}
              The demo rejects pairs whose totals differ, just like the real
              reconciliation engine.
            </p>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-app-border bg-app-surface/60 px-4 py-3">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber/10 text-amber">
              <SparkleIcon size={14} />
            </span>
            <p className="text-[0.72rem] leading-relaxed text-app-muted">
              <span className="font-medium text-app-ink">Auto-match.</span> ClearLedger
              pairs what it is confident about and leaves the judgement calls for
              you.
            </p>
          </div>
          <div className="flex items-start gap-2.5 rounded-xl border border-app-border bg-app-surface/60 px-4 py-3">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-clay/10 text-clay">
              <AlertIcon size={14} />
            </span>
            <p className="text-[0.72rem] leading-relaxed text-app-muted">
              <span className="font-medium text-app-ink">Sample data.</span> No
              bank connection is live in this demo — the feed is fictional and
              safe to click.
            </p>
          </div>
        </div>
      </div>
    </ViewTransition>
  );
}
