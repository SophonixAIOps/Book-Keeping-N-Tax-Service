import type { MetadataRoute } from "next";
import { absoluteUrl, siteUrl } from "@/lib/seo";

/**
 * The four public routes stay crawlable. `/design-system` and the `/app` demo
 * workspace are disallowed as well as `noindex` so neither a specimen page nor
 * a fictional set of books can compete with the real pages.
 *
 * The `sitemap` line is omitted until an origin is configured — the reference
 * has to be absolute to be usable.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/design-system", "/app"],
    },
    ...(siteUrl ? { sitemap: absoluteUrl("/sitemap.xml") } : {}),
  };
}
