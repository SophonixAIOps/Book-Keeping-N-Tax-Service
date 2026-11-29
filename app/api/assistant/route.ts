import { systemPrompt } from "@/lib/assistant/prompt";
import { limits, type ChatMessage } from "@/lib/assistant/config";

/* Groq's OpenAI-compatible endpoint. The key is read from the environment
   inside the handler and never leaves this module: no `NEXT_PUBLIC_` prefix, no
   value echoed into a response, no model identifier the client can override. */
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = process.env.GROQ_MODEL ?? "openai/gpt-oss-120b";

/* Low temperature because the job is recitation, not invention. Every answer
   has to come from the grounding context, and warmth here buys nothing but
   room for the model to embellish a firm that has nothing to embellish. */
const TEMPERATURE = 0.2;
/* Answers are capped at ninety words by the prompt; the rest of this is
   headroom for the model's own reasoning pass. Every token reserved here is
   charged against the per-minute allowance whether it gets used or not. */
const MAX_TOKENS = 300;

/* The chosen model reasons before answering. Minimal is the right setting for
   grounded recall — the deliberation that matters is "is this in the context",
   not a chain of thought, and anything higher only delays the first token.
   Reasoning arrives on a separate field, so it never reaches the panel. */
const REASONING_EFFORT = "low";

/** Fixed-window cap per client, so a public endpoint spending API credits
    cannot be drained by a loop. Deliberately crude: in-memory means it resets
    on deploy and is per-instance, which is the right trade for a demo but is
    not a substitute for a shared limiter if this ever carries real traffic. */
const RATE_LIMIT = { windowMs: 60_000, maxRequests: 12 } as const;
const hits = new Map<string, { count: number; resetAt: number }>();

function overRateLimit(key: string) {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now > entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + RATE_LIMIT.windowMs });
    // Expired keys would otherwise accumulate for every address ever seen.
    for (const [existing, value] of hits) {
      if (now > value.resetAt) hits.delete(existing);
    }
    return false;
  }

  entry.count += 1;
  return entry.count > RATE_LIMIT.maxRequests;
}

function errorResponse(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

/** Trusts nothing from the body. The panel sends a well-formed payload, but
    this endpoint is reachable by anything. */
function parseMessages(payload: unknown): ChatMessage[] | null {
  if (typeof payload !== "object" || payload === null) return null;

  const { messages } = payload as { messages?: unknown };
  if (!Array.isArray(messages)) return null;
  if (messages.length === 0 || messages.length > limits.maxMessages) return null;

  const parsed: ChatMessage[] = [];

  for (const message of messages) {
    if (typeof message !== "object" || message === null) return null;

    const { role, content } = message as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string") return null;

    const trimmed = content.trim();
    if (!trimmed || trimmed.length > limits.maxMessageChars) return null;

    parsed.push({ role, content: trimmed });
  }

  // A history that does not end on a question has nothing to answer.
  if (parsed.at(-1)?.role !== "user") return null;

  return parsed;
}

/** Groq streams server-sent events; the panel wants text. Unwrapping the
    envelope here keeps an SSE parser out of the browser bundle, and means the
    client contract is just "append what arrives". */
function sseToText(): TransformStream<Uint8Array, Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  return new TransformStream({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true }).replace(/\r/g, "");

      const events = buffer.split("\n\n");
      // A chunk can split mid-event, so the trailing fragment is held back.
      buffer = events.pop() ?? "";

      for (const event of events) {
        for (const line of event.split("\n")) {
          if (!line.startsWith("data:")) continue;

          const data = line.slice(5).trim();
          if (data === "[DONE]") return;

          try {
            const delta = (
              JSON.parse(data) as {
                choices?: { delta?: { content?: string } }[];
              }
            ).choices?.[0]?.delta?.content;

            if (delta) controller.enqueue(encoder.encode(delta));
          } catch {
            // A frame we cannot read is a frame to skip, not a dead stream.
          }
        }
      }
    },
  });
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return errorResponse("The assistant is not configured.", 503);
  }

  const clientKey =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (overRateLimit(clientKey)) {
    return errorResponse(
      "That's a lot of questions at once. Give it a minute and try again.",
      429,
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return errorResponse("Malformed request.", 400);
  }

  const messages = parseMessages(payload);
  if (!messages) {
    return errorResponse("Malformed request.", 400);
  }

  let upstream: Response;
  try {
    upstream = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        stream: true,
        temperature: TEMPERATURE,
        max_completion_tokens: MAX_TOKENS,
        reasoning_effort: REASONING_EFFORT,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
      }),
      // Forwarded so closing the panel mid-answer stops the generation
      // upstream rather than paying for tokens nobody will read.
      signal: request.signal,
      cache: "no-store",
    });
  } catch {
    // Includes the visitor aborting, which is not worth a message.
    return errorResponse("The assistant could not be reached.", 502);
  }

  if (!upstream.ok || !upstream.body) {
    // The upstream body names the organisation and its quota, so it is logged
    // for the operator and never forwarded to the browser.
    console.error(
      `Assistant upstream failed: ${upstream.status} ${await upstream
        .text()
        .catch(() => "")}`,
    );

    /* The account's token-per-minute allowance is small, so this is the
       failure a visitor is most likely to meet — and it clears on its own
       within seconds. Telling them it is unavailable would send them away from
       something that is about to work. */
    if (upstream.status === 429) {
      return errorResponse(
        "The assistant is handling another question. Try again in a few seconds.",
        429,
      );
    }

    return errorResponse("The assistant is unavailable right now.", 502);
  }

  return new Response(upstream.body.pipeThrough(sseToText()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      // The body is model output. Served as text and pinned as text.
      "X-Content-Type-Options": "nosniff",
    },
  });
}
