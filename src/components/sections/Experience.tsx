import { experience } from "@/data/experience";
import { SectionLabel } from "@/components/SectionLabel";

const format = (n: number) => n.toLocaleString("en-US");

export function Experience() {
  return (
    <section id="experience" className="relative py-[10vh]" aria-label="Experience">
      <div className="shell flex items-end border-b border-[color:var(--line)] pb-6">
        <SectionLabel as="h2">Experience</SectionLabel>
      </div>

      {experience.map((e) => (
        <article key={e.company} className="border-b border-[color:var(--line)] last:border-b-0">
          <div className="shell py-12 md:py-16">
            <div className="grid grid-cols-12 items-end gap-y-6">
              <div className="col-span-12 md:col-span-8">
                <p className="mono-label mb-4">
                  {e.period}, {e.location}
                </p>
                <h3 className="display-lg">{e.company}</h3>
                <p className="mt-4 text-[color:var(--muted)]">
                  {e.role}, {e.focus}
                </p>
              </div>
              {e.current && (
                <p className="mono-label col-span-12 text-[color:var(--accent)] md:col-span-4 md:text-right">
                  Current role
                </p>
              )}
            </div>

            <dl className="mt-12 grid grid-cols-2 gap-y-8 border-t border-[color:var(--line)] pt-8 md:grid-cols-4 md:divide-x md:divide-[color:var(--line)]">
              {e.metrics.map((m) => (
                <div key={m.label} className="flex flex-col pr-5 md:px-6 md:first:pl-0">
                  <dt className="order-2 mt-4 text-[0.95rem] font-medium">{m.label}</dt>
                  <dd
                    className="order-1 font-display leading-[0.9] tracking-[-0.02em] text-[clamp(2.75rem,5.5vw,4.5rem)]"
                    style={m.accent ? { color: "var(--accent)" } : undefined}
                  >
                    {m.prefix}
                    {format(m.value)}
                    {m.suffix}
                  </dd>
                  {m.sub && (
                    <dd className="order-3 mt-1.5 font-mono text-[0.75rem] text-[color:var(--muted)]">
                      {m.sub}
                    </dd>
                  )}
                </div>
              ))}
            </dl>

            <ul className="mt-12 grid gap-x-12 gap-y-6 md:grid-cols-2">
              {e.points.map((pt) => (
                <li key={pt.lead} className="max-w-[54ch]">
                  <h4 className="font-display text-[1.1rem] font-semibold leading-snug tracking-[-0.01em]">
                    {pt.lead}
                  </h4>
                  <p className="mt-2 text-[0.95rem] text-[color:var(--muted)]">{pt.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
    </section>
  );
}
