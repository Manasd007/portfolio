"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { engravePortrait } from "./ruling";
import css from "./portrait.module.css";

const Still = () => (
  <>
    {["day", "uv"].map((light) => (
      <Image
        key={light}
        src={`/portrait-${light}.webp`}
        data-light={light}
        alt=""
        width={896}
        height={1040}
        sizes="(max-width: 60rem) 145vw, 60vw"
      />
    ))}
  </>
);

export function Portrait({ label, children }: { label: string; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const portrait = useRef<ReturnType<typeof engravePortrait>>(null);
  const [turns, setTurns] = useState(0);
  const [state, setState] = useState<"waiting" | "live" | "still">("waiting");

  useEffect(() => {
    let gone = false;
    const plate = new window.Image();
    plate.src = "/portrait-plate.webp";
    plate
      .decode()
      .then(() => {
        if (gone || !canvas.current || !figure.current || !words.current) return;
        portrait.current = engravePortrait(canvas.current, { figure: figure.current, words: words.current, plate });
        setState(portrait.current ? "live" : "still");
      })
      .catch(() => {
        if (!gone) setState("still");
      });
    return () => {
      gone = true;
      portrait.current?.stop();
      portrait.current = null;
    };
  }, []);

  return (
    <div className={css.sheet} data-state={state}>
      <canvas ref={canvas} className={css.plate} aria-hidden />
      <div className={`${css.grid} shell`}>
        <div ref={figure} className={css.figure} role="img" aria-label={label}>
          {state === "still" && <Still />}
          <noscript>
            <Still />
          </noscript>
        </div>
        <div ref={words} className={css.words}>
          {children}
          <button
            type="button"
            className={css.again}
            aria-label="Draw the portrait again"
            title="Draw the portrait again"
            onClick={() => {
              portrait.current?.again();
              setTurns(turns + 1);
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden style={{ rotate: `${turns * 360}deg` }}>
              <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4v5h-5" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
