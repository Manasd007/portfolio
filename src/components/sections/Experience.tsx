import { experience as job } from "@/data/experience";
import { Rising } from "@/components/engraving/Rising";
import { Microprint } from "@/components/engraving/Microprint";
import css from "./experience.module.css";

const { before, after } = job.catalogue;

export function Experience() {
  return (
    <section id="experience" data-tone="paper" className={css.section} aria-labelledby="experience-title">
      <div className={`${css.head} shell`}>
        <h2 id="experience-title" className="wide-title">
          {job.company}
        </h2>
        <p className="head-2">
          {job.role.replace("Full-Stack", "Full\u2011Stack")}
          <span className="soft">
            <br />
            {job.focus}, {job.location}. {job.period}.
          </span>
        </p>
      </div>

      <figure className={`${css.plate} shell`}>
        <Ticks columns={74} rows={13} className={css.wide} />
        <Ticks columns={37} rows={26} className={css.tall} />
        <figcaption className={css.caption}>
          <p>
            <Rising className={css.before}>{String(before)}</Rising>
            <span>records in the dataset when I joined</span>
          </p>
          <p>
            <Rising className={css.after}>{String(after)}</Rising>
            <span>with the crawler I built. Each mark is one record.</span>
          </p>
        </figcaption>
      </figure>

      <div className="shell">
        <Microprint from={300} />
        <ul className={css.points}>
          {job.points.map((p) => (
            <li key={p.lead}>
              <h3 className="head-3">{p.lead}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** One stroke per record, filled a column at a time so the first few read as a block. */
function Ticks({ columns, rows, className }: { columns: number; rows: number; className: string }) {
  const stroke = (i: number) => `M${Math.floor(i / rows) * 10 + 2} ${(i % rows) * 10 + 9}l5-8`;
  const path = (from: number, to: number) =>
    Array.from({ length: to - from }, (_, i) => stroke(from + i)).join("");
  return (
    <svg
      viewBox={`0 0 ${columns * 10} ${rows * 10}`}
      className={`${css.ticks} ${className}`}
      role="img"
      aria-label={`${after} marks, one for each record, with the first ${before} highlighted`}
    >
      <path d={path(before, after)} className={css.added} />
      <path d={path(0, before)} className={css.first} />
    </svg>
  );
}
