"use client";

import { useEffect, useRef, useState } from "react";
import { createStage } from "@/lib/stage";
import { cutRing } from "@/components/engraving/rosette";
import css from "./citation.module.css";

const QUESTION = "Can a workman be dismissed without an inquiry?";
const SOURCES = [
  {
    name: "Raj Kumar v. Director of Education",
    cite: "[2016] 1 S.C.R. 697",
    claim: "Generally not. Dismissing a workman without a fair inquiry is usually treated as a breach of natural justice",
    join: ", ",
  },
  {
    name: "Kailash Singh v. Managing Committee, Mayo College",
    cite: "[2018] 10 S.C.R. 881",
    claim: "and the courts examine closely whether one was held",
    join: ".",
  },
];

const VERDICTS = [
  { label: "Sources only", note: "Neither statement has a source any more, so the answer is hidden." },
  { label: "Partially verified", note: "One statement has lost its source, so it’s crossed out." },
  { label: "Verified", note: "Both statements are backed by a judgment. Remove one to see what changes." },
];

const RINGS = [
  { inner: 0.42, outer: 0.63, petals: 9 },
  { inner: 0.58, outer: 0.82, petals: 16 },
  { inner: 0.78, outer: 1, petals: 27 },
];
const CURVES = 14;

export function CitationCheck({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) {
  const sealRef = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState([true, true]);
  const target = useRef([1, 1]);
  const redraw = useRef(() => {});
  const verdict = VERDICTS[found.filter(Boolean).length];

  useEffect(() => {
    const seal = sealRef.current;
    if (!seal) return;
    const stages = [...seal.querySelectorAll("canvas")].map((canvas, r) => {
      const held = [...target.current];
      return createStage(canvas, {
        moving: () => held.some((v, i) => Math.abs(v - target.current[i]) > 0.002),
        draw: ({ ctx, w, h, ink }, dt) => {
          const radius = Math.min(w, h) / 2 - 2;
          ctx.translate(w / 2, h / 2);
          ctx.lineWidth = 1.15;
          for (let source = 0; source < 2; source++) {
            const goal = target.current[source];
            held[source] += (goal - held[source]) * (dt ? 1 - Math.exp(-dt * 7) : 1);
            if (Math.abs(held[source] - goal) < 0.003) held[source] = goal;
            const depth = held[source];
            if (depth < 0.01) continue;
            ctx.globalAlpha = depth;
            ctx.strokeStyle = ink(source ? "--line-2" : "--fg");
            cutRing(ctx, radius, RINGS[r], { curves: CURVES, from: source, every: 2, depth });
          }
          ctx.globalAlpha = 1;
          ctx.translate(-w / 2, -h / 2);
        },
      });
    });
    redraw.current = () => stages.forEach((stage) => stage.redraw());
    return () => stages.forEach((stage) => stage.destroy());
  }, []);

  const flip = (i: number) => {
    const next = found.map((v, n) => (n === i ? !v : v));
    setFound(next);
    target.current = next.map(Number);
    redraw.current();
  };

  const withheld = !found.some(Boolean);

  return (
    <figure className={css.figure}>
      <div className={css.title}>{title}</div>
      <div ref={sealRef} className={css.seal}>
        {RINGS.map((ring) => (
          <canvas key={ring.petals} className={css.canvas} aria-hidden />
        ))}
        <p className={css.verdict} role="status">
          {verdict.label}
        </p>
      </div>

      <div className={css.side}>
        {children && <div className={css.intro}>{children}</div>}
        <div className={css.paper}>
          <p className="head-3">{QUESTION}</p>
          <p className={css.answer}>
            {withheld ? (
              <span className={css.withheld}>{verdict.note}</span>
            ) : (
              SOURCES.map((s, i) => (
                <span key={s.cite}>
                  {found[i] ? <span className={css.claim} data-source={i}>{s.claim}</span> : <s className={css.struck}>{s.claim}</s>}
                  {s.join}
                </span>
              ))
            )}
          </p>

          <ul className={css.sources}>
            {SOURCES.map((s, i) => (
              <li key={s.cite} data-found={found[i]}>
                <div>
                  <p className={css.case} data-source={i}>{s.name}</p>
                  <p className="small">{s.cite}</p>
                </div>
                <button type="button" className={css.pull} aria-pressed={!found[i]} onClick={() => flip(i)}>
                  {found[i] ? "Remove" : "Put back"}
                  <span className="sr-only"> {s.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className={`${css.note} small soft`}>
            {withheld ? "You would only see the judgments." : verdict.note} This is the example from Legally AI&rsquo;s own
            site.
          </p>
        </div>
      </div>
    </figure>
  );
}
