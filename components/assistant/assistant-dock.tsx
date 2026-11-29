"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LedgerIcon, CloseIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import {
  ASSISTANT_ENDPOINT,
  assistantDisclosure,
  limits,
  suggestedPrompts,
  type ChatMessage,
} from "@/lib/assistant/config";
import { cta } from "@/lib/site-config";

/* Deliberately not chat bubbles. A conversation set as labelled entries
   separated by hairline rules is the same shape as every other label/value
   list on this site — a correspondence record rather than a messaging app
   dropped into the corner of an accounting page. */
function Entry({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  return (
    <li className="border-t border-border px-4 py-4 first:border-t-0">
      <p className="text-eyebrow uppercase text-ink-tertiary">
        {role === "user" ? "You" : "ClearLedger"}
      </p>
      {/* `whitespace-pre-line` so the model's own line breaks survive. The text
          is rendered as text, never as markup, so nothing the model emits can
          become an element. */}
      <p
        className={cn(
          "mt-2 whitespace-pre-line text-body-sm",
          role === "user" ? "text-ink-secondary" : "text-ink",
        )}
      >
        {children}
      </p>
    </li>
  );
}

export function AssistantDock() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  /** The in-flight answer. `null` means nothing is streaming — distinct from
      `""`, which is a stream that has started but not yet produced a token. */
  const [streaming, setStreaming] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const returning = useRef(false);

  const busy = streaming !== null;

  const close = () => {
    returning.current = true;
    setOpen(false);
  };

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    } else if (returning.current) {
      // The launcher is remounted by this same render, so the ref is live by
      // the time the effect runs. Without this the caret falls back to `body`.
      returning.current = false;
      launcherRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      returning.current = true;
      setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  /* Pinned to the newest entry as tokens arrive — but only once there is a
     conversation. Pinning the empty state scrolls its own disclosure out of
     view, which is the one line a visitor most needs to read first. */
  useEffect(() => {
    if (messages.length === 0) return;
    const transcript = transcriptRef.current;
    if (transcript) transcript.scrollTop = transcript.scrollHeight;
  }, [messages, streaming, open]);

  /* An answer nobody is reading is still being paid for. */
  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(question: string) {
    const trimmed = question.trim();
    if (!trimmed || busy) return;

    const history: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];

    setMessages(history);
    setDraft("");
    setError(null);
    setStreaming("");

    const controller = new AbortController();
    abortRef.current = controller;

    let answer = "";

    try {
      const response = await fetch(ASSISTANT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Trimmed from the start, so the question just asked always survives.
        body: JSON.stringify({ messages: history.slice(-limits.maxMessages) }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const detail = await response
          .json()
          .then((body: { error?: string }) => body.error)
          .catch(() => null);
        throw new Error(detail ?? "The assistant could not answer just now.");
      }

      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += value;
        setStreaming(answer);
      }

      if (answer.trim()) {
        setMessages((current) => [
          ...current,
          { role: "assistant", content: answer.trim() },
        ]);
      } else {
        setError("The assistant did not return an answer. Try asking again.");
      }
    } catch (caught) {
      if (controller.signal.aborted) {
        // Stopped on purpose. Keep whatever was already read rather than
        // discarding a half-answer the visitor has been reading.
        if (answer.trim()) {
          setMessages((current) => [
            ...current,
            { role: "assistant", content: answer.trim() },
          ]);
        }
      } else {
        setError(
          caught instanceof Error
            ? caught.message
            : "The assistant could not answer just now.",
        );
      }
    } finally {
      abortRef.current = null;
      setStreaming(null);
      inputRef.current?.focus();
    }
  }

  return (
    /* Named for the same reason as the header and footer: a fixed element left
       unnamed is folded into the root snapshot and cross-faded against an
       identical copy of itself on every route change. */
    <div
      style={{ viewTransitionName: "assistant-dock" }}
      className="pointer-events-none fixed inset-x-4 bottom-4 z-60 flex flex-col items-end gap-3 sm:inset-x-auto sm:right-6 sm:bottom-6"
    >
      {open && (
        <div
          role="dialog"
          aria-label="Ask ClearLedger"
          /* No `aria-modal`, no focus trap, no inert background — the panel
             does not cover the page and the page stays usable behind it, so
             trapping the caret here would be a lie about its own boundary.
             Escape closes it and the tab order does the rest. */
          className="pointer-events-auto flex max-h-[min(34rem,calc(100dvh-8rem))] w-full flex-col overflow-hidden rounded-lg border border-border bg-canvas shadow-raised transition-[opacity,translate] [transition-duration:var(--duration-base)] [transition-timing-function:var(--ease-out-soft)] starting:translate-y-2 starting:opacity-0 sm:w-96"
        >
          {/* Letterhead: serif title over a heavy rule, the same way every
              statement panel on the site introduces itself. */}
          <div className="flex items-start justify-between gap-3 border-b border-border-strong bg-surface px-4 py-3.5">
            <div>
              <h2 className="font-serif text-h4 leading-none text-ink">
                Ask ClearLedger
              </h2>
              <p className="mt-1.5 text-caption text-ink-tertiary">
                Answers drawn from this site
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close assistant"
              className="-mr-1.5 -mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-md text-ink-secondary transition-colors [transition-duration:var(--duration-fast)] hover:bg-surface-muted hover:text-ink"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <div
            ref={transcriptRef}
            className="grow overflow-y-auto overscroll-contain"
          >
            {messages.length === 0 && !busy ? (
              <div className="px-4 py-5">
                <p className="text-body-sm text-ink-secondary">
                  {assistantDisclosure}
                </p>
                <p className="mt-6 text-eyebrow uppercase text-ink-tertiary">
                  Try asking
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {suggestedPrompts.map((prompt) => (
                    <li key={prompt}>
                      <button
                        type="button"
                        onClick={() => send(prompt)}
                        className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-left text-body-sm text-ink transition-colors [transition-duration:var(--duration-fast)] hover:border-border-strong hover:bg-surface-muted"
                      >
                        {prompt}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              /* Additions only, and the streaming entry below is hidden from
                 the tree — so a screen reader is told each finished answer
                 once instead of being interrupted on every token. */
              <ol aria-live="polite" aria-relevant="additions">
                {messages.map((message, index) => (
                  <Entry key={index} role={message.role}>
                    {message.content}
                  </Entry>
                ))}

                {busy && (
                  <li
                    aria-hidden="true"
                    className="border-t border-border px-4 py-4"
                  >
                    <p className="text-eyebrow uppercase text-ink-tertiary">
                      ClearLedger
                    </p>
                    <p className="mt-2 whitespace-pre-line text-body-sm text-ink">
                      {streaming}
                      {/* A pen resting on the line, not a terminal block. */}
                      <span className="ml-0.5 inline-block h-[1em] w-px translate-y-[0.15em] bg-accent motion-safe:animate-pulse" />
                    </p>
                  </li>
                )}
              </ol>
            )}

            {busy && (
              <p role="status" className="sr-only">
                Answering
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="border-t border-border px-4 py-4 text-body-sm text-negative"
              >
                {error}
              </p>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
            className="border-t border-border bg-surface px-4 py-3"
          >
            <label htmlFor="assistant-input" className="sr-only">
              Your question
            </label>
            <div className="flex items-end gap-2">
              <textarea
                id="assistant-input"
                ref={inputRef}
                value={draft}
                rows={1}
                maxLength={limits.maxMessageChars}
                placeholder="Ask about a service…"
                onChange={(event) => {
                  setDraft(event.target.value);
                  // Grows with the question, up to a few lines.
                  const field = event.target;
                  field.style.height = "auto";
                  field.style.height = `${Math.min(field.scrollHeight, 104)}px`;
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    send(draft);
                  }
                }}
                className="max-h-26 w-full resize-none rounded-md border border-border bg-canvas px-3 py-2 text-body-sm text-ink placeholder:text-ink-tertiary transition-[border-color] [transition-duration:var(--duration-fast)] hover:border-border-strong"
              />
              {busy ? (
                <Button
                  variant="secondary"
                  size="sm"
                  className="shrink-0"
                  onClick={() => abortRef.current?.abort()}
                >
                  Stop
                </Button>
              ) : (
                <Button
                  type="submit"
                  size="sm"
                  className="shrink-0"
                  disabled={!draft.trim()}
                >
                  Send
                </Button>
              )}
            </div>

            <p className="mt-2.5 text-caption text-ink-tertiary">
              For anything about your own situation,{" "}
              <Link
                href={cta.primary.href}
                onClick={close}
                className="text-accent underline underline-offset-2 transition-colors [transition-duration:var(--duration-fast)] hover:text-accent-hover"
              >
                start a consultation
              </Link>
              .
            </p>
          </form>
        </div>
      )}

      {/* Charcoal rather than forest: the site's one primary action is
          "Schedule a Consultation", and a second forest button parked in the
          corner of every page would quietly compete with it. This reads as a
          desk accessory instead. */}
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          className="pointer-events-auto inline-flex h-11 items-center gap-2 self-end rounded-md border border-ink-surface bg-ink-surface px-4 text-button font-medium text-ink-inverse shadow-raised transition-[background-color,translate] [transition-duration:var(--duration-fast)] [transition-timing-function:var(--ease-out-soft)] hover:-translate-y-px hover:bg-ink active:translate-y-px"
        >
          <LedgerIcon size={18} />
          Ask a question
        </button>
      )}
    </div>
  );
}
