import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { AssistantDock } from "@/components/assistant/assistant-dock";
import { ScrollProgress } from "@/components/site/scroll-progress";
import { Ambient } from "@/components/site/ambient";

import type { ReactNode } from "react";

/** Chrome for every public marketing route. The product demo lives in its own
 *  route group with its own shell, so the marketing header and footer never
 *  have to be conditionally hidden. */
export default function SiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <a
        href="#main-content"
        className="absolute left-4 top-4 z-60 inline-flex h-11 -translate-y-24 items-center rounded-md border border-border-ink bg-surface px-4 text-button text-ink transition-transform [transition-duration:var(--duration-fast)] focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      <Ambient />
      <ScrollProgress />

      <div className="relative z-10 flex min-h-dvh flex-col">
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>

      {/* Last in the document so the panel falls at the end of the tab
          order, after the page it is answering about. */}
      <AssistantDock />
    </>
  );
}
