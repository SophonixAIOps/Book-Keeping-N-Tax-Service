/**
 * Targeted stills for visual review of the motion and assistant work.
 *
 * `ui-verify.mjs` captures full-page shots of static routes, which is the wrong
 * instrument for both halves of this phase: the assistant panel only exists
 * after a click, and a full-page shot of a 6000px document renders the hero
 * panel too small to judge. Everything here is a cropped region or an element.
 *
 * Not part of `verify:ui` — this is a review aid, run by hand.
 */

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const BASE_URL = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const OUT = "tests/review";

const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

await mkdir(OUT, { recursive: true });

/* Falls back to an installed Chrome when the bundled build is unavailable.
   Fine for a review aid: these stills are read by eye, not diffed. */
const browser = await chromium.launch(
  process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {},
);
const shots = [];

/** Region around an element, padded, so a rotated panel is judged against the
    page it sits on rather than cropped to its own edges. */
async function clipAround(page, locator, pad = 48) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("element has no box");

  const size = page.viewportSize();
  const x = Math.max(0, box.x - pad);
  const y = Math.max(0, box.y - pad);

  return {
    x,
    y,
    width: Math.min(size.width - x, box.width + pad * 2),
    height: Math.min(size.height - y, box.height + pad * 2),
  };
}

async function shoot(page, name, options) {
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path, ...options });
  shots.push(name);
  console.log(`captured ${name}`);
}

async function openPage(viewport, path = "/") {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.goto(`${BASE_URL}${path}`, { waitUntil: "networkidle" });
  // The hero sweep is mount-gated, and the attribute is present-but-false
  // before mount — so the value is what has to be waited on.
  await page
    .waitForSelector('[data-spark-ready="true"]', { timeout: 5_000 })
    .catch(() => {});
  await page.waitForTimeout(900);
  return { context, page };
}

/* ---------------------------------------------------------------- hero tilt */

{
  const { context, page } = await openPage(DESKTOP);
  const panel = page.locator("[data-tilt-panel]");

  await shoot(page, "hero-tilt-rest", { clip: await clipAround(page, panel) });

  // Pointer near the top-left corner: the panel should lean *towards* the
  // cursor, so the top-left edge reads as nearer and the sheen follows it.
  const box = await panel.boundingBox();
  await page.mouse.move(box.x + box.width * 0.18, box.y + box.height * 0.18);
  await page.waitForTimeout(500);
  await shoot(page, "hero-tilt-topleft", {
    clip: await clipAround(page, panel),
  });

  await page.mouse.move(box.x + box.width * 0.82, box.y + box.height * 0.82);
  await page.waitForTimeout(500);
  await shoot(page, "hero-tilt-bottomright", {
    clip: await clipAround(page, panel),
  });

  await context.close();
}

/* ------------------------------------------------------------ nav underline */

{
  const { context, page } = await openPage(DESKTOP);
  // The header is only 65px tall; a little of the page below it makes the
  // underline's position against the bottom rule legible.
  const strip = { x: 0, y: 0, width: DESKTOP.width, height: 110 };

  await shoot(page, "nav-rest", { clip: strip });
  await page.locator('header nav[aria-label="Main"] a').nth(1).hover();
  await page.waitForTimeout(400);
  await shoot(page, "nav-hover", { clip: strip });

  await context.close();
}

/* --------------------------------------------------- assistant: resting dock */

for (const [label, viewport] of [
  ["desktop", DESKTOP],
  ["mobile", MOBILE],
]) {
  const { context, page } = await openPage(viewport);
  await shoot(page, `dock-launcher-${label}`, {
    clip: {
      x: 0,
      y: Math.round(viewport.height * 0.55),
      width: viewport.width,
      height: Math.round(viewport.height * 0.45),
    },
  });
  await context.close();
}

/* ----------------------------------------------- assistant: error state (stubbed)

   Forced with a stubbed response rather than a real failure, so the styling of
   the alert can be judged without spending a question against the key. */

{
  const { context, page } = await openPage(DESKTOP);

  await page.route("**/api/assistant", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "The assistant is not configured." }),
    }),
  );

  await page.getByRole("button", { name: "Ask a question" }).click();
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "What services do you offer?" }).click();
  await page.waitForSelector('[role="alert"]');
  await page.waitForTimeout(300);

  const dialog = page.locator('[role="dialog"]');
  await shoot(page, "panel-error", { clip: await clipAround(page, dialog, 24) });

  await context.close();
}

/* ------------------------------- assistant: waiting for the first token

   Held open with a stalled response. This is the state every question passes
   through before a token lands, so the resting caret and the Send/Stop swap
   are worth seeing on their own — and stubbing it costs nothing against the
   key's allowance. */

/* The empty state needs no API, so it is captured on the free side of the
   SKIP_LIVE gate — it is also the state most often re-checked. */
for (const [label, viewport] of [
  ["desktop", DESKTOP],
  ["mobile", MOBILE],
]) {
  const { context, page } = await openPage(viewport);
  await page.getByRole("button", { name: "Ask a question" }).click();
  await page.waitForTimeout(600);
  await shoot(page, `panel-empty-${label}`, {
    clip: await clipAround(page, page.locator('[role="dialog"]'), 24),
  });
  await context.close();
}

{
  const { context, page } = await openPage(DESKTOP);

  await page.route("**/api/assistant", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 6_000));
    await route.fulfill({ status: 200, contentType: "text/plain", body: "" });
  });

  await page.getByRole("button", { name: "Ask a question" }).click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "How do I get in touch?" }).click();
  await page.waitForSelector('[role="dialog"] button:has-text("Stop")');
  await page.waitForTimeout(600);

  const dialog = page.locator('[role="dialog"]');
  await shoot(page, "panel-awaiting-token", {
    clip: await clipAround(page, dialog, 24),
  });

  await context.close();
}

if (process.env.SKIP_LIVE) {
  await browser.close();
  console.log(`\n${shots.length} stills in ${OUT}/ (live conversations skipped)`);
  process.exit(0);
}

/* ------------------------------------------ assistant: live states (desktop) */

async function captureConversation(label, viewport, { followUp } = {}) {
  const { context, page } = await openPage(viewport);
  const dialog = page.locator('[role="dialog"]');

  await page.getByRole("button", { name: "Ask a question" }).click();
  await page.waitForTimeout(600);

  await page
    .getByRole("button", { name: "My books are a year behind. Where do I start?" })
    .click();

  /* Grab the first frame that has text on the page but is still streaming.
     The model is fast enough that a fixed wait lands after completion. */
  const streamingText = page.locator('[role="dialog"] li[aria-hidden="true"] p').nth(1);
  let caughtStreaming = false;

  for (let attempt = 0; attempt < 400; attempt += 1) {
    const text = await streamingText.textContent().catch(() => null);
    if (text && text.trim().length > 25) {
      await shoot(page, `panel-streaming-${label}`, {
        clip: await clipAround(page, dialog, 24),
      });
      caughtStreaming = true;
      break;
    }
    await page.waitForTimeout(25);
  }

  if (!caughtStreaming) console.log(`! missed the streaming frame (${label})`);

  await page.waitForSelector('[role="dialog"] button:has-text("Send")', {
    timeout: 30_000,
  });
  await page.waitForTimeout(400);

  await shoot(page, `panel-answered-${label}`, {
    clip: await clipAround(page, dialog, 24),
  });

  if (followUp) {
    await page.locator("#assistant-input").fill(followUp);
    await page.waitForTimeout(200);
    await shoot(page, `panel-composing-${label}`, {
      clip: await clipAround(page, dialog, 24),
    });

    await page.locator("#assistant-input").press("Enter");
    await page.waitForSelector('[role="dialog"] button:has-text("Send")', {
      timeout: 30_000,
    });
    await page.waitForTimeout(400);
    await shoot(page, `panel-two-turns-${label}`, {
      clip: await clipAround(page, dialog, 24),
    });

    // The whole viewport, to see the panel against the page behind it.
    await shoot(page, `panel-in-page-${label}`);
  }

  await context.close();
}

await captureConversation("desktop", DESKTOP, {
  followUp: "How much does that cost?",
});

/* The key allows 8,000 tokens a minute and the prompt is most of that, so the
   next conversation waits rather than collecting a rate-limit screenshot. */
console.log("pausing for the token-per-minute window");
await new Promise((resolve) => setTimeout(resolve, 50_000));

await captureConversation("mobile", MOBILE);

await browser.close();
console.log(`\n${shots.length} stills in ${OUT}/`);
