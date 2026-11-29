"use client";

import { useRef } from "react";
import type { PointerEvent } from "react";
import { CheckIcon, TrendUpIcon } from "@/components/icons";
import { SparkleIcon } from "@/components/app-icons";
import { closeTasks } from "@/lib/demo-data";

const closeDone = closeTasks.filter((task) => task.done).length;
const closePercent = Math.round((closeDone / closeTasks.length) * 100);

/**
 * The hero's product vignette. Everything is CSS/SVG — no canvas, no images —
 * and the parallax writes two custom properties straight to the stage so a
 * pointer move never re-renders React. Pointer input is ignored for
 * reduced-motion readers, who still get the fully composed scene.
 */
export function HeroScene() {
  const scene = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const node = scene.current;
    if (!node) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      event.pointerType === "touch"
    ) {
      return;
    }

    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      node.dataset.pointer = "true";
      node.style.setProperty("--rx", (x * 7).toFixed(2));
      node.style.setProperty("--ry", (y * 6).toFixed(2));
    });
  };

  const leave = () => {
    const node = scene.current;
    if (!node) return;
    cancelAnimationFrame(frame.current);
    node.dataset.pointer = "false";
    node.style.setProperty("--rx", "0");
    node.style.setProperty("--ry", "0");
  };

  return (
    <div
      ref={scene}
      onPointerMove={move}
      onPointerLeave={leave}
      className="scene relative mx-auto w-full max-w-[580px] select-none"
      aria-label="Illustration of the ClearLedger workspace"
      role="img"
    >
      {/* Atmosphere behind the sheets */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-14%] -z-10"
        style={{
          background:
            "radial-gradient(58% 52% at 58% 42%, color-mix(in oklab, var(--color-sage) 85%, transparent), transparent 72%), radial-gradient(44% 40% at 22% 78%, color-mix(in oklab, var(--color-amber) 16%, transparent), transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="orbit pointer-events-none absolute left-[6%] top-[4%] -z-10 size-[88%] rounded-full border border-dashed border-accent-border/70"
      >
        <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-accent/40" />
        <span className="absolute bottom-[12%] right-[3%] size-1.5 rounded-full bg-amber/60" />
      </div>

      <div className="scene-stage relative aspect-[10/11] w-full">
        {/* -------------------------------------------------------------
            BACK SHEET — the ledger behind the dashboard
            ------------------------------------------------------------- */}
        <div
          aria-hidden="true"
          className="scene-layer absolute left-[15%] top-[1%] w-[74%]"
          style={{
            transform: "rotateY(-19deg) rotateX(10deg) translateZ(-120px)",
            opacity: 0.9,
          }}
        >
          <div className="scene-float scene-float--slow overflow-hidden rounded-2xl border border-border bg-surface/90 p-4 shadow-raised [animation-delay:-2s]">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="h-1.5 w-24 rounded-full bg-app-sunken" />
              <span className="h-1.5 w-8 rounded-full bg-app-sunken/70" />
            </div>
            <div className="mt-3 space-y-2.5">
              {[92, 78, 86, 70, 82].map((width, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-app-sunken/80" />
                  <span
                    className="h-1.5 rounded-full bg-app-sunken/80"
                    style={{ width: `${width}%` }}
                  />
                  <span className="ml-auto h-1.5 w-8 shrink-0 rounded-full bg-app-sunken/60" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------
            MAIN DASHBOARD SHEET
            ------------------------------------------------------------- */}
        <div
          className="scene-layer absolute left-[19%] top-[16%] w-[78%]"
          style={{ transform: "rotateY(-9deg) rotateX(5deg)" }}
        >
          <div className="scene-sheet scene-float overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-md bg-accent text-[0.5rem] font-semibold text-accent-foreground">
                  J&amp;P
                </span>
                <div>
                  <p className="text-[0.62rem] font-semibold leading-tight text-ink">
                    Juniper &amp; Pine Studio
                  </p>
                  <p className="text-[0.55rem] leading-tight text-ink-tertiary">
                    November close
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber/25 bg-amber/[0.08] px-1.5 py-0.5 text-[0.52rem] font-medium text-amber">
                <span className="size-1 rounded-full bg-amber" />
                {closePercent}% done
              </span>
            </div>

            <div className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 pb-2 pt-4">
              <div>
                <p className="text-[0.56rem] font-semibold uppercase tracking-[0.12em] text-ink-tertiary">
                  Net profit
                </p>
                <p className="mt-1 font-serif text-[1.65rem] leading-none tracking-[-0.02em] text-ink">
                  $52,420
                </p>
                <p className="mt-1.5 flex items-center gap-1 text-[0.56rem] font-medium text-positive">
                  <TrendUpIcon className="size-2.5" />
                  +8.2% vs. October
                </p>
              </div>

              <div className="relative flex size-[62px] items-center justify-center">
                <svg viewBox="0 0 62 62" className="size-full -rotate-90">
                  <circle
                    cx="31"
                    cy="31"
                    r="26"
                    fill="none"
                    stroke="var(--color-surface-sunken)"
                    strokeWidth="5"
                  />
                  <circle
                    cx="31"
                    cy="31"
                    r="26"
                    fill="none"
                    stroke="var(--color-accent)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 26}
                    strokeDashoffset={2 * Math.PI * 26 * (1 - closePercent / 100)}
                  />
                </svg>
                <span className="absolute text-[0.58rem] font-semibold text-ink">
                  {closePercent}%
                </span>
              </div>
            </div>

            {/* Mini bar chart */}
            <div className="px-4 pb-3 pt-2">
              <div className="flex h-[52px] items-end gap-1.5">
                {[42, 48, 45, 56, 52, 64, 61, 74, 70, 84, 80, 96].map(
                  (height, index) => (
                    <span
                      key={index}
                      className="chart-bar w-full rounded-sm"
                      style={{
                        height: `${height}%`,
                        background:
                          index === 11
                            ? "var(--color-accent)"
                            : "color-mix(in oklab, var(--color-accent) 22%, transparent)",
                        ["--bar-i" as string]: index,
                      }}
                    />
                  ),
                )}
              </div>
              <div className="mt-1.5 flex justify-between text-[0.46rem] text-ink-tertiary">
                <span>Dec</span>
                <span>Mar</span>
                <span>Jun</span>
                <span>Sep</span>
                <span className="font-medium text-ink">Nov</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-border px-4 py-3">
              {[
                { name: "Stripe transfer", meta: "Invoice #1184 · Meridian", amount: "+$12,400" },
                { name: "Gusto payroll", meta: "4 employees · Nov 24", amount: "−$6,040" },
              ].map((row) => (
                <div key={row.name} className="flex items-center gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-positive/10 text-positive">
                    <CheckIcon className="size-2.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.6rem] font-medium text-ink">
                      {row.name}
                    </span>
                    <span className="block truncate text-[0.5rem] text-ink-tertiary">
                      {row.meta}
                    </span>
                  </span>
                  <span
                    className={
                      row.amount.startsWith("+")
                        ? "text-[0.6rem] font-semibold tabular-nums text-positive"
                        : "text-[0.6rem] font-semibold tabular-nums text-ink"
                    }
                  >
                    {row.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------
            FLOATING MATCH CARD
            ------------------------------------------------------------- */}
        <div
          className="scene-layer absolute right-[1%] top-[3%] w-[42%]"
          style={{ transform: "translateZ(80px)" }}
        >
          <div className="scene-float rounded-xl border border-positive/25 bg-surface p-3 shadow-float [animation-delay:-3.5s]">
            <div className="flex items-center gap-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-positive text-white">
                <CheckIcon className="size-3.5" />
              </span>
              <div>
                <p className="text-[0.6rem] font-semibold leading-tight text-ink">
                  6 lines matched
                </p>
                <p className="text-[0.52rem] leading-tight text-ink-tertiary">
                  Checking reconciled
                </p>
              </div>
            </div>
            <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-surface-sunken">
              <span className="block h-full w-full rounded-full bg-positive" />
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------
            FLOATING RUNWAY CARD
            ------------------------------------------------------------- */}
        <div
          className="scene-layer absolute bottom-[8%] left-[1%] w-[46%]"
          style={{ transform: "translateZ(110px)" }}
        >
          <div className="scene-float rounded-xl border border-border bg-surface p-3 shadow-float [animation-delay:-1.2s]">
            <div className="flex items-start justify-between">
              <p className="text-[0.52rem] font-semibold uppercase tracking-[0.1em] text-ink-tertiary">
                Cash runway
              </p>
              <span className="rounded-full bg-sage px-1.5 py-0.5 text-[0.46rem] font-medium text-accent">
                Healthy
              </span>
            </div>
            <p className="mt-1 font-serif text-[1.05rem] leading-none text-ink">
              7.2 months
            </p>
            <svg
              viewBox="0 0 100 22"
              className="mt-2 h-5 w-full"
              aria-hidden="true"
            >
              <path
                d="M2 17 L14 15 L26 16 L38 12 L50 13 L62 9 L74 10 L86 6 L98 4"
                fill="none"
                stroke="var(--color-positive)"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* -------------------------------------------------------------
            FLOATING AI CHIP
            ------------------------------------------------------------- */}
        <div
          className="scene-layer absolute bottom-[1%] right-[4%]"
          style={{ transform: "translateZ(140px)" }}
        >
          <div className="scene-float flex items-center gap-1.5 rounded-full border border-border bg-surface/95 py-1.5 pl-2 pr-3 shadow-float [animation-delay:-5s]">
            <span className="flex size-4 items-center justify-center rounded-full bg-amber/15 text-amber">
              <SparkleIcon className="size-2.5" />
            </span>
            <span className="text-[0.55rem] font-medium text-ink">
              AI categorized 14 transactions
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
