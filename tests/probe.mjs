import { chromium } from "playwright";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3100";
const browser = await chromium.launch(
  process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {},
);

const context = await browser.newContext({ viewport: { width: 375, height: 780 } });
const page = await context.newPage();

const failed = [];
page.on("response", (r) => {
  if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
});
page.on("requestfailed", (r) =>
  failed.push(`FAILED ${r.url()} :: ${r.failure()?.errorText}`),
);

await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);

console.log("--- failed requests ---");
for (const f of failed) console.log("  " + f);
if (!failed.length) console.log("  none");

/* Did React actually hydrate the toggle? A hydrated node carries React's
   internal props key; an un-hydrated one is plain SSR markup. */
const hydration = await page.evaluate(() => {
  const btn = document.querySelector('button[aria-controls="mobile-nav-panel"]');
  if (!btn) return { found: false };
  const keys = Object.keys(btn);
  return {
    found: true,
    reactKeys: keys.filter((k) => k.startsWith("__react")),
    scripts: [...document.querySelectorAll("script[src]")].length,
    pointerEventsAtToggle: (() => {
      const r = btn.getBoundingClientRect();
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return top ? `${top.tagName}.${String(top.className).slice(0, 50)}` : null;
    })(),
  };
});
console.log("--- hydration ---");
console.log(JSON.stringify(hydration, null, 2));

await browser.close();
