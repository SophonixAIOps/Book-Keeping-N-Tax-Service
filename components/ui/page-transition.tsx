import { ViewTransition } from "react";
import type { ReactNode } from "react";

/** Lifts and fades a route's content as it replaces the previous one.

    Deliberately not a directional slide: these are four peer pages with no
    hierarchy for a direction to encode, and moving the whole viewport
    sideways is the motion most likely to trouble a reader who is sensitive
    to it. The animation itself lives in `globals.css` under `.page-step`.

    The single wrapping element is required, not incidental: `ViewTransition`
    names one inner DOM node, and a page returning a fragment of sections
    gives it nothing to name. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-step" exit="page-step">
      <div>{children}</div>
    </ViewTransition>
  );
}
