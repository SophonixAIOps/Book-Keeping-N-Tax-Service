"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type TiltProps = {
  children: ReactNode;
  className?: string;
  /** Peak rotation in degrees, reached at the panel's edge. */
  max?: number;
};

/** Tips a panel away beneath the pointer, the way a sheet on a desk gives
    under the finger resting on it — the corner nearest the cursor recedes and
    the far corner rises. The rotation is written to custom properties rather
    than React state — as in `Reveal`, it is a transient visual effect and
    re-rendering the subtree for every frame of it would be wasted work.

    The resting transform is defined in CSS, so a client that never runs this
    gets a correctly composed flat panel rather than an unstyled one. */
export function Tilt({ children, className, max = 4 }: TiltProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    /* Nothing to track on a touch screen: the only pointer is a tap, already
       hidden under the finger making it. */
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!finePointer || reducedMotion) return;

    const panel = root.querySelector<HTMLElement>("[data-tilt-panel]");
    if (!panel) return;

    let frame = 0;

    const track = (clientX: number, clientY: number) => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;

      /* Signs orient the panel's face toward the pointer: a positive
         rotateX pushes the top edge away, so the half nearest the pointer
         is the half that recedes. */
      panel.style.setProperty("--tilt-x", `${(0.5 - y) * 2 * max}deg`);
      panel.style.setProperty("--tilt-y", `${(x - 0.5) * 2 * max}deg`);
      panel.style.setProperty("--sheen-x", `${x * 100}%`);
      panel.style.setProperty("--sheen-y", `${y * 100}%`);
    };

    const onPointerMove = (event: PointerEvent) => {
      const { clientX, clientY } = event;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => track(clientX, clientY));
    };

    const onPointerEnter = () => root.setAttribute("data-tilting", "true");

    const onPointerLeave = () => {
      cancelAnimationFrame(frame);
      root.setAttribute("data-tilting", "false");
      panel.style.setProperty("--tilt-x", "0deg");
      panel.style.setProperty("--tilt-y", "0deg");
    };

    root.addEventListener("pointerenter", onPointerEnter);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointerenter", onPointerEnter);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [max]);

  return (
    <div ref={rootRef} className={cn("tilt", className)} data-tilting="false">
      {children}
    </div>
  );
}
