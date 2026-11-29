import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { ButtonLink } from "@/components/ui/button";
import { cta } from "@/lib/site-config";
import { HeroScene } from "@/components/home/hero-scene";

const headline: { text: string; accent?: boolean }[][] = [
  [{ text: "Clear" }, { text: "books." }],
  [{ text: "Confident", accent: true }, { text: "decisions." }],
];

export function HomeHero() {
  let index = 0;

  return (
    <Section
      spacing="lg"
      className="relative overflow-hidden pb-[clamp(4rem,9vw,7.5rem)] pt-[clamp(2.5rem,6vw,5rem)]"
    >
      {/* Hero-local atmosphere: a warm field behind the type and a soft
          horizon under the scene. Purely decorative. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(52% 48% at 12% 18%, color-mix(in oklab, var(--color-sage) 55%, transparent), transparent 72%), radial-gradient(46% 46% at 86% 32%, color-mix(in oklab, var(--color-amber) 10%, transparent), transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-border-strong to-transparent"
      />

      <Container className="relative">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-6">
          {/* -------------------------------------------------------------
              COPY
              ------------------------------------------------------------- */}
          <div className="lg:col-span-6 xl:col-span-6">
            <p className="hero-fade inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1.5 text-[0.7rem] font-medium text-ink-secondary backdrop-blur-sm">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-positive opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-positive" />
              </span>
              Bookkeeping, tax &amp; payroll for US small business
            </p>

            <h1 className="mt-6 font-serif text-[clamp(2.7rem,2rem+3.6vw,4.6rem)] leading-[0.98] tracking-[-0.035em] text-ink">
              {headline.map((line, lineIndex) => (
                <span key={lineIndex} className="block">
                  {line.map((word) => {
                    const i = index++;
                    return (
                      <span key={word.text}>
                        <span
                          className={
                            word.accent
                              ? "hero-word italic text-accent"
                              : "hero-word"
                          }
                          style={{ ["--i" as string]: i }}
                        >
                          {word.text}
                        </span>
                        {word.text !== "decisions." && " "}
                      </span>
                    );
                  })}
                </span>
              ))}
            </h1>

            <p
              className="hero-rise mt-6 max-w-[34rem] text-[1.02rem] leading-relaxed text-ink-secondary"
              style={{ ["--hero-delay" as string]: "620ms" }}
            >
              Your books, kept current every month and explained in plain
              English. No jargon, no surprise invoices — just a clear view of
              what your business earned and what to do next.
            </p>

            <div
              className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
              style={{ ["--hero-delay" as string]: "760ms" }}
            >
              <ButtonLink href={cta.demo.href} size="lg" className="group">
                {cta.demo.label}
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </ButtonLink>
              <ButtonLink
                href={cta.primary.href}
                variant="secondary"
                size="lg"
              >
                {cta.primary.label}
              </ButtonLink>
            </div>

            <ul
              className="hero-fade mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.72rem] text-ink-tertiary"
              style={{ ["--hero-delay" as string]: "900ms" }}
            >
              {[
                "No signup",
                "Fictional sample data",
                "Every button works",
              ].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <span className="flex size-4 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <svg
                      viewBox="0 0 12 12"
                      className="size-2.5"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.5 6.2 4.8 8.5 9.5 3.8"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* -------------------------------------------------------------
              SCENE
              ------------------------------------------------------------- */}
          <div
            className="hero-fade lg:col-span-6 lg:pl-6 xl:pl-10"
            style={{ ["--hero-delay" as string]: "380ms" }}
          >
            <HeroScene />
          </div>
        </div>
      </Container>
    </Section>
  );
}
