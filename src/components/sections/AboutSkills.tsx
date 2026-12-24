import { skills } from "@/data/site";
import { SectionLabel } from "@/components/SectionLabel";

export function AboutSkills() {
  return (
    <section id="about" className="shell py-[14vh]" aria-label="About and skills">
      <div className="grid grid-cols-12 gap-y-12 md:gap-x-8">
        <div className="col-span-12 md:col-span-5">
          <SectionLabel as="h2" className="mb-8">About</SectionLabel>
          <div className="font-display text-[clamp(1.4rem,3vw,2.2rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
            <p>Happiest in the hard, unglamorous parts of a system.</p>
          </div>
          <p className="mt-8 max-w-[48ch] text-[color:var(--muted)]">
            I graduated in CS (AI &amp; ML) from Manipal University Jaipur in June
            2026, and I&rsquo;m interning as a full-stack + AI engineer at NeoFab.AI.
            On my own time I&rsquo;ve built a model gateway that fronts five
            providers, a legal assistant that won ₹12,00,000+ in seed funding, a
            research tool that checks every figure against company filings, and a
            travel-planning app that actually shipped. Given two designs, I&rsquo;ll usually take the one that&rsquo;s
            simpler to reason about.
          </p>
        </div>

        <div className="col-span-12 md:col-span-6 md:col-start-7">
          <SectionLabel as="h2" className="mb-8">Capabilities</SectionLabel>
          <dl className="divide-y divide-[color:var(--line)]">
            {skills.map((s) => (
              <div key={s.group} className="grid grid-cols-3 gap-4 py-5">
                <dt className="mono-label col-span-1 pt-0.5">{s.group}</dt>
                <dd className="col-span-2 text-[0.95rem]">{s.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
