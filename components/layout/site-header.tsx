import Link from "next/link";
import { Wordmark } from "@/components/layout/wordmark";
import { DesktopNav } from "@/components/navigation/desktop-nav";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { ButtonLink } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/icons";
import { cta, demo } from "@/lib/site-config";

/** Server component: only the two nav pieces that need pathname or state are
    client components, which keeps the header's JS payload minimal. */
export function SiteHeader() {
  return (
    /* Named so the route transition leaves it alone. Unnamed, the header
       would be folded into the root snapshot and cross-faded against an
       identical copy of itself, which only makes it shimmer. */
    <header
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-50 border-b border-border/80 bg-canvas/80 backdrop-blur-xl backdrop-saturate-150"
    >
      <div className="gutter mx-auto flex h-16 max-w-page items-center justify-between gap-6">
        <Wordmark />

        <nav aria-label="Main" className="hidden md:block">
          <DesktopNav />
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href={demo.href}
            className="group inline-flex items-center gap-2 text-nav text-ink-secondary transition-colors [transition-duration:var(--duration-fast)] hover:text-ink"
          >
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-positive opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-positive" />
            </span>
            {demo.label}
            <ArrowRightIcon
              size={14}
              className="transition-transform [transition-duration:var(--duration-fast)] group-hover:translate-x-0.5"
            />
          </Link>

          <ButtonLink href={cta.primary.href} size="sm">
            {cta.primary.label}
          </ButtonLink>
        </div>

        <MobileNav />
      </div>
    </header>
  );
}
