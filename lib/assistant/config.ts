/** Shared between the route handler and the panel, so the client cannot send a
    shape the server rejects.
 *
 *  Kept separate from `prompt.ts` on purpose: that module pulls in the whole
 *  grounding corpus, and importing it from the panel would ship the system
 *  prompt to every visitor's browser. Nothing here is a secret. */

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export const ASSISTANT_ENDPOINT = "/api/assistant";

/** Bounds on what the endpoint will accept. Enforced server-side; the panel
    reads them too so a long question is stopped at the textarea rather than
    coming back as a 400. */
export const limits = {
  /** One question is a few sentences. Past this the input is not a question. */
  maxMessageChars: 1_000,
  /** Enough history for a short back-and-forth to stay coherent. The panel
      trims from the start, so the current question always survives. */
  maxMessages: 16,
} as const;

/** Openers for the empty panel. Every one is answerable from the site's own
    content — a suggestion the assistant would have to decline is a worse first
    impression than offering none. */
export const suggestedPrompts = [
  "What services do you offer?",
  "My books are a year behind. Where do I start?",
  "Is this the same as having an accountant?",
  "How do I get in touch?",
] as const;

/** Sits above an empty conversation. There is a language model behind this
    panel and the firm it speaks for is fictional; both belong on screen before
    the first question rather than buried in a disclaimer. */
export const assistantDisclosure =
  "An AI assistant, answering from this site's content. ClearLedger is a demonstration firm — the assistant cannot quote prices or give tax advice.";
