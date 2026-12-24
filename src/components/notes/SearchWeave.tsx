"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createStage } from "@/lib/stage";
import { LENGTHS, SEARCHES, type Search } from "@/data/legallySearch";
import css from "./weave.module.css";

const KEEP = 40;
const YEARS = Array.from({ length: 10 }, (_, i) => 2015 + i);
const COUNTS = [...LENGTHS].map((c) => parseInt(c, 36) / 35);
/** backend/config.py: standing_min_analogues */
const ENOUGH = 5;

type Side = "brought" | "answered";

/**
 * Every number a thread needs to find its way for one question. The first 40 threads are the search
 * by meaning, the next 40 the search by keyword.
 */
function route(s: Search) {
  const from = [...s.meaning, ...s.keyword];
  const merged = Array<number>(KEEP * 2).fill(-1);
  s.merged.forEach(([m, k], place) => {
    if (m >= 0) merged[m] = place;
    if (k >= 0) merged[KEEP + k] = place;
  });
  const seat = Array<number>(5).fill(0);
  const ends = s.merged.map(([, , column]) => ({ column, seat: column < 0 ? 0 : seat[column]++ }));
  return { from, merged, ends };
}

export function SearchWeave({ title }: { title: React.ReactNode }) {
  const group = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loomRef = useRef<HTMLDivElement>(null);
  const marksRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState(SEARCHES[0]);
  const [side, setSide] = useState<Side>("brought");
  const live = useRef({ search: SEARCHES[0], column: -1 });
  const redraw = useRef(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const loom = loomRef.current;
    const marks = marksRef.current;
    if (!canvas || !loom || !marks) return;

    let bars = { searches: { top: 0, bottom: 0 }, ranking: { top: 0, bottom: 0 } };
    let halves = [{ x: 0, w: 1 }, { x: 0, w: 1 }];
    let rank = { x: 0, w: 1 };
    let columns: number[] = [];

    // Two searches' worth of from, merged and kept, then one of end and reach.
    const [FROM, MERGED, KEPT, END, REACH, SIZE] = [0, 2, 4, 6, 7, 8].map((n) => n * KEEP);
    const now = new Float32Array(SIZE);
    const goal = new Float32Array(SIZE);
    let aimed = "";
    let settled = false;

    const aim = (w: number) => {
      const key = `${live.current.search.id}${w}${columns.join()}`;
      if (key === aimed) return;
      const first = !aimed;
      aimed = key;
      const { from, merged, ends } = route(live.current.search);
      for (let i = 0; i < KEEP * 2; i++) {
        const half = halves[i < KEEP ? 0 : 1];
        const own = half.x + ((i % KEEP) + 0.5) * (half.w / KEEP);
        goal[FROM + i] = ((from[i] + 0.5) / COUNTS.length) * w;
        goal[MERGED + i] = merged[i] < 0 ? own : rank.x + (merged[i] + 0.5) * (rank.w / KEEP);
        goal[KEPT + i] = merged[i] < 0 ? 0 : 1;
      }
      ends.forEach(({ column, seat }, i) => {
        const own = rank.x + (i + 0.5) * (rank.w / KEEP);
        goal[END + i] = column < 0 ? own : columns[column] + seat * 5;
        goal[REACH + i] = column < 0 ? 0 : 1;
      });
      settled = false;
      if (first) now.set(goal);
    };

    const stage = createStage(canvas, {
      layout: () => {
        const box = canvas.getBoundingClientRect();
        const place = (el: Element) => {
          const b = el.getBoundingClientRect();
          return { x: b.left - box.left, w: b.width, top: b.top - box.top, bottom: b.bottom - box.top };
        };
        const [meaning, keyword, ranking] = [...loom.querySelectorAll("[data-bar]")].map(place);
        halves = [meaning, keyword];
        rank = ranking;
        bars = { searches: meaning, ranking };
        columns = [...marks.children].map((el) => place(el).x + 5);
        aimed = "";
      },
      moving: () => !settled,
      draw: ({ ctx, w, h, ink }, dt) => {
        aim(w);
        const pull = dt ? 1 - Math.exp(-dt * 5.5) : 1;
        settled = true;
        for (let i = 0; i < now.length; i++) {
          const gap = goal[i] - now[i];
          if (Math.abs(gap) < 0.004) now[i] = goal[i];
          else {
            now[i] += gap * pull;
            settled = false;
          }
        }

        // Every judgment, hanging from the top edge. A longer line is a longer judgment.
        const fringe = bars.searches.top * 0.34;
        const step = w < 700 ? 3 : 4;
        ctx.fillStyle = ink("--line");
        for (let x = step / 2; x < w; x += step) {
          const a = Math.floor(((x - step / 2) / w) * COUNTS.length);
          const b = Math.max(a + 1, Math.floor(((x + step / 2) / w) * COUNTS.length));
          let sum = 0;
          for (let i = a; i < b; i++) sum += COUNTS[i] ?? 0;
          ctx.fillRect(x - 0.6, 0, 1.2, 5 + (sum / (b - a)) * fringe);
        }

        const { column, search: s } = live.current;
        const chosen = new Set<number>();
        if (column >= 0)
          s.merged.forEach(([m, k, c], place) => {
            if (c !== column) return;
            chosen.add(200 + place);
            if (m >= 0) chosen.add(m);
            if (k >= 0) chosen.add(KEEP + k);
          });
        const pen = (id: number, color: string, width: number) => {
          const on = chosen.has(id);
          ctx.strokeStyle = color;
          ctx.lineWidth = on ? width + 1 : width;
          ctx.globalAlpha = column < 0 || on ? 1 : 0.3;
        };
        // Drops from one level to the next, stopping short when the thread isn't kept.
        const drop = (x0: number, y0: number, x1: number, y1: number, reach: number) => {
          if (reach < 0.01) return;
          const mid = (y0 + y1) / 2;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          if (reach > 0.995) ctx.bezierCurveTo(x0, mid, x1, mid, x1, y1);
          else
            for (let t = 0.04; t <= reach; t += 0.04) {
              const u = 1 - t;
              const bend = 3 * u * t * t + t * t * t;
              ctx.lineTo(x0 + (x1 - x0) * bend, u * u * u * y0 + 3 * u * u * t * mid + 3 * u * t * t * mid + t * t * t * y1);
            }
          ctx.stroke();
        };

        const inkOf = (i: number) => ink(i < KEEP ? "--fg" : "--line-2");
        for (let i = 0; i < KEEP * 2; i++) {
          const half = halves[i < KEEP ? 0 : 1];
          const slot = half.x + ((i % KEEP) + 0.5) * (half.w / KEEP);
          pen(i, inkOf(i), 1.25);
          drop(now[FROM + i], 0, slot, bars.searches.top + 1, 1);
          drop(slot, bars.searches.bottom - 1, now[MERGED + i], bars.ranking.top + 1, 0.16 + 0.84 * now[KEPT + i]);
        }
        for (let i = 0; i < KEEP; i++) {
          const [m, k] = s.merged[i];
          const slot = rank.x + (i + 0.5) * (rank.w / KEEP);
          const reach = 0.12 + 0.88 * now[REACH + i];
          pen(200 + i, ink(m >= 0 ? "--fg" : "--line-2"), now[REACH + i] > 0.5 ? 2.5 : 1.25);
          drop(slot, bars.ranking.bottom - 1, now[END + i], h, reach);
          if (m >= 0 && k >= 0) {
            ctx.strokeStyle = ink("--line-2");
            drop(slot + 2.5, bars.ranking.bottom - 1, now[END + i] + 2.5, h, reach);
          }
        }
        ctx.globalAlpha = 1;
      },
    });
    redraw.current = stage.redraw;
    return stage.destroy;
  }, []);

  const choose = (s: Search) => {
    live.current = { search: s, column: -1 };
    setSearch(s);
    redraw.current();
  };
  const trace = (column: number) => {
    live.current.column = column;
    redraw.current();
  };

  const total = search.allowed + search.dismissed + search.mixed;
  const won = side === "brought" ? search.allowed : search.dismissed;
  const lost = side === "brought" ? search.dismissed : search.allowed;

  return (
    <figure className={css.figure}>
      <div className={css.top}>
        <div>
          {title}
          <fieldset className={css.pick}>
            <legend className="sr-only">Question</legend>
            {SEARCHES.map((s) => (
              <label key={s.id}>
                <input type="radio" name={`${group}-q`} checked={s.id === search.id} onChange={() => choose(s)} />
                <span>{s.label}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <p className={css.question}>{search.question}</p>
      </div>

      <p className={`${css.all} small`}>All 2,000 judgments, in order of date. Longer lines are longer judgments.</p>
      <div className={css.years} aria-hidden>
        {YEARS.map((y) => (
          <span key={y} className="small">{y}</span>
        ))}
      </div>
      <div ref={loomRef} className={css.loom}>
        <canvas ref={canvasRef} className={css.canvas} aria-hidden />
        <div className={css.searches}>
          <p data-bar="meaning" className={css.bar}>40 closest by meaning</p>
          <p data-bar="keyword" className={css.bar}>40 closest by keyword</p>
        </div>
        <p data-bar="ranking" className={css.bar}>
          The best 40 of both, read again and put in order by a second model
        </p>
      </div>
      <div ref={marksRef} className={css.marks} aria-hidden>
        {search.top.map((_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <ol className={css.found}>
        {search.top.map((c, i) => (
          <li key={c.cite} onPointerEnter={() => trace(i)} onPointerLeave={() => trace(-1)}>
            <strong>{c.name}</strong>
            <span className="small">{c.cite}</span>
            <span className="small">{c.outcome}</span>
          </li>
        ))}
      </ol>

      <figcaption className={css.outlook}>
        <div>
          <fieldset className={css.pick}>
            <legend>Which side are you on?</legend>
            {(
              [
                ["brought", "I brought the case"],
                ["answered", "The other side did"],
              ] as const
            ).map(([id, label]) => (
              <label key={id}>
                <input type="radio" name={`${group}-side`} checked={side === id} onChange={() => setSide(id)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <p className="small soft">
            This is a real run over all 2,000 judgments. The app also rewrites your question in legal terms first, which
            I left out here.
          </p>
        </div>
        <div>
          <div className={css.tally} aria-hidden>
            {[
              ["won", won],
              ["mixed", search.mixed],
              ["lost", lost],
            ].flatMap(([kind, n]) => Array.from({ length: Number(n) }, (_, i) => <i key={`${kind}${i}`} data-kind={kind} />))}
          </div>
          <p className={css.verdict} aria-live="polite">
            {total < ENOUGH
              ? `Only ${total} judgments are close enough to compare. It needs at least ${ENOUGH}, so it tells you there isn’t enough to go on.`
              : `${total} judgments are close enough to compare. ${tell(won, lost, search.mixed)}`}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

function tell(won: number, lost: number, mixed: number) {
  const parts = [
    won ? `${won} went your way` : "None went your way",
    lost ? `${lost} went against you` : "none went against you",
    `${mixed} ${mixed === 1 ? "was" : "were"} mixed`,
  ];
  return `${parts[0]}, ${parts[1]} and ${parts[2]}.`;
}
