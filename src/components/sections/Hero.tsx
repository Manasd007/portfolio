import { Magnetic } from "@/components/Magnetic";
import { HeroCompile } from "@/components/HeroCompile";
import { site } from "@/data/site";

export function Hero() {
  return (
    <section
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden"
      aria-label="Introduction"
    >
      <HeroCompile />

      <header className="shell relative z-10 flex items-center justify-between pt-7">
        <span className="mono-label text-[color:var(--fg)]">{site.name}</span>
        <span className="mono-label hidden sm:block">{site.role}</span>
        <a
          href={site.voiceBot}
          target="_blank"
          rel="noreferrer"
          className="mono-label link-wipe press tap transition-colors hover:text-[color:var(--fg)]"
        >
          Talk to me
        </a>
      </header>

      <div className="shell relative z-10 pb-[8vh]">
        <h1 className="display-xl max-w-[16ch]">Curiosity, compiled.</h1>
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-[42ch] text-[color:var(--muted)]">
            I&rsquo;m a software engineer who likes moving between domains. The
            four projects below reach into legal, finance, and travel, each one
            built on the LLM infrastructure and retrieval I work on underneath.
          </p>
          <div className="shrink-0 self-start">
            <Magnetic strength={0.4}>
              <a
                href="#work"
                aria-label="View the work"
                className="press inline-flex h-11 w-11 items-center justify-center text-[color:var(--fg)]"
              >
                <span className="font-display text-4xl leading-none">↓</span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
