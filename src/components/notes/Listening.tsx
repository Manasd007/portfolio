"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createStage } from "@/lib/stage";
import { prefersReducedMotion } from "@/lib/motion";
import { PATIENCE, PAUSE, repair, unfinished } from "./hinglish";
import css from "./listening.module.css";

/** The first three are from the voice service's own tests and notes. */
const LINES = [
  { heard: "mujhe anticipatory bell chahiye", gloss: "I need anticipatory bail" },
  { heard: "section one thirty eight ka case hai", gloss: "It’s a Section 138 case" },
  { heard: "section one thirty", gloss: "Not finished yet" },
  { heard: "makaan malik deposit wapas nahi de raha kyunki", gloss: "The landlord won’t return my deposit because" },
];
/** What the voice service says while it searches: voice/server/llm/languages.py */
const REPLY = "achha samajh gaya ek second";

const ROWS = 15;
const REPLY_SECONDS = 2.4;

type Word = { from: number; to: number; seed: number };

/** Lays the words out in time, at about the speed people talk. */
function speak(text: string): { words: Word[]; seconds: number } {
  let at = 0;
  const words = text.split(/\s+/).filter(Boolean).map((w) => {
    const from = at;
    at += 0.1 + w.length * 0.062;
    const word = { from, to: at, seed: [...w].reduce((s, c) => s + c.charCodeAt(0), 0) };
    at += 0.075;
    return word;
  });
  return { words, seconds: Math.max(0, at - 0.075) };
}

function loudness(words: Word[], t: number) {
  for (const w of words) {
    if (t < w.from || t > w.to) continue;
    const k = (t - w.from) / (w.to - w.from);
    const body = Math.sin(Math.PI * k) ** 0.6;
    return body * (0.66 + 0.34 * Math.sin(t * 41 + w.seed)) * (0.72 + (w.seed % 7) * 0.045);
  }
  return 0;
}

const answer = speak(REPLY);

export function Listening({ title }: { title: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [heard, setHeard] = useState(LINES[0].heard);
  const model = useRef({ speech: speak(LINES[0].heard), wait: PAUSE, clock: Infinity });
  const redraw = useRef(() => {});

  const read = repair(heard);
  const why = unfinished(read);
  const wait = PAUSE + (why ? PATIENCE : 0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let shown = model.current.wait;

    const stage = createStage(canvas, {
      moving: () => model.current.clock < REPLY_SECONDS + model.current.wait || Math.abs(shown - model.current.wait) > 0.002,
      draw: ({ ctx, w, h, ink }, dt) => {
        const m = model.current;
        shown += (m.wait - shown) * (dt ? 1 - Math.exp(-dt * 12) : 1);
        if (Math.abs(shown - m.wait) < 0.003) shown = m.wait;
        m.clock += dt;

        const wide = w > 960;
        const stop = w * (wide ? 0.6 : 0.4);
        const second = w * (wide ? 0.185 : 0.28);
        const now = stop + m.clock * second;
        const gap = h / ROWS;

        const swell = (color: string, from: number, to: number, level: (x: number) => number) => {
          const a = Math.max(0, Math.floor(from));
          const b = Math.min(w, Math.ceil(to));
          if (b <= a) return;
          ctx.fillStyle = color;
          for (let row = 0; row < ROWS; row++) {
            const y = gap * (row + 0.5);
            const off = Math.abs(row - (ROWS - 1) / 2) / (ROWS / 2);
            ctx.beginPath();
            const half = (x: number) => {
              const v = level(x);
              return 0.55 + Math.max(0, v - off * 0.72) * gap * 0.62;
            };
            for (let x = a; x <= b; x += 3) ctx.lineTo(x, y - half(x));
            for (let x = b; x >= a; x -= 3) ctx.lineTo(x, y + half(x));
            ctx.fill();
          }
        };

        swell(ink("--line"), 0, w, () => 0);
        const { words, seconds } = m.speech;
        swell(ink("--fg"), stop - seconds * second, Math.min(stop, now), (x) => loudness(words, (x - stop) / second + seconds));
        const turn = stop + shown * second;
        swell(ink("--line-2"), turn, Math.min(w, now), (x) => loudness(answer.words, (x - turn) / second));

        if (now < w) {
          ctx.fillStyle = ink("--fg");
          ctx.fillRect(now - 1, 0, 2, h);
        }
      },
    });
    redraw.current = stage.redraw;
    return stage.destroy;
  }, []);

  const change = (text: string, play: boolean) => {
    setHeard(text);
    const speech = speak(text.trim());
    const longer = unfinished(repair(text));
    // Played in real time, so the difference between the two pauses can be felt.
    const clock = play && !prefersReducedMotion() ? -Math.min(speech.seconds, 3.3) : Infinity;
    model.current = { speech, wait: PAUSE + (longer ? PATIENCE : 0), clock };
    redraw.current();
  };

  return (
    <figure className={css.figure}>
      <div className={css.top}>
        <div>
          {title}
          <p className={css.intro}>
            Speech recognition gets legal words wrong, and people stop mid-sentence to find the right one. Pick a line
            to see how the voice service deals with both.
          </p>
          <label className={css.own}>
            Or type what it might hear
            <input
              type="text"
              value={heard}
              maxLength={80}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              onChange={(e) => change(e.target.value, false)}
            />
          </label>
        </div>
        <div className={css.lines}>
          {LINES.map((l) => (
            <button key={l.heard} type="button" aria-pressed={heard === l.heard} onClick={() => change(l.heard, true)}>
              <strong lang="hi-Latn">{l.heard}</strong>
              <span className={`${css.gloss} small soft`}>{l.gloss}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={css.band} style={{ "--wait": wait } as React.CSSProperties} aria-hidden>
        <canvas ref={canvasRef} className={css.canvas} />
        <span className={`${css.you} small`}>You</span>
        <span className={`${css.gap} small`}>{wait.toFixed(2)} s</span>
        <span className={`${css.turn} small`}>Legally AI</span>
      </div>

      <figcaption className={css.out} aria-live="polite">
        <div>
          <p>It takes that as</p>
          <p className={css.read}>
            {read.trim() ? <Changes from={heard} to={read} /> : "Nothing yet"}
          </p>
        </div>
        <p className={css.why}>
          <strong>It waits {wait.toFixed(2)} seconds before taking its turn.</strong>
          {why === "number"
            ? "Section numbers are often said in pieces, so there may be another digit coming."
            : why === "comma"
              ? "It ends on a comma, so there’s probably more coming."
              : why
                ? `“${why.word}” is a word people stop on halfway through a sentence, so there’s probably more coming.`
                : read.trim()
                  ? "The sentence sounds finished, so there’s no need to hold back."
                  : "That’s the usual pause once you’ve stopped speaking."}
        </p>
      </figcaption>
    </figure>
  );
}

/** Underlines the words that were corrected. */
function Changes({ from, to }: { from: string; to: string }) {
  const parts = useMemo(() => {
    const a = from.trim().split(/\s+/);
    const b = to.trim().split(/\s+/);
    const same: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--)
      for (let j = b.length - 1; j >= 0; j--)
        same[i][j] = a[i] === b[j] ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
    const out: { text: string; changed: boolean }[] = [];
    for (let i = 0, j = 0; j < b.length; ) {
      const kept = i < a.length && a[i] === b[j];
      if (!kept && i < a.length && same[i + 1][j] >= same[i][j + 1]) {
        i++;
        continue;
      }
      const last = out.at(-1);
      if (last && last.changed === !kept) last.text += ` ${b[j]}`;
      else out.push({ text: b[j], changed: !kept });
      if (kept) i++;
      j++;
    }
    return out;
  }, [from, to]);
  return parts.map((p, i) => (
    <span key={i}>
      {i > 0 && " "}
      {p.changed ? <em>{p.text}</em> : p.text}
    </span>
  ));
}
