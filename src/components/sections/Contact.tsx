import { site } from "@/data/site";
import { Magnetic } from "@/components/Magnetic";
import { SectionLabel } from "@/components/SectionLabel";
import { CopyEmail } from "@/components/CopyEmail";

const LINKS = [
  { label: "GitHub", href: site.github },
  { label: "LinkedIn", href: site.linkedin },
  { label: "Résumé", href: site.resume },
  { label: "Talk to me", href: site.voiceBot },
];

export function Contact() {
  return (
    <section
      id="contact"
      className="shell relative flex min-h-[80svh] flex-col justify-between py-[10vh]"
      aria-label="Contact"
    >
      <SectionLabel>Contact</SectionLabel>

      <div className="py-[8vh]">
        <h2 className="display-xl">Got an idea worth shipping?</h2>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Magnetic strength={0.3}>
            <a
              href={`mailto:${site.email}`}
              className="press tap font-display text-[clamp(1.1rem,2.4vw,1.8rem)] font-semibold tracking-[-0.02em] underline decoration-[color:var(--line)] decoration-1 underline-offset-8 transition-colors hover:decoration-[color:var(--accent)]"
            >
              {site.email}
            </a>
          </Magnetic>
          <CopyEmail email={site.email} />
        </div>
      </div>

      <footer className="flex flex-col gap-6 border-t border-[color:var(--line)] pt-8 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-8 gap-y-6">
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="mono-label link-wipe press tap transition-colors hover:text-[color:var(--fg)]"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <p className="mono-label">© 2026 {site.name}. Designed and built by me.</p>
      </footer>
    </section>
  );
}
