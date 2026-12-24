import Link from "next/link";
import { ViewTransition } from "react";
import { getProject, type Project } from "@/data/projects";
import { Rising } from "@/components/engraving/Rising";
import { Gateway } from "@/components/notes/Gateway";
import { CitationCheck } from "@/components/notes/CitationCheck";
import { FigureCheck } from "@/components/notes/FigureCheck";
import { DayPlan } from "@/components/notes/DayPlan";
import { SearchWeave } from "@/components/notes/SearchWeave";
import css from "./work.module.css";

const conduit = getProject("conduit")!;
const legally = getProject("legally-ai")!;
const finsight = getProject("finsight-copilot")!;
const waypoint = getProject("waypoint")!;

export function Work() {
  return (
    <div id="work">
      <h2 className="sr-only">Work</h2>

      <Sheet project={conduit}>
        <div className={`${css.head} shell`}>
          <h3 className="wide-title">{conduit.name}</h3>
          <Words project={conduit} />
        </div>
        <Gateway />
      </Sheet>

      <Sheet project={legally}>
        <div className="shell">
          <CitationCheck title={<h3 className="wide-title">{legally.name}</h3>}>
            <Words project={legally}>
              <p className={css.more}>
                You can describe a case, ask a question, look up the law, upload a notice or a contract, or just talk to
                it in Hindi.
              </p>
              {legally.award && (
                <p className={css.award}>
                  <Rising>{legally.award.amount}</Rising>
                  <span>
                    in {legally.award.label.toLowerCase()} from {legally.award.from}
                  </span>
                </p>
              )}
            </Words>
          </CitationCheck>
        </div>
        <div className={css.second}>
          <SearchWeave title={<h4 className="head-1">How it finds similar judgments</h4>} />
        </div>
      </Sheet>

      <Sheet project={waypoint} flush>
        <DayPlan>
          <h3 className="wide-title">{waypoint.name}</h3>
          <div className={css.stacked}>
            <Words project={waypoint} />
          </div>
        </DayPlan>
      </Sheet>

      <Sheet project={finsight}>
        <div className={`${css.head} shell`}>
          <h3 className="wide-title">{finsight.name}</h3>
          <Words project={finsight} />
        </div>
        <FigureCheck />
      </Sheet>
    </div>
  );
}

function Sheet({ project, flush, children }: { project: Project; flush?: boolean; children: React.ReactNode }) {
  return (
    <ViewTransition name={`sheet-${project.slug}`} share="sheet" default="none">
      <article data-tone={project.slug} data-flush={flush} className={css.sheet}>
        {children}
      </article>
    </ViewTransition>
  );
}

function Words({ project: p, children }: { project: Project; children?: React.ReactNode }) {
  return (
    <div className={css.words}>
      <p className="head-2">{p.tagline}</p>
      {children}
      <p className={css.links}>
        <Link href={`/work/${p.slug}`} className="press">
          Read the case study
        </Link>
        {p.links.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="link reach">
            {l.label === "Live" ? "Open the app" : l.label}
          </a>
        ))}
      </p>
    </div>
  );
}
