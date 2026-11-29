import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Instrument_Serif } from "next/font/google";
import { siteConfig } from "@/lib/site-config";
import { siteTitle, siteUrl } from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

/* Social images are deliberately absent, and `metadataBase` only appears once
   `NEXT_PUBLIC_SITE_URL` is supplied at build time: this demo has no canonical
   domain yet, and inventing one would put a fictional URL in the markup. */
export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: siteTitle,
    template: `%s — ${siteConfig.legalName}`,
  },
  description: siteConfig.tagline,
};

export const viewport: Viewport = {
  themeColor: "#fbfaf6",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  /* `globals.css` sets `scroll-behavior: smooth` for in-page anchors. Next 16 no
     longer neutralises that during route transitions unless it is told to, so
     without `data-scroll-behavior` a route change animates the scroll to top. */
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
