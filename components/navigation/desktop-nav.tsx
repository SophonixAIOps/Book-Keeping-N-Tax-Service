"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { mainNav } from "@/lib/site-config";

export function DesktopNav() {
  const pathname = usePathname();

  return (
    <ul className="flex items-center gap-8">
      {mainNav.map((item) => {
        const active = pathname === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                /* `nav-link` owns the underline: it wipes in from the leading
                   edge and retracts toward the trailing one, so the rule reads
                   as following the pointer rather than blinking on. */
                "nav-link inline-flex h-16 items-center text-nav transition-colors",
                "[transition-duration:var(--duration-fast)] [transition-timing-function:var(--ease-out-soft)]",
                active ? "text-ink" : "text-ink-secondary hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
