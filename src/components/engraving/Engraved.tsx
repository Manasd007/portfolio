"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { engrave } from "./engraver";
import css from "./engraved.module.css";

/** Blank space to the left of each capital, in ems, so the ink starts on the text margin. */
const BEARING: Record<string, number> = { M: 0.047, D: 0.063, C: 0.031, L: 0.063, F: 0.063, W: 0.016, "4": 0.031 };

type Props = {
  tone: string;
  id?: string;
  /** The name, one entry per printed line. */
  lines?: string[];
  /** Width of the longest line's ink in ems, so the name fills the sheet at any size. */
  ems?: number;
  as?: "h1" | "p";
  className?: string;
  /** Painted over the engraving and behind the words. */
  over?: ReactNode;
  children: ReactNode;
  label?: string;
};

export function Engraved({ tone, id, lines = [], ems = 1, as: Name = "p", className = "", over, children, label }: Props) {
  const host = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stop: (() => void) | null = null;
    let gone = false;
    const face = getComputedStyle(el).fontFamily;
    document.fonts
      .load(`expanded 800 100px ${face}`)
      .catch(() => undefined)
      .then(() => {
        if (gone || !canvas.current) return;
        stop = engrave(canvas.current, el);
        el.dataset.engraved = stop ? "yes" : "no";
      });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return (
    <section
      ref={host}
      id={id}
      data-tone={tone}
      data-engraved=""
      aria-label={label}
      className={`${css.sheet} ${className}`}
      style={{ "--ems": ems } as CSSProperties}
    >
      <canvas key={lines.join()} ref={canvas} className={css.plate} aria-hidden />
      {over}
      {lines.length > 0 && <Name className={css.name}>
        {lines.map((line, i) => (
          <span key={line} data-letters style={{ marginLeft: `${-(BEARING[line[0]] ?? 0.05)}em` }}>
            {line}
            {i < lines.length - 1 && " "}
          </span>
        ))}
      </Name>}
      {children}
    </section>
  );
}
