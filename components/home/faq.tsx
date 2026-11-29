"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { PlusIcon } from "@/components/app-icons";
import { Container } from "@/components/ui/container";
import { Heading, Text } from "@/components/ui/typography";

const faqs = [
  {
    q: "Is ClearLedger a real accounting firm?",
    a: "This site is a product demo. ClearLedger is a fictional practice, and the workspace is populated with invented clients and figures. Nothing here is a real engagement, filing, or piece of financial advice.",
  },
  {
    q: "What happens to the data in the demo?",
    a: "Nothing leaves your browser. The demo has no bank connection and no account creation. Every transaction, invoice, and report is sample data generated for this walkthrough, and the CSV export contains the same fictional numbers.",
  },
  {
    q: "What does a normal month look like?",
    a: "Bank activity is categorized as it arrives, receipts are matched to the right lines, and a close checklist tracks what is left. You review the profit & loss, sign off, and the books are ready before the next month starts.",
  },
  {
    q: "Can you clean up books that are already behind?",
    a: "Yes — catch-up bookkeeping is one of the core services. The first step is a short review of what exists, then a plan to bring the ledger current without redoing work that is already sound.",
  },
  {
    q: "How do payroll and tax fit in?",
    a: "Payroll support keeps payroll records organized and reconciled to the bank. Tax preparation uses the same clean ledger, so the return is built from books that already agree rather than a last-minute scramble.",
  },
  {
    q: "How much does it cost?",
    a: "Pricing depends on transaction volume, payroll complexity, and how far behind the books are. The demo does not quote a price; a consultation is where the scope and a flat monthly fee get discussed.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="section-md border-t border-border bg-canvas">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="text-eyebrow uppercase text-ink-tertiary">
              Questions
            </p>
            <Heading as="h2" variant="h2" className="mt-3">
              The things people ask first.
            </Heading>
            <Text className="mt-4" tone="secondary" measure>
              Straight answers about the demo, the service, and what a working
              relationship actually looks like.
            </Text>
            <div className="mt-6 rounded-lg border border-border bg-surface/60 p-4">
              <p className="text-[0.8rem] font-medium text-ink">
                Still unsure?
              </p>
              <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-secondary">
                Open the demo first. If the workspace makes sense, the
                conversation is easier.
              </p>
              <Link
                href="/app"
                className="group mt-3 inline-flex items-center gap-1.5 text-[0.78rem] font-medium text-accent transition-colors hover:text-accent-hover"
              >
                Open the live demo
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8">
            <ul className="divide-y divide-border border-y border-border">
              {faqs.map((faq, index) => {
                const isOpen = open === index;
                return (
                  <li key={faq.q}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-answer-${index}`}
                        onClick={() => setOpen(isOpen ? null : index)}
                        className="group flex w-full items-start justify-between gap-6 py-5 text-left transition-colors hover:text-accent"
                      >
                        <span
                          className={cn(
                            "text-[0.98rem] font-medium transition-colors",
                            isOpen ? "text-accent" : "text-ink",
                          )}
                        >
                          {faq.q}
                        </span>
                        <span
                          className={cn(
                            "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border transition-[rotate,background-color,border-color,color] duration-300",
                            isOpen
                              ? "rotate-45 border-accent bg-accent text-accent-foreground"
                              : "border-border-strong text-ink-secondary group-hover:border-ink group-hover:text-ink",
                          )}
                        >
                          <PlusIcon size={13} />
                        </span>
                      </button>
                    </h3>
                    <div
                      id={`faq-answer-${index}`}
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-[400ms] [transition-timing-function:var(--ease-expo)]",
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-[42rem] pb-5 pr-10 text-[0.88rem] leading-relaxed text-ink-secondary">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
