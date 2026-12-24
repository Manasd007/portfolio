import Link from "next/link";
import type { CSSProperties } from "react";
import { projects, type Project } from "@/data/projects";
import { SectionLabel } from "@/components/SectionLabel";
import { Crown } from "@/components/Crown";
import { readableOn } from "@/lib/readable";

export function SelectedWork() {
  return (
    <section
      id="work"
      aria-label="Selected work"
      className="relative border-y-2 border-[color:var(--fg)] bg-[color:var(--bg)]"
    >
      <div className="shell flex flex-wrap items-end justify-between gap-8 py-10 md:py-14">
        <div>
          <SectionLabel className="mb-4">Selected work</SectionLabel>
          <h2 className="font-display uppercase leading-[0.8] tracking-[-0.03em] text-[clamp(3rem,13vw,11rem)]">
            The
            <br />
            Work
          </h2>
        </div>
        <p className="mono-label max-w-[28ch] md:text-right">
          {projects.length} projects in infrastructure, applied AI, full-stack and
          SaaS, built in 2025 and 2026.
        </p>
      </div>

      <ul className="border-t-2 border-[color:var(--fg)]">
        {projects.map((p) => (
          <ProjectRow key={p.slug} project={p} />
        ))}
      </ul>
    </section>
  );
}

function ProjectRow({ project: p }: { project: Project }) {
  return (
    <li
      className="group relative overflow-hidden border-b-2 border-[color:var(--fg)] last:border-b-0"
      style={{ "--slam-bg": p.accent, "--slam-fg": readableOn(p.accent) } as CSSProperties}
    >
      <div aria-hidden className="slam-fill" />
      <Link
        href={`/work/${p.slug}`}
        className="relative z-10 block transition-[color,transform] duration-300 active:scale-[0.99] group-hover:text-[var(--slam-fg)]"
      >
        <div className="shell grid grid-cols-12 items-start gap-6 py-8 md:py-10">
          <div className="col-span-12 sm:col-span-8">
            <h3 className="font-display uppercase leading-[0.85] tracking-[-0.02em] text-[clamp(2rem,6.5vw,4.75rem)]">
              {p.name}
            </h3>
            <p className="mt-4 max-w-[46ch] text-[color:var(--muted)] transition-colors duration-300 group-hover:text-[var(--slam-fg)]">
              {p.tagline}
            </p>
            {p.award && (
              <p
                className="mt-5 inline-flex items-center gap-2 font-mono text-[0.8rem] text-[color:var(--award)] transition-colors duration-300 group-hover:text-[var(--slam-fg)]"
                style={{ "--award": p.accent } as CSSProperties}
              >
                <Crown className="h-3.5 w-3.5" />
                {p.award.amount} {p.award.label.toLowerCase()} from {p.award.from}
              </p>
            )}
          </div>

          <div className="col-span-12 flex flex-col gap-5 sm:col-span-4 sm:items-end">
            <p className="mono-label transition-colors duration-300 group-hover:text-[var(--slam-fg)]">
              {p.category}
            </p>
            <ul className="flex flex-wrap gap-2 sm:justify-end">
              {p.stack.slice(0, 6).map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
            <span className="mono-label underline decoration-1 underline-offset-4 transition-colors duration-300 group-hover:text-[var(--slam-fg)]">
              Open case study
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}
