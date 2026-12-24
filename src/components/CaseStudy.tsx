import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { projects, type Project } from "@/data/projects";
import { Engraved } from "@/components/engraving/Engraved";
import { Microprint } from "@/components/engraving/Microprint";
import { Rising } from "@/components/engraving/Rising";
import { Gateway } from "@/components/notes/Gateway";
import { CitationCheck } from "@/components/notes/CitationCheck";
import { FigureCheck } from "@/components/notes/FigureCheck";
import { DayPlan } from "@/components/notes/DayPlan";
import { SearchWeave } from "@/components/notes/SearchWeave";
import { Listening } from "@/components/notes/Listening";
import css from "./case.module.css";

const DEMOS: Record<string, { title: string; flush?: boolean }> = {
  conduit: { title: "Try taking a provider down" },
  "legally-ai": { title: "Try removing a source" },
  "finsight-copilot": { title: "Try changing the number" },
  waypoint: { title: "A day in Osaka", flush: true },
};

export function CaseStudy({ project: p }: { project: Project }) {
  const next = projects[(projects.findIndex((x) => x.slug === p.slug) + 1) % projects.length];
  const demo = DEMOS[p.slug];
  // The largest project, so it gets two more working pieces and its parts are spread out between them.
  const legally = p.slug === "legally-ai";

  const demoSection = (
    <section data-tone={p.slug} data-flush={demo.flush} className={css.demo} aria-labelledby="demo-title">
      <Demo slug={p.slug} title={demo.title} />
    </section>
  );
  const screens = p.slides && (
    <div className={css.screens}>
      {p.slides.map((s) => (
        <figure key={s.src}>
          <Image src={s.src} alt="" width={1280} height={800} sizes="(max-width: 46rem) 92vw, 46vw" />
          <figcaption className="small">{s.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
  const stack = (
    <>
      <h2 className={`${css.stackTitle} head-2`}>Built with</h2>
      <ul className={css.stack}>
        {p.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </>
  );
  const closing = (
    <>
      {screens}
      {stack}
    </>
  );

  return (
    <main id="main">
      <ViewTransition name={`sheet-${p.slug}`} share="sheet" default="none">
        <Engraved tone={p.slug} as="h1" lines={p.sheet.lines} ems={p.sheet.ems} className={css.title}>
          <div className={`${css.opening} shell`}>
            <div data-clear className={css.words}>
              <p className="head-2">{p.tagline}</p>
              <p className={css.links}>
                {p.links.map((l, i) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={i ? "link reach" : "press"}>
                    {l.label === "Live" ? "Open the app" : `Read the code${p.links.length > 1 ? "" : " on GitHub"}`}
                  </a>
                ))}
              </p>
            </div>
          </div>
        </Engraved>
      </ViewTransition>

      <section data-tone="paper" className={css.section} aria-label="About the project">
        <div className={`${css.brief} shell`}>
          <div>
            <h2 className={css.summary}>{p.summary}</h2>
            <p className={css.problem}>{p.problem}</p>
          </div>
          <dl className={css.facts}>
            <Fact label="Type">{p.category}</Fact>
            <Fact label="Role">{p.role}</Fact>
            <Fact label="Year">{p.year}</Fact>
            {p.award && (
              <Fact label={`${p.award.label} from ${p.award.from}`}>
                <Rising className={css.award}>{p.award.amount}</Rising>
              </Fact>
            )}
          </dl>
        </div>
      </section>

      {p.uses && (
        <section data-tone="paper" className={css.uses} aria-labelledby="uses-title">
          <div className="shell">
            <div>
              <h2 id="uses-title" className="head-1">What you can do with it</h2>
              <p>{p.uses.shared}</p>
            </div>
            <dl>
              {p.uses.items.map((u) => (
                <div key={u.title}>
                  <dt className="head-2">{u.title}</dt>
                  <dd>{u.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {legally && (
        <section data-tone={p.slug} className={css.demo} aria-labelledby="search-title">
          <SearchWeave title={<h2 id="search-title" className="head-1">How it finds similar judgments</h2>} />
        </section>
      )}
      {!legally && demoSection}

      <section data-tone="paper" className={css.section} aria-labelledby="hard-title">
        <div className="shell">
          <h2 id="hard-title" className="head-1">How it works</h2>
          <dl className={css.parts}>
            {p.hardParts.map((h, i) => (
              <div key={h.title}>
                <Microprint from={i * 700} />
                <dt className="head-2">{h.title}</dt>
                <dd>
                  {h.body}
                  {h.links && (
                    <span className={css.partLinks}>
                      {h.links.map((l) => (
                        <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="link reach">
                          {l.label}
                        </a>
                      ))}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {!legally && closing}
        </div>
      </section>

      {legally && (
        <>
          {demoSection}
          <section data-tone="paper" className={css.section} aria-label="Screenshots">
            <div className="shell">{screens}</div>
          </section>
          <section data-tone={p.slug} className={css.demo} aria-labelledby="voice-title">
            <Listening title={<h2 id="voice-title" className="head-1">How it listens</h2>} />
          </section>
          <section data-tone="paper" className={css.section} aria-label="Limits and tools">
            <div className="shell">
              {p.limits && (
                <div className={css.limits}>
                  <h2 className="head-1">Where it falls short</h2>
                  <ul>
                    {p.limits.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </div>
              )}
              {stack}
            </div>
          </section>
        </>
      )}

      <ViewTransition name={`sheet-${next.slug}`} share="sheet" default="none">
        <section data-tone={next.slug} className={css.next} aria-label="Next project">
          <Link href={`/work/${next.slug}`} className="shell">
            <span className={css.nextLabel}>Next project</span>
            <span className="wide-title">{next.name}</span>
            <span className={`${css.nextLine} head-2`}>{next.tagline}</span>
          </Link>
        </section>
      </ViewTransition>

      <nav aria-label="End of page" className={`${css.end} shell`}>
        <Link href="/#work" className="link reach">All projects</Link>
        <Link href="/#contact" className="link reach">Contact</Link>
      </nav>
    </main>
  );
}

function Demo({ slug, title }: { slug: string; title: string }) {
  const heading = <h2 id="demo-title" className="head-1">{title}</h2>;
  if (slug === "waypoint") return <DayPlan>{heading}</DayPlan>;
  if (slug === "legally-ai") return <div className="shell"><CitationCheck title={heading} /></div>;
  return (
    <>
      <div className={`${css.demoTitle} shell`}>{heading}</div>
      {slug === "conduit" ? <Gateway /> : <FigureCheck />}
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="soft">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
