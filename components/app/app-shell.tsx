"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { CloseIcon, MenuIcon, LedgerIcon } from "@/components/icons";
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  BellIcon,
  ChevronDownIcon,
  CommandIcon,
  GridIcon,
  HelpIcon,
  ReceiptIcon,
  ReportIcon,
  ScaleIcon,
  SearchIcon,
  SparkleIcon,
  SyncIcon,
} from "@/components/app-icons";
import { Avatar, Kbd, ProgressBar, ToastProvider, formatCurrency } from "@/components/app/ui";
import { AiPanel } from "@/components/app/ai-panel";
import { closeTasks, workspace } from "@/lib/demo-data";

type NavItem = {
  href: string;
  label: string;
  icon: (props: { className?: string; size?: number }) => ReactNode;
  exact?: boolean;
  badge?: string;
};

const nav: NavItem[] = [
  { href: "/app", label: "Overview", icon: GridIcon, exact: true },
  { href: "/app/transactions", label: "Transactions", icon: ReceiptIcon, badge: "7" },
  { href: "/app/reconcile", label: "Reconcile", icon: ScaleIcon, badge: "6" },
  { href: "/app/reports", label: "Reports", icon: ReportIcon },
];

const notifications = [
  {
    id: "n1",
    title: "6 bank lines are ready to match",
    body: "The business checking feed finished syncing 2 minutes ago.",
    time: "2m",
    tone: "sage",
  },
  {
    id: "n2",
    title: "November close is 68% complete",
    body: "Three tasks are waiting on you or Dana.",
    time: "1h",
    tone: "amber",
  },
  {
    id: "n3",
    title: "AI flagged 3 duplicate subscriptions",
    body: "Potential savings: about $390 a month.",
    time: "3h",
    tone: "sky",
  },
] as const;

const commands = [
  { group: "Go to", label: "Overview", hint: "Dashboard", href: "/app", keywords: "home dashboard overview" },
  { group: "Go to", label: "Transactions", hint: "24 this month", href: "/app/transactions", keywords: "transactions bank feed expenses" },
  { group: "Go to", label: "Reconcile", hint: "6 lines left", href: "/app/reconcile", keywords: "reconcile match bank" },
  { group: "Go to", label: "Reports", hint: "P&L, cash flow", href: "/app/reports", keywords: "reports profit loss cash flow" },
  { group: "Actions", label: "Ask ClearLedger AI", hint: "About your books", action: "ai", keywords: "ai assistant ask question" },
  { group: "Actions", label: "Back to the website", hint: "clearledger.example", href: "/", keywords: "site marketing home" },
] as const;

type Command = (typeof commands)[number];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const searchRef = useRef<HTMLInputElement>(null);

  const active = nav.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href),
  );

  const closeAll = useCallback(() => {
    setMobileOpen(false);
    setBellOpen(false);
    setUserOpen(false);
  }, []);

  const openPalette = useCallback(() => {
    setQuery("");
    setCursor(0);
    setPaletteOpen(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (paletteOpen) {
          setPaletteOpen(false);
        } else {
          openPalette();
        }
        return;
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        closeAll();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeAll, openPalette, paletteOpen]);

  /* Pages open the assistant through a DOM event rather than through context:
     the shell is the only component that owns the panel, and threading a setter
     through every page would couple them to the chrome. */
  useEffect(() => {
    const open = () => setAiOpen(true);
    window.addEventListener("cl:ask-ai", open);
    return () => window.removeEventListener("cl:ask-ai", open);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (paletteOpen) {
      window.setTimeout(() => searchRef.current?.focus(), 40);
    }
  }, [paletteOpen]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return commands;
    return commands.filter((command) =>
      `${command.label} ${command.hint} ${command.keywords}`
        .toLowerCase()
        .includes(term),
    );
  }, [query]);

  const run = useCallback(
    (command: Command) => {
      setPaletteOpen(false);
      if ("action" in command && command.action === "ai") {
        setAiOpen(true);
        return;
      }
      if ("href" in command) router.push(command.href);
    },
    [router],
  );

  const onPaletteKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setCursor((value) => Math.min(filtered.length - 1, value + 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((value) => Math.max(0, value - 1));
    }
    if (event.key === "Enter" && filtered[cursor]) {
      event.preventDefault();
      run(filtered[cursor]);
    }
  };

  const done = closeTasks.filter((task) => task.done).length;
  const closePercent = Math.round((done / closeTasks.length) * 100);
  const unread = notifications.length;

  return (
    <ToastProvider>
      <div className="flex min-h-dvh bg-app-canvas text-app-ink">
        {/* Mobile scrim */}
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className={cn(
            "fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden",
            mobileOpen
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0",
          )}
        />

        {/* ---------------------------------------------------------------
            RAIL
            --------------------------------------------------------------- */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-60 flex w-[17rem] shrink-0 flex-col bg-rail text-rail-ink transition-transform duration-300 [transition-timing-function:var(--ease-expo)] lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:translate-x-0",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
          aria-label="Workspace navigation"
        >
          <div className="flex h-16 items-center justify-between gap-3 px-4">
            <Link href="/app" className="group flex items-center gap-3">
              <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-xl bg-mint/15 ring-1 ring-inset ring-white/10">
                <span className="absolute inset-0 bg-gradient-to-br from-mint/25 to-transparent opacity-70" />
                <LedgerIcon size={18} className="relative text-mint" />
              </span>
              <span className="leading-none">
                <span className="block font-serif text-[1.15rem] tracking-[-0.01em] text-rail-ink">
                  ClearLedger
                </span>
                <span className="mt-1 block text-[0.6rem] uppercase tracking-[0.18em] text-rail-muted">
                  Workspace
                </span>
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="inline-flex size-9 items-center justify-center rounded-lg text-rail-muted hover:bg-white/5 hover:text-rail-ink lg:hidden"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <div className="px-3">
            <button
              type="button"
              className="group flex w-full items-center gap-3 rounded-xl border border-rail-line bg-rail-raised/70 px-3 py-2.5 text-left transition-colors hover:border-white/15 hover:bg-rail-raised"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-sage/15 text-[0.66rem] font-semibold text-mint">
                JP
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.78rem] font-medium text-rail-ink">
                  {workspace.name}
                </span>
                <span className="mt-0.5 block text-[0.64rem] text-rail-muted">
                  {workspace.entity} · {workspace.location}
                </span>
              </span>
              <ChevronDownIcon size={14} className="text-rail-muted" />
            </button>
          </div>

          <nav className="mt-6 flex-1 overflow-y-auto px-3 pb-4">
            <p className="px-3 pb-2 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-rail-muted/70">
              Workspace
            </p>
            <ul className="space-y-1">
              {nav.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      data-active={isActive}
                      onClick={() => setMobileOpen(false)}
                      className="rail-item"
                    >
                      <item.icon size={17} className="shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {"badge" in item && item.badge && (
                        <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[0.62rem] font-semibold tabular-nums text-rail-ink">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 rounded-xl border border-rail-line bg-rail-raised/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-rail-muted">
                  November close
                </p>
                <span className="text-[0.7rem] font-semibold text-mint">
                  {closePercent}%
                </span>
              </div>
              <ProgressBar
                value={closePercent}
                className="mt-2.5 bg-white/10"
                height={4}
              />
              <p className="mt-2 text-[0.66rem] leading-relaxed text-rail-muted">
                {closeTasks.length - done} tasks left · due Nov 30
              </p>
              <Link
                href="/app#close"
                className="mt-3 inline-flex items-center gap-1 text-[0.68rem] font-medium text-mint transition-opacity hover:opacity-80"
              >
                Open checklist
                <ArrowUpRightIcon size={12} />
              </Link>
            </div>

            <p className="mt-6 px-3 pb-2 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-rail-muted/70">
              Tools
            </p>
            <ul className="space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => setAiOpen(true)}
                  className="rail-item w-full"
                >
                  <SparkleIcon size={17} className="shrink-0 text-mint" />
                  <span className="flex-1 text-left">Ask ClearLedger</span>
                  <span className="rounded border border-white/10 px-1 text-[0.55rem] uppercase tracking-wider text-rail-muted">
                    AI
                  </span>
                </button>
              </li>
              <li>
                <Link href="/" className="rail-item">
                  <ArrowLeftIcon size={17} className="shrink-0" />
                  <span className="flex-1">Back to website</span>
                </Link>
              </li>
              <li>
                <Link href="/contact" className="rail-item">
                  <HelpIcon size={17} className="shrink-0" />
                  <span className="flex-1">Talk to a human</span>
                </Link>
              </li>
            </ul>
          </nav>

          <div className="border-t border-rail-line p-3">
            <button
              type="button"
              onClick={() => setUserOpen((value) => !value)}
              className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/5"
            >
              <Avatar initials="ME" tone="sage" size={34} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.78rem] font-medium text-rail-ink">
                  {workspace.owner}
                </span>
                <span className="mt-0.5 block text-[0.64rem] text-rail-muted">
                  {workspace.role} · {workspace.name}
                </span>
              </span>
              <ChevronDownIcon
                size={14}
                className={cn(
                  "text-rail-muted transition-transform",
                  userOpen && "rotate-180",
                )}
              />
            </button>

            {userOpen && (
              <div className="mt-2 overflow-hidden rounded-xl border border-rail-line bg-rail-raised py-1 [animation:modal-pop_220ms_var(--ease-expo)_both]">
                {[
                  { label: "Profile & settings", href: "/app" },
                  { label: "Switch workspace", href: "/app" },
                  { label: "Sign out", href: "/" },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="block px-3 py-2 text-[0.74rem] text-rail-muted transition-colors hover:bg-white/5 hover:text-rail-ink"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}

            <p className="mt-2 px-2 text-[0.6rem] leading-relaxed text-rail-muted/70">
              Demo workspace · sample data only
            </p>
          </div>
        </aside>

        {/* ---------------------------------------------------------------
            MAIN COLUMN
            --------------------------------------------------------------- */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-app-border/80 bg-app-canvas/80 backdrop-blur-xl backdrop-saturate-150">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="inline-flex size-9 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-sunken hover:text-app-ink lg:hidden"
              >
                <MenuIcon size={20} />
              </button>

              <div className="hidden min-w-0 items-center gap-2 text-[0.78rem] sm:flex">
                <span className="text-app-faint">Workspace</span>
                <span className="text-app-faint">/</span>
                <span className="truncate font-medium text-app-ink">
                  {active?.label ?? "Overview"}
                </span>
                <span className="ml-2 hidden items-center gap-1.5 rounded-full border border-amber/25 bg-amber/10 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-amber md:inline-flex">
                  <span className="size-1.5 rounded-full bg-amber" />
                  Demo
                </span>
              </div>

              <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={openPalette}
                  className="hidden h-9 w-56 items-center gap-2 rounded-lg border border-app-border bg-app-surface/70 px-3 text-[0.76rem] text-app-faint transition-[border-color,background-color] hover:border-app-border-strong hover:bg-app-surface md:flex xl:w-64"
                >
                  <SearchIcon size={15} />
                  <span className="flex-1 text-left">Search or jump to…</span>
                  <Kbd>⌘K</Kbd>
                </button>

                <button
                  type="button"
                  onClick={openPalette}
                  aria-label="Search or jump to"
                  className="inline-flex size-9 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-sunken hover:text-app-ink md:hidden"
                >
                  <SearchIcon size={18} />
                </button>

                <span className="hidden items-center gap-1.5 rounded-full border border-app-border bg-app-surface/70 px-2.5 py-1 text-[0.66rem] text-app-muted xl:inline-flex">
                  <span className="sync-dot size-1.5 rounded-full bg-positive" />
                  Synced {workspace.lastSync}
                </span>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setBellOpen((value) => !value);
                      setUserOpen(false);
                    }}
                    aria-label="Notifications"
                    aria-expanded={bellOpen}
                    className="relative inline-flex size-9 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-sunken hover:text-app-ink"
                  >
                    <BellIcon size={18} />
                    {unread > 0 && (
                      <span className="absolute right-1.5 top-1.5 flex size-2">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-clay opacity-50" />
                        <span className="relative inline-flex size-2 rounded-full bg-clay" />
                      </span>
                    )}
                  </button>

                  {bellOpen && (
                    <>
                      <button
                        type="button"
                        aria-label="Close notifications"
                        onClick={() => setBellOpen(false)}
                        className="fixed inset-0 z-40 cursor-default"
                      />
                      <div className="absolute right-0 top-11 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-app-border bg-app-surface shadow-float [animation:modal-pop_240ms_var(--ease-expo)_both]">
                        <div className="flex items-center justify-between border-b border-app-border px-4 py-3">
                          <p className="text-[0.82rem] font-semibold text-app-ink">
                            Notifications
                          </p>
                          <span className="rounded-full bg-app-sunken px-2 py-0.5 text-[0.62rem] font-medium text-app-muted">
                            {unread} new
                          </span>
                        </div>
                        <ul>
                          {notifications.map((item) => (
                            <li
                              key={item.id}
                              className="border-b border-app-border/70 last:border-b-0"
                            >
                              <Link
                                href="/app"
                                onClick={() => setBellOpen(false)}
                                className="flex gap-3 px-4 py-3 transition-colors hover:bg-app-raised"
                              >
                                <span
                                  className={cn(
                                    "mt-1 size-1.5 shrink-0 rounded-full",
                                    item.tone === "sage" && "bg-positive",
                                    item.tone === "amber" && "bg-amber",
                                    item.tone === "sky" && "bg-sky",
                                  )}
                                />
                                <span className="min-w-0">
                                  <span className="block text-[0.76rem] font-medium leading-snug text-app-ink">
                                    {item.title}
                                  </span>
                                  <span className="mt-0.5 block text-[0.7rem] leading-relaxed text-app-muted">
                                    {item.body}
                                  </span>
                                  <span className="mt-1 block text-[0.62rem] text-app-faint">
                                    {item.time} ago
                                  </span>
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <div className="border-t border-app-border bg-app-raised px-4 py-2.5">
                          <button
                            type="button"
                            onClick={() => setBellOpen(false)}
                            className="text-[0.72rem] font-medium text-accent hover:underline"
                          >
                            Mark all as read
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setAiOpen(true)}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-accent bg-accent px-3 text-[0.76rem] font-medium text-accent-foreground transition-[background-color,translate] hover:bg-accent-hover active:translate-y-px"
                >
                  <SparkleIcon size={15} />
                  <span className="hidden sm:inline">Ask AI</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setUserOpen((value) => !value);
                    setBellOpen(false);
                  }}
                  aria-label="Account menu"
                  aria-expanded={userOpen}
                  className="ml-0.5 inline-flex size-9 items-center justify-center rounded-full ring-1 ring-app-border transition-shadow hover:ring-app-border-strong"
                >
                  <Avatar initials="ME" tone="sage" size={32} />
                </button>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[88rem] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>

          <footer className="border-t border-app-border/70 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-2 text-[0.66rem] text-app-faint sm:flex-row sm:items-center sm:justify-between">
              <p>
                ClearLedger demo workspace · {workspace.name} · Figures are
                illustrative.
              </p>
              <p className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <SyncIcon size={12} />
                  Bank feed connected
                </span>
                <span className="inline-flex items-center gap-1">
                  <LedgerIcon size={12} />
                  {formatCurrency(128450)} cash tracked
                </span>
              </p>
            </div>
          </footer>
        </div>
      </div>

      <AiPanel open={aiOpen} onClose={() => setAiOpen(false)} />

      {/* ---------------------------------------------------------------
          COMMAND PALETTE
          --------------------------------------------------------------- */}
      {paletteOpen && (
        <div className="fixed inset-0 z-110 flex items-start justify-center px-4 pt-[12vh]">
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setPaletteOpen(false)}
            className="absolute inset-0 bg-ink/35 backdrop-blur-[3px] [animation:overlay-in_160ms_ease-out_both]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search and commands"
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-app-border bg-app-surface shadow-float [animation:modal-pop_260ms_var(--ease-expo)_both]"
          >
            <div className="flex items-center gap-3 border-b border-app-border px-4 py-3">
              <SearchIcon size={17} className="text-app-faint" />
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setCursor(0);
                }}
                onKeyDown={onPaletteKeyDown}
                placeholder="Search pages and actions…"
                aria-label="Search pages and actions"
                className="w-full bg-transparent text-[0.88rem] text-app-ink outline-none placeholder:text-app-faint"
              />
              <Kbd>esc</Kbd>
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-3 py-8 text-center text-[0.8rem] text-app-muted">
                  No matches for “{query}”.
                </p>
              ) : (
                <>
                  {(["Go to", "Actions"] as const).map((group) => {
                    const items = filtered.filter(
                      (command) => command.group === group,
                    );
                    if (items.length === 0) return null;
                    return (
                      <div key={group} className="mb-1">
                        <p className="px-3 pb-1 pt-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-app-faint">
                          {group}
                        </p>
                        {items.map((command) => {
                          const index = filtered.indexOf(command);
                          const isCursor = index === cursor;
                          return (
                            <button
                              key={command.label}
                              type="button"
                              onMouseEnter={() => setCursor(index)}
                              onClick={() => run(command)}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                                isCursor
                                  ? "bg-app-sunken text-app-ink"
                                  : "text-app-muted hover:bg-app-raised",
                              )}
                            >
                              <span
                                className={cn(
                                  "flex size-7 items-center justify-center rounded-md border",
                                  isCursor
                                    ? "border-app-border-strong bg-app-surface text-accent"
                                    : "border-app-border bg-app-raised text-app-faint",
                                )}
                              >
                                {command.group === "Actions" ? (
                                  command.label === "Ask ClearLedger AI" ? (
                                    <SparkleIcon size={14} />
                                  ) : (
                                    <ArrowLeftIcon size={14} />
                                  )
                                ) : command.label === "Transactions" ? (
                                  <ReceiptIcon size={14} />
                                ) : command.label === "Reconcile" ? (
                                  <ScaleIcon size={14} />
                                ) : command.label === "Reports" ? (
                                  <ReportIcon size={14} />
                                ) : (
                                  <GridIcon size={14} />
                                )}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-[0.8rem] font-medium">
                                  {command.label}
                                </span>
                                <span className="block text-[0.68rem] text-app-faint">
                                  {command.hint}
                                </span>
                              </span>
                              {isCursor && (
                                <span className="text-[0.62rem] text-app-faint">
                                  ↵
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-app-border bg-app-raised px-4 py-2 text-[0.64rem] text-app-faint">
              <span className="flex items-center gap-1.5">
                <CommandIcon size={12} /> K to open
              </span>
              <span className="flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <Kbd>↑</Kbd>
                  <Kbd>↓</Kbd> navigate
                </span>
                <span className="flex items-center gap-1">
                  <Kbd>↵</Kbd> select
                </span>
              </span>
            </div>
          </div>
        </div>
      )}
    </ToastProvider>
  );
}
