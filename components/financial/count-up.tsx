"use client";

import { useEffect, useRef } from "react";

/** Splits a pre-formatted figure into currency mark, digits and unit —
    "$84,240" or "12.4%". The digit group is lazy-prefixed so a leading "$"
    is claimed by the prefix rather than swallowed by the number. */
const FIGURE = /^(\D*?)([\d,]+(?:\.\d+)?)(\D*)$/;

const DURATION = 900;

/** Counts a financial figure up to its value as it scrolls into view.

    The figure is rendered twice: a visual copy the effect rewrites frame by
    frame, and a screen-reader copy holding the real value, so assistive
    technology is never read a half-finished number. The visual copy ships
    from the server already at its final value, which is also what a client
    with no scripting or reduced motion keeps. */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    /* Anything that is not a plain figure — a range, a date, a dash — is left
       exactly as the server rendered it. */
    const parsed = FIGURE.exec(value);
    if (!parsed) return;

    const [, prefix, digits, suffix] = parsed;
    const target = Number(digits.replace(/,/g, ""));
    if (!Number.isFinite(target)) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion || !("IntersectionObserver" in window)) return;

    /* Grouping and precision are copied from the source string rather than
       assumed, so the count never renders a shape the figure itself does not
       have — no stray decimals, no commas where the author used none. */
    const decimals = digits.includes(".")
      ? digits.split(".")[1].length
      : 0;
    const format = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: digits.includes(","),
    });

    let frame = 0;
    let startedAt = 0;

    const step = (now: number) => {
      if (!startedAt) startedAt = now;
      const progress = Math.min((now - startedAt) / DURATION, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      if (progress < 1) {
        node.textContent = `${prefix}${format.format(target * eased)}${suffix}`;
        frame = requestAnimationFrame(step);
      } else {
        /* Land on the author's string, not a reformatted approximation of it. */
        node.textContent = value;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.4 },
    );

    node.textContent = `${prefix}${format.format(0)}${suffix}`;
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <>
      <span ref={ref} aria-hidden="true">
        {value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}
