"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createStage } from "@/lib/stage";
import css from "./figure.module.css";

/** Reliance, FY2026, from FinSight's own example answer. Values in crore. */
const FILED = 95754;
const PRIOR = 81309;
/** finsight/backend/verify.py: TOLERANCE = 0.015 */
const TOLERANCE = 1.5;
const REACH = 12;
const PITCH = 9;

const indian = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const western = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const UNITS = [
  { id: "crore", label: "Crore", show: (cr: number) => `₹${indian.format(cr)} crore` },
  { id: "lakh", label: "Lakh", show: (cr: number) => `₹${indian.format(cr * 100)} lakh` },
  { id: "billion", label: "Billion", show: (cr: number) => `₹${western.format(cr / 100)} billion` },
];

export function FigureCheck() {
  const name = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offRef = useRef(0);
  const redraw = useRef(() => {});
  const [off, setOff] = useState(0);
  const [unit, setUnit] = useState(UNITS[0]);

  const claim = Math.round(FILED * (1 + off / 100));
  const matches = Math.abs(off) <= TOLERANCE;
  const growth = ((claim / PRIOR - 1) * 100).toFixed(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let shown = 0;
    const stage = createStage(canvas, {
      moving: () => Math.abs(shown - offRef.current) > 0.001,
      draw: ({ ctx, w, h, ink }, dt) => {
        shown += (offRef.current - shown) * (dt ? 1 - Math.exp(-dt * 16) : 1);
        if (Math.abs(shown - offRef.current) < 0.002) shown = offRef.current;
        const mid = w / 2;
        const good = Math.abs(shown) <= TOLERANCE;

        // The filing's ruling, then the answer's ruling over it. When the two figures agree the
        // lines coincide. When they don't, the gaps fill in and show as bands.
        ctx.fillStyle = ink("--line");
        for (let x = mid % PITCH; x < w; x += PITCH) ctx.fillRect(x - PITCH / 4, 0, PITCH / 2, h);
        const pitch = PITCH * (1 + shown / 100);
        ctx.fillStyle = ink(good ? "--line" : "--line-2");
        for (let x = mid - Math.ceil(mid / pitch) * pitch; x < w; x += pitch) {
          ctx.fillRect(x - PITCH / 4, h * 0.16, PITCH / 2, h * 0.68);
        }
      },
    });
    redraw.current = stage.redraw;
    return stage.destroy;
  }, []);

  const change = (value: number) => {
    offRef.current = value;
    setOff(value);
    redraw.current();
  };

  return (
    <figure className={css.figure}>
      <div className={css.top}>
        <div>
          <label htmlFor={`${name}-range`} className={css.lead}>
            Reliance&rsquo;s net profit for FY2026
          </label>
          <p className={css.value} data-ok={matches}>
            {unit.show(claim)}
          </p>
        </div>
        <fieldset className={css.units}>
          <legend className="sr-only">Unit</legend>
          {UNITS.map((u) => (
            <label key={u.id}>
              <input type="radio" name={name} checked={u.id === unit.id} onChange={() => setUnit(u)} />
              <span>{u.label}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={css.band}>
        <canvas ref={canvasRef} className={css.canvas} aria-hidden />
        <div className={css.track}>
          <span className={css.zone} style={{ width: `${(TOLERANCE / REACH) * 100}%` }} aria-hidden />
          <input
            id={`${name}-range`}
            type="range"
            min={-REACH}
            max={REACH}
            step={0.1}
            value={off}
            onChange={(e) => change(Number(e.target.value))}
            aria-valuetext={`${unit.show(claim)}, ${matches ? "matches the filing" : "does not match the filing"}`}
          />
        </div>
      </div>

      <figcaption className={css.verdicts}>
        <p>
          <strong>{matches ? "Matches the filing." : "Flagged."}</strong>{" "}
          {off === 0
            ? "This is the number in the NSE filing. Drag the bar to see what happens when the model gets it wrong."
            : matches
              ? `It’s ${Math.abs(off).toFixed(1)}% off, which is within the 1.5% allowed for rounding.`
              : `The filing says ${unit.show(FILED)}, so this is ${Math.abs(off).toFixed(1)}% off. The limit is 1.5%.`}
        </p>
        <p>
          <strong>{matches ? "Growth matches too." : "Growth is off too."}</strong>{" "}
          {matches
            ? `Profit is up ${growth}% on FY2025’s ${unit.show(PRIOR)}.`
            : `This number would mean a rise of ${growth}% on FY2025’s ${unit.show(PRIOR)}, which the filings don’t show.`}
        </p>
        <p className="small soft">The figures and the 1.5% limit are the ones FinSight uses.</p>
      </figcaption>
    </figure>
  );
}
