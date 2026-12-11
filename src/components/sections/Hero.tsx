"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/Reveal";
import { Magnetic } from "@/components/Magnetic";
import { SectionLabel } from "@/components/SectionLabel";
import { site } from "@/data/site";

const HeroCanvas = dynamic(() => import("@/components/webgl/HeroCanvas"), {
  ssr: false,
});

/** Static CSS poster used on coarse pointers / reduced motion / before WebGL mounts. */
function Poster() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(120% 90% at 30% 15%, rgba(228,87,46,0.22), transparent 55%)," +
          "radial-gradient(90% 80% at 80% 60%, rgba(27,73,101,0.35), transparent 60%)," +
          "var(--ink)",
      }}
    />
  );
}

export function Hero() {
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const evaluate = () => setWebgl(!reduce.matches);
    evaluate();
    reduce.addEventListener("change", evaluate);
    return () => reduce.removeEventListener("change", evaluate);
  }, []);

  return (
    <section
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden"
      aria-label="Introduction"
    >
      <div className="absolute inset-0">
        <Poster />
        {webgl && <HeroCanvas />}
      </div>

      <header className="shell relative z-10 flex items-center justify-between pt-7">
        <span
          className="mono-label fade-up"
          style={{ color: "var(--fg)", animationDelay: "0.1s" }}
        >
          Manas Dubey
        </span>
        <span
          className="mono-label fade-up hidden sm:block"
          style={{ animationDelay: "0.2s" }}
        >
          SDE / AI Engineer
        </span>
        <span
          className="mono-label fade-up flex items-center gap-6"
          style={{ animationDelay: "0.3s" }}
        >
          <a
            href={site.voiceBot}
            target="_blank"
            rel="noreferrer"
            className="link-wipe transition-colors hover:text-[color:var(--fg)]"
          >
            Talk to me ↗
          </a>
          <span className="hidden sm:inline">© 2026</span>
        </span>
      </header>

      <div className="shell relative z-10 pb-[8vh]">
        <SectionLabel
          className="mb-6 fade-up"
          style={{ animationDelay: "0.35s" }}
        >
          Selected work · 2025 / 2026
        </SectionLabel>
        <h1 className="display-xl max-w-[16ch]">
          <Reveal as="span" immediate delay={80}>
            Curiosity,
          </Reveal>{" "}
          <Reveal as="span" immediate delay={220}>
            <span
              style={{
                color: "var(--accent)",
                fontFamily: "var(--font-script)",
                fontWeight: 700,
                fontStyle: "normal",
                letterSpacing: "0.01em",
                lineHeight: 0.9,
              }}
            >
              Compiled.
            </span>
          </Reveal>
        </h1>
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <p
            className="max-w-[42ch] text-[color:var(--muted)] fade-up"
            style={{ animationDelay: "0.5s" }}
          >
            I&rsquo;m a software engineer who likes moving between domains. The
            four projects below reach into legal, finance, and travel, each one
            built on the LLM infrastructure and retrieval I work on underneath.
          </p>
          <div className="fade-up shrink-0 self-start" style={{ animationDelay: "0.6s" }}>
            <Magnetic strength={0.4}>
              <a
                href="#work"
                aria-label="View the work"
                className="inline-flex h-11 w-11 items-center justify-center"
                style={{ color: "var(--fg)" }}
              >
                <span className="cue-arrow font-display text-4xl leading-none">↓</span>
              </a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
