"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/motion";
import { projects, type Project } from "@/data/projects";
import { Magnetic } from "@/components/Magnetic";
import { Crown } from "@/components/Crown";
import { readableOn } from "@/lib/readable";

const stage = (delay: number) => ({ animationDelay: `${delay}s` });

export function CaseStudy({ project: p }: { project: Project }) {
  const i = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(i + 1) % projects.length];
  const position = i + 1;
  const heroInk = readableOn(p.accent);
  const slides = p.slides ?? [];
  const hasMedia = slides.length > 0;

  return (
    <main
      id="main"
      key={p.slug}
      className="page-fade"
      style={{ "--accent": p.accent } as CSSProperties}
    >
      <nav className="shell flex items-center justify-between border-b-2 border-[color:var(--fg)] py-5">
        <Link href="/#work" className="mono-label press tap hover:text-[color:var(--fg)]">
          All work
        </Link>
        <span className="mono-label">
          Project {position} of {projects.length}
        </span>
      </nav>

      <header
        className="border-b-2 border-[color:var(--fg)]"
        style={{ background: p.accent, color: heroInk }}
      >
        <div className="shell grid grid-cols-12 items-center gap-y-12 py-[9vh] lg:gap-x-10">
          <div className={hasMedia ? "col-span-12 lg:col-span-6" : "col-span-12"}>
            <h1
              className={`mask-reveal font-display uppercase leading-[0.8] tracking-[-0.03em] ${
                hasMedia ? "text-[clamp(2.75rem,7vw,6.5rem)]" : "text-[clamp(3rem,13vw,10.5rem)]"
              }`}
              style={stage(0)}
            >
              {p.name}
            </h1>
            <p
              className="mask-reveal mt-6 max-w-[46ch] text-[clamp(1.1rem,1.8vw,1.5rem)] font-medium leading-snug"
              style={stage(0.16)}
            >
              {p.tagline}
            </p>
          </div>
          {hasMedia && (
            <div className="mask-reveal col-span-12 lg:col-span-6" style={stage(0.3)}>
              <BrowserFrame project={p} ink={heroInk}>
                <Slideshow slides={slides} ink={heroInk} name={p.name} />
              </BrowserFrame>
            </div>
          )}
        </div>
      </header>

      <dl
        className="mask-reveal shell grid grid-cols-2 gap-6 border-b-2 border-[color:var(--fg)] py-6 sm:grid-cols-4"
        style={stage(0.42)}
      >
        <Meta label="Category">{p.category}</Meta>
        <Meta label="Role">{p.role}</Meta>
        <Meta label="Year">{p.year}</Meta>
        <Meta label="Links">
          {p.links.map((l, i) => (
            <span key={l.href}>
              {i > 0 && ", "}
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="tap underline decoration-[color:var(--line)] underline-offset-4 hover:decoration-[color:var(--accent)]"
              >
                {l.label}
              </a>
            </span>
          ))}
        </Meta>
      </dl>

      {p.award && (
        <section
          aria-label={`${p.award.label}: ${p.award.amount} from ${p.award.from}`}
          className="border-b-2 border-[color:var(--fg)]"
          style={{ background: `color-mix(in srgb, ${p.accent} 9%, transparent)` }}
        >
          <div className="shell flex flex-col items-start gap-6 py-[7vh] sm:flex-row sm:items-center sm:gap-10">
            <Crown className="h-14 w-14 shrink-0 sm:h-20 sm:w-20" style={{ color: p.accent }} />
            <div>
              <p className="mono-label" style={{ color: p.accent }}>
                {p.award.label}
              </p>
              <p
                className="mt-2 font-display leading-[0.9] tracking-[-0.03em] text-[clamp(2.75rem,8vw,5.5rem)]"
                style={{ color: p.accent }}
              >
                {p.award.amount}
              </p>
              <p className="mt-3 max-w-[42ch] text-[color:var(--muted)]">
                Awarded by {p.award.from} as seed funding for {p.name}.
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="shell grid grid-cols-12 gap-y-8 py-[9vh] md:gap-x-8">
        <h2 className="mono-label col-span-12 md:col-span-3">Overview</h2>
        <div className="col-span-12 md:col-span-9">
          <p className="max-w-[40ch] font-display text-[clamp(1.6rem,4vw,3rem)] uppercase leading-[1.02] tracking-[-0.02em]">
            {p.summary}
          </p>
          <p className="mt-8 max-w-[60ch] text-[color:var(--muted)]">{p.problem}</p>
        </div>
      </section>

      <section className="border-t-2 border-[color:var(--fg)]">
        <div className="shell flex items-baseline justify-between py-6">
          <h2 className="mono-label">Hard parts</h2>
        </div>
        <div className="grid grid-cols-1 border-t-2 border-[color:var(--fg)] md:grid-cols-2">
          {p.hardParts.map((h) => (
            <article
              key={h.title}
              className="border-b-2 border-[color:var(--fg)] md:[&:nth-child(odd)]:border-r-2"
            >
              <div className="px-[var(--gutter)] py-8 md:py-10">
                <h3 className="max-w-[22ch] font-display uppercase leading-[0.92] tracking-[-0.02em] text-[clamp(1.4rem,2.8vw,2.1rem)]">
                  {h.title}
                </h3>
                <p className="mt-4 max-w-[48ch] text-[color:var(--muted)]">{h.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="shell py-[8vh]">
        <h2 className="mono-label mb-6">Stack</h2>
        <ul className="flex flex-wrap gap-2">
          {p.stack.map((s) => (
            <li key={s} className="chip">
              {s}
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-8">
          {p.links.map((l) => (
            <Magnetic key={l.href} strength={0.3}>
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="press tap font-display text-[clamp(1rem,2vw,1.3rem)] font-semibold tracking-[-0.01em] underline decoration-[color:var(--fg)] decoration-2 underline-offset-8 transition-colors hover:decoration-[color:var(--accent)]"
              >
                {l.label}
              </a>
            </Magnetic>
          ))}
        </div>
      </section>

      <NextLink next={next} />
    </main>
  );
}

function BrowserFrame({
  project: p,
  ink,
  children,
}: {
  project: Project;
  ink: string;
  children: React.ReactNode;
}) {
  const primary = p.links.find((l) => l.label === "Live") ?? p.links[0];
  const host = primary ? new URL(primary.href).hostname.replace(/^www\./, "") : "";

  return (
    <figure className="w-full overflow-hidden border-2" style={{ borderColor: ink }}>
      <div className="flex items-center gap-2 border-b-2 px-3 py-2" style={{ borderColor: ink }}>
        {[0, 1, 2].map((i) => (
          <span key={i} aria-hidden className="h-2.5 w-2.5 border" style={{ borderColor: ink }} />
        ))}
        <span className="ml-3 truncate font-mono text-[0.72rem] opacity-70">
          {host}
        </span>
      </div>
      {children}
    </figure>
  );
}

const HOLD_MS = 3600;

function Slideshow({ slides, ink, name }: { slides: string[]; ink: string; name: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce || slides.length <= 1) return;
    const id = setInterval(() => setActive((i) => (i + 1) % slides.length), HOLD_MS);
    return () => clearInterval(id);
  }, [paused, reduce, slides.length]);

  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden bg-black/10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${name} demo screenshots`}
    >
      {slides.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={`${name}, screen ${i + 1} of ${slides.length}`}
          loading={i === 0 ? "eager" : "lazy"}
          draggable={false}
          aria-hidden={i !== active}
          className="absolute inset-0 h-full w-full object-cover object-top"
          style={{
            opacity: i === active ? 1 : 0,
            transition: reduce ? "opacity .4s linear" : "opacity .9s var(--ease)",
          }}
        />
      ))}

      <div className="absolute inset-x-0 bottom-0 flex gap-1.5 p-3">
        {slides.map((src, i) => (
          <button
            key={src}
            type="button"
            aria-label={`Show screen ${i + 1}`}
            aria-current={i === active}
            onClick={() => setActive(i)}
            className="flex h-6 flex-1 items-end"
          >
            <span
              className="h-1 w-full transition-opacity"
              style={{
                background: i === active ? ink : "rgba(255,255,255,0.28)",
                opacity: i === active ? 1 : 0.85,
              }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function NextLink({ next }: { next: Project }) {
  return (
    <Link
      href={`/work/${next.slug}`}
      className="group relative block overflow-hidden border-t-2 transition-transform active:scale-[0.995] border-[color:var(--fg)]"
      style={{ "--slam-bg": next.accent, "--slam-fg": readableOn(next.accent) } as CSSProperties}
    >
      <div aria-hidden className="slam-fill" />
      <div className="shell relative z-10 py-[8vh] transition-colors duration-300 group-hover:text-[var(--slam-fg)]">
        <p className="mono-label mb-3 group-hover:text-[var(--slam-fg)]">Next project</p>
        <span className="font-display uppercase leading-[0.85] tracking-[-0.02em] text-[clamp(2rem,7vw,5rem)]">
          {next.name}
        </span>
      </div>
    </Link>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="mono-label mb-2">{label}</dt>
      <dd className="font-mono text-[0.85rem]">{children}</dd>
    </div>
  );
}
