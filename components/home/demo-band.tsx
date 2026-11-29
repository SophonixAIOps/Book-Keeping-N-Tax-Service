import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { Heading, Text } from "@/components/ui/typography";
import { cta } from "@/lib/site-config";
import { CountUp } from "@/components/financial/count-up";

/* These describe the demo itself — not client outcomes. Keeping them factual
   avoids inventing the usual marketing proof points. */
const stats = [
  { value: "4", label: "working screens", note: "Overview, transactions, reconcile, reports" },
  { value: "6", label: "bank lines to match", note: "With auto-match and a success state" },
  { value: "0", label: "signups required", note: "Open the workspace and click around" },
  { value: "100%", label: "sample data", note: "Fictional, labelled, safe to explore" },
];

const ticker = [
  "Monthly close",
  "Auto-match",
  "Plain-English reports",
  "Receipt capture",
  "Cash runway",
  "Owner sign-off",
  "Bank feeds",
  "Quarterly estimates",
];

export function DemoBand() {
  return (
    <Section tone="ink" spacing="md" className="relative overflow-hidden">
      <div aria-hidden="true" className="aurora pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(247,246,241,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(247,246,241,0.25) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(70% 70% at 30% 30%, black, transparent)",
        }}
      />

      <Container className="relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-eyebrow uppercase text-ink-inverse/55">
              No sales call required
            </p>
            <Heading as="h2" variant="h2" className="mt-3 text-ink-inverse">
              See the whole month before you say hello.
            </Heading>
            <Text className="mt-4 text-ink-inverse/70" measure>
              The live demo is a fictional Portland studio with a month of
              activity. Open it, reconcile the bank, export a report — then
              decide whether the real thing is worth a conversation.
            </Text>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink href={cta.demo.href} variant="inverseSolid" size="lg">
                {cta.demo.label}
              </ButtonLink>
              <Link
                href={cta.primary.href}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-ink-inverse/25 px-5 text-button font-medium text-ink-inverse transition-colors hover:bg-ink-inverse/10"
              >
                Talk to a person
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="grid gap-px overflow-hidden rounded-xl border border-ink-inverse/15 bg-ink-inverse/15 sm:grid-cols-2">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="group bg-ink-surface/80 p-6 transition-colors hover:bg-ink-surface"
                >
                  <p className="font-serif text-[clamp(1.9rem,1.5rem+1.2vw,2.6rem)] leading-none tracking-[-0.03em] text-ink-inverse">
                    <CountUp value={stat.value} />
                  </p>
                  <p className="mt-2 text-[0.78rem] font-medium text-ink-inverse/80">
                    {stat.label}
                  </p>
                  <p className="mt-1 text-[0.7rem] leading-relaxed text-ink-inverse/50">
                    {stat.note}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[0.68rem] text-ink-inverse/40">
              Figures describe this demo, not client results.
            </p>
          </div>
        </div>
      </Container>

      {/* Decorative ticker */}
      <div
        aria-hidden="true"
        className="marquee relative mt-12 overflow-hidden border-y border-ink-inverse/10 py-3"
      >
        <div className="marquee-track flex w-max items-center gap-8">
          {[...ticker, ...ticker, ...ticker, ...ticker].map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="flex shrink-0 items-center gap-8 text-[0.68rem] uppercase tracking-[0.18em] text-ink-inverse/45"
            >
              {item}
              <span className="size-1 rounded-full bg-amber/60" />
            </span>
          ))}
        </div>
      </div>
    </Section>
  );
}
