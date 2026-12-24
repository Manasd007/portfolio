"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { engravePortrait } from "./ruling";
import css from "./portrait.module.css";

/** For browsers that can't run the engraver. CSS shows the one that suits the light. */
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

/** A sheet with an engraved portrait. The words sit in a clear window beside it. */
export function Portrait({ label, children }: { label: string; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const portrait = useRef<ReturnType<typeof engravePortrait>>(null);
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
          <p className={css.note}>
            <span>This portrait is made entirely of lines.</span>
            {state === "live" && (
              <button type="button" className={`link ${css.again}`} onClick={() => portrait.current?.again()}>
                Draw it again
              </button>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
