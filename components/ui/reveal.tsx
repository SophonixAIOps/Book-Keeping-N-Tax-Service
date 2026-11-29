"use client";

import { useEffect, useRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Flips `data-revealed` on a node the first time it scrolls into view.
    The flag lives on the DOM node rather than in React state — it is a
    one-way visual effect, so re-rendering the subtree for it is wasted work. */
function useRevealOnce() {
  /* Callback ref rather than a typed object ref: the node may be any of
     several tags, and all of them are HTMLElement. */
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reveal = () => node.setAttribute("data-revealed", "true");

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal();
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (node: HTMLElement | null) => {
    ref.current = node;
  };
}

type RevealProps = {
  /** Stagger sibling reveals, in milliseconds. */
  delay?: number;
  /** Render as a list item so a reveal can sit legally inside `ol`/`ul`. */
  as?: "div" | "li";
  /* Attributes are typed against HTMLElement, the common base of both tags,
     so handlers stay assignable whichever one is rendered. */
} & HTMLAttributes<HTMLElement>;

/** Fades content up once it scrolls into view. */
export function Reveal({
  delay = 0,
  as: Tag = "div",
  className,
  style,
  ...props
}: RevealProps) {
  const setRef = useRevealOnce();

  return (
    <Tag
      ref={setRef}
      data-revealed="false"
      className={cn("reveal", className)}
      style={{ transitionDelay: delay ? `${delay}ms` : undefined, ...style }}
      {...props}
    />
  );
}

type StaggerProps = {
  /** Gap between consecutive children, in milliseconds. */
  step?: number;
  as?: "div" | "ul" | "ol";
} & HTMLAttributes<HTMLElement>;

/** Reveals its own children in sequence rather than fading as one block.
    The group is the trigger and does not fade itself, so the rows are the
    only thing animating and there is no second fade layered over them. */
export function Stagger({
  step,
  as: Tag = "div",
  className,
  style,
  ...props
}: StaggerProps) {
  const setRef = useRevealOnce();

  return (
    <Tag
      ref={setRef}
      data-revealed="false"
      className={cn("stagger", className)}
      style={{
        ...(step ? { ["--stagger-step" as string]: `${step}ms` } : {}),
        ...style,
      }}
      {...props}
    />
  );
}
