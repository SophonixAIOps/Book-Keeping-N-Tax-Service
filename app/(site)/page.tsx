import type { Metadata } from "next";
import { PageTransition } from "@/components/ui/page-transition";
import { HomeHero } from "@/components/home/home-hero";
import { TrustStrip } from "@/components/home/trust-strip";
import { ProductTour } from "@/components/home/product-tour";
import { DemoBand } from "@/components/home/demo-band";
import { ServicesOverview } from "@/components/home/services-overview";
import { MoreThanNumbers } from "@/components/home/more-than-numbers";
import { WhyClearLedger } from "@/components/home/why-clearledger";
import { ProcessSection } from "@/components/home/process-section";
import { Faq } from "@/components/home/faq";
import { ClientPerspectives } from "@/components/home/client-perspectives";
import { CTASection } from "@/components/sections/cta-section";
import { JsonLd } from "@/components/seo/json-ld";
import { cta } from "@/lib/site-config";
import { canonicalFor, pageSeo, socialFor } from "@/lib/seo";
import { pageGraph } from "@/lib/schema";

/* No `title`: the root `default` is already the brand-led form this page wants,
   so it stays a genuine site-wide fallback rather than being restated here. */
export const metadata: Metadata = {
  description: pageSeo["/"].description,
  ...socialFor("/"),
  alternates: canonicalFor("/"),
};

export default function HomePage() {
  return (
    <PageTransition>
      <JsonLd data={pageGraph("/")} />
      <HomeHero />
      <TrustStrip />
      <ProductTour />
      <ServicesOverview />
      <DemoBand />
      <MoreThanNumbers />
      <WhyClearLedger />
      <ProcessSection />
      <Faq />
      <ClientPerspectives />
      <CTASection
        tone="accent"
        spacing="lg"
        align="center"
        heading="Let’s Make Your Finances Easier."
        description="Whether your books need ongoing attention or simply need to be brought back into order, let’s talk about what your business needs."
        action={cta.primary}
        secondaryAction={cta.secondary}
      />
    </PageTransition>
  );
}
