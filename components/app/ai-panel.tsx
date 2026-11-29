"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CloseIcon } from "@/components/icons";
import { SparkleIcon, WandIcon } from "@/components/app-icons";

type Message = { role: "user" | "assistant"; content: string };

const suggestions = [
  "Where is my cash going this month?",
  "What needs review before close?",
  "How is my margin trending?",
  "What should I set aside for taxes?",
];

const answers: { match: RegExp; answer: string }[] = [
  {
    match: /cash|spend|expense|burn|runway/i,
    answer:
      "November spend is $31,820 across 24 transactions — 3.1% below October.\n\nPayroll is the largest line at $12,080 (38%), followed by software at $5,090 (16%). The one thing I'd look at: Loom and Notion overlap with tools already in your stack, and consolidating them would save roughly $390 a month.\n\nCash on hand is $128,450, which is about 7.2 months of runway at the current burn.",
  },
  {
    match: /close|review|receipt|missing|reconcile|ready/i,
    answer:
      "Four things are still open for the November close:\n\n• 6 bank lines left to reconcile (2 accounts)\n• 4 transactions missing receipts\n• 7 transactions need a category\n• Owner sign-off\n\nPayroll and accruals are already posted. If you clear the bank feed first, the receipt matches usually resolve themselves — 3 of the 4 are subscriptions I can match automatically.",
  },
  {
    match: /margin|profit|trend|growth|revenue/i,
    answer:
      "Revenue is $84,240 this month, up 8.2% over October. Gross margin sits at 88.4% — up 1.8 points from Q3 — and operating margin is 60.1%.\n\nThe trend is healthy but concentrated: your top two clients account for 41% of revenue. I'd keep an eye on that as you plan Q1.",
  },
  {
    match: /tax|set aside|estimated|irs/i,
    answer:
      "You've moved $12,600 into the tax reserve this quarter, which is roughly 5.2% of revenue. At the current profit run rate, I'd expect the Q4 estimate to land near $16,800.\n\nThat's a planning estimate for the demo, not tax advice — your accountant should confirm the final figure before anything is filed.",
  },
];

const fallback =
  "I can answer questions about this demo workspace — cash flow, spending, reconciliation, margins, or what needs attention before the November close. Try one of the suggestions below.";

export function AiPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    window.setTimeout(() => input.current?.focus(), 320);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, typing, thinking, open]);

  const send = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed || typing !== null || thinking) return;

    clearTimers();
    setMessages((current) => [...current, { role: "user", content: trimmed }]);
    setDraft("");
    setThinking(true);

    const found = answers.find((entry) => entry.match.test(trimmed));
    const answer = found?.answer ?? fallback;

    timers.current.push(
      window.setTimeout(() => {
        setThinking(false);
        let index = 0;
        setTyping("");

        const stream = window.setInterval(() => {
          index += 3;
          setTyping(answer.slice(0, index));
          if (index >= answer.length) {
            window.clearInterval(stream);
            setTyping(null);
            setMessages((current) => [
              ...current,
              { role: "assistant", content: answer },
            ]);
          }
        }, 16);
      }, 720),
    );
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-100">
      <button
        type="button"
        aria-label="Close assistant"
        onClick={onClose}
        className="absolute inset-0 bg-ink/25 backdrop-blur-[2px] [animation:overlay-in_180ms_ease-out_both]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Ask ClearLedger AI"
        className="absolute inset-y-0 right-0 flex w-full max-w-[26rem] flex-col border-l border-app-border bg-app-surface shadow-float [animation:drawer-in_360ms_var(--ease-expo)_both]"
      >
        <div className="relative overflow-hidden border-b border-app-border bg-accent px-5 py-4 text-accent-foreground">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-16 size-44 rounded-full bg-mint/20 blur-2xl"
          />
          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                <SparkleIcon size={18} />
              </span>
              <div>
                <h2 className="font-serif text-[1.15rem] leading-none">
                  Ask ClearLedger
                </h2>
                <p className="mt-1 text-[0.7rem] text-accent-foreground/65">
                  Demo assistant · answers use sample data
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close assistant"
              className="-mr-1 inline-flex size-8 items-center justify-center rounded-lg text-accent-foreground/70 transition-colors hover:bg-white/10 hover:text-accent-foreground"
            >
              <CloseIcon size={17} />
            </button>
          </div>
        </div>

        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {messages.length === 0 && !typing && !thinking ? (
            <div className="fade-up-soft">
              <div className="flex items-start gap-3 rounded-xl border border-app-border bg-app-raised p-4">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-sage text-accent">
                  <WandIcon size={15} />
                </span>
                <p className="text-[0.82rem] leading-relaxed text-app-muted">
                  I read the same numbers as your dashboard. Ask about spending,
                  margins, or what is left before the November close.
                </p>
              </div>

              <p className="mt-6 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-app-faint">
                Try asking
              </p>
              <ul className="mt-3 space-y-2">
                {suggestions.map((suggestion, index) => (
                  <li key={suggestion} className="fade-up-soft" style={{ ["--delay" as string]: `${120 + index * 60}ms` }}>
                    <button
                      type="button"
                      onClick={() => send(suggestion)}
                      className="group flex w-full items-center justify-between gap-3 rounded-lg border border-app-border bg-app-surface px-3.5 py-2.5 text-left text-[0.8rem] text-app-ink transition-[border-color,background-color,translate] hover:-translate-y-px hover:border-app-border-strong hover:bg-app-raised"
                    >
                      {suggestion}
                      <span className="text-app-faint transition-transform group-hover:translate-x-0.5">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ol className="space-y-4">
              {messages.map((message, index) => (
                <li
                  key={index}
                  className={cn(
                    "fade-up-soft max-w-[92%]",
                    message.role === "user" ? "ml-auto" : "mr-auto",
                  )}
                >
                  <p
                    className={cn(
                      "whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[0.82rem] leading-relaxed",
                      message.role === "user"
                        ? "rounded-br-md bg-accent text-accent-foreground"
                        : "rounded-bl-md border border-app-border bg-app-raised text-app-ink",
                    )}
                  >
                    {message.content}
                  </p>
                </li>
              ))}

              {thinking && (
                <li className="mr-auto flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-app-border bg-app-raised px-4 py-3">
                  {[0, 1, 2].map((dot) => (
                    <span
                      key={dot}
                      className="size-1.5 rounded-full bg-app-faint"
                      style={{
                        animation: "typing-caret 1.1s ease-in-out infinite",
                        animationDelay: `${dot * 160}ms`,
                      }}
                    />
                  ))}
                  <span className="sr-only">Thinking</span>
                </li>
              )}

              {typing !== null && (
                <li className="mr-auto max-w-[92%]">
                  <p className="whitespace-pre-line rounded-2xl rounded-bl-md border border-app-border bg-app-raised px-3.5 py-2.5 text-[0.82rem] leading-relaxed text-app-ink">
                    {typing}
                    <span className="typing-caret ml-0.5 inline-block h-[1em] w-px translate-y-[0.15em] bg-accent" />
                  </p>
                </li>
              )}
            </ol>
          )}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            send(draft);
          }}
          className="border-t border-app-border bg-app-surface px-4 py-3"
        >
          <label htmlFor="app-ai-input" className="sr-only">
            Ask about your books
          </label>
          <div className="flex items-end gap-2">
            <textarea
              id="app-ai-input"
              ref={input}
              value={draft}
              rows={1}
              placeholder="Ask about your books…"
              onChange={(event) => {
                setDraft(event.target.value);
                const field = event.target;
                field.style.height = "auto";
                field.style.height = `${Math.min(field.scrollHeight, 96)}px`;
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send(draft);
                }
              }}
              className="max-h-24 w-full resize-none rounded-xl border border-app-border bg-app-raised px-3 py-2 text-[0.82rem] text-app-ink placeholder:text-app-faint transition-colors focus:border-app-border-strong"
            />
            <button
              type="submit"
              disabled={!draft.trim() || typing !== null || thinking}
              className="inline-flex h-9 shrink-0 items-center rounded-lg bg-accent px-3.5 text-[0.78rem] font-medium text-accent-foreground transition-[background-color,translate] hover:bg-accent-hover active:translate-y-px disabled:cursor-not-allowed disabled:bg-disabled-surface disabled:text-disabled-ink"
            >
              Send
            </button>
          </div>
          <p className="mt-2 text-[0.66rem] leading-relaxed text-app-faint">
            Demo only. Nothing here is tax or legal advice.
          </p>
        </form>
      </aside>
    </div>
  );
}
