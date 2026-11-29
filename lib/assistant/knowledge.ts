/**
 * The only facts the assistant is allowed to answer from.
 *
 * Composed at module load from `lib/site-config.ts` and
 * `components/services/services-data.ts` rather than retyped, so the assistant
 * cannot describe a service the site does not offer or quote a summary the
 * Services page has since reworded. If the copy changes, this changes with it.
 */

import { serviceDetails } from "@/components/services/services-data";
import {
  contact,
  cta,
  location,
  mainNav,
  services,
  siteConfig,
} from "@/lib/site-config";

const joinList = (items: readonly string[]) => items.join("; ");

/* Summary and coverage only. The long per-service `description`, the `audience`
   list (covered once globally below) and `benefits` were all dropped from the
   corpus deliberately: the key's token-per-minute allowance is small enough
   that a fuller prompt costs a visitor their second question. Summary plus
   coverage is what questions actually land on, and the page link carries the
   rest. */
function serviceSection(service: (typeof services)[number]) {
  const detail = serviceDetails[service.id];

  return [
    `## ${service.label} — ${service.href}`,
    service.summary,
    `Covers: ${joinList(detail.coverage)}`,
    // The notes on the Services page are the firm's own stated limits, carried
    // through verbatim and flagged as mandatory: they are the exact points an
    // unguided model would otherwise overstate.
    detail.note && `MUST STATE whenever this comes up: ${detail.note}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/* Every audience the services themselves name, deduplicated. Derived rather
   than listed so the assistant's answer to "do you work with people like me?"
   stays tied to what the Services page actually claims. */
const audiences = [
  ...new Set(services.flatMap((service) => serviceDetails[service.id].audience)),
];

/* `location` exists so a real address can be filled in later. Until one is,
   every field is null — and the assistant has to know that the absence is the
   fact, not a gap for it to fill. */
const knownLocation = Object.entries(location).filter(
  ([, value]) => value !== null,
);

const locationSection = knownLocation.length
  ? knownLocation.map(([field, value]) => `${field}: ${value}`).join("\n")
  : "Nothing is published about where the firm is based: no street address, no city, no region, no country, no service area, no Google Business Profile. Treat all of it as unknown.";

export const groundingContext = `
# ClearLedger
${siteConfig.legalName}. ${siteConfig.descriptor}. ${siteConfig.tagline}

A fictional firm, and the site says so. No verified testimonials, no published
credentials, no track record to cite.

Pages: / (Home), ${mainNav.map((item) => `${item.href} (${item.label})`).join(", ")}
The consultation form is on ${cta.primary.href} — the one place a visitor can
start anything, so price, timing, scope and fit questions all belong there.

# Services — exactly ${services.length}, no others
${services.map(serviceSection).join("\n\n")}

For more on any service than the lines above, point to its page link.

# Who the work is shaped around
${joinList(audiences)}
Situations the site names, not a closed list, and not a claim about who has
actually been worked with.

# Contact
Phone ${contact.phone}. Email ${contact.email}.
${contact.hours.map((entry) => `${entry.days}: ${entry.time}`).join(". ")}

Both are non-routable placeholders — the 555-01xx range and the reserved
.example domain exist for fiction. Listed for reference, deliberately not
links, and nobody can be reached through them. Say so if a visitor looks about
to try.

# Location
${locationSection}
`.trim();
