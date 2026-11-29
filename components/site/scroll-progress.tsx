"use client";

import { useEffect, useRef } from "react";

/** A hairline read-progress bar pinned above the header.
 *
 *  Written straight to the node's scale via a ref rather than through state:
 *  scroll fires continuously, and re-rendering a React tree on every frame to
 *  move a 2px line is the expensive way to draw it. The bar is decorative, so
 *  it is hidden from assistive tech. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      node.style.transform = `scaleX(${progress})`;
      node.style.opacity = progress > 0.005 ? "1" : "0";
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-70 h-[2px]"
    >
      <div
        ref={ref}
        className="h-full origin-left scale-x-0 bg-accent opacity-0 transition-opacity [transition-duration:var(--duration-base)]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, var(--color-accent), #4f7d5f 55%, #b08a4f)",
        }}
      />
    </div>
  );
}
