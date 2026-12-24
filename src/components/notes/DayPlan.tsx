"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createStage, type Stage } from "@/lib/stage";
import { AIRPORT_ISLAND, AWAJI, HONSHU, ROUTE, soften } from "./bay";
import css from "./plan.module.css";

/** Day one of a plan Waypoint generated for Osaka, in the shape its schema requires. */
const PARTS = [
  {
    id: "morning",
    label: "Morning",
    description: "Check into your hotel and relax after your journey.",
    brief: "Arrive at Kansai International Airport and transfer to hotel",
    place: { name: "Kansai International Airport", lat: 34.4342, lng: 135.2328 },
    short: "Kansai Airport",
  },
  {
    id: "afternoon",
    label: "Afternoon",
    description: "Explore the castle grounds and learn about its history.",
    brief: "Visit Osaka Castle, a beautiful historic site.",
    place: { name: "Osaka Castle", lat: 34.6873, lng: 135.5262 },
    short: "Osaka Castle",
  },
  {
    id: "evening",
    label: "Evening",
    description: "Enjoy local street food like takoyaki and okonomiyaki.",
    brief: "Dinner at Dotonbori, a famous entertainment area with neon lights.",
    place: { name: "Dotonbori", lat: 34.6687, lng: 135.5013 },
    short: "Dotonbori",
  },
];

const SHORES = [soften(HONSHU, true), soften(AWAJI, true), AIRPORT_ISLAND];
const RIDE = soften(ROUTE, false);
const SQUASH = Math.cos((34.5 * Math.PI) / 180);

export function DayPlan({ children }: { children?: React.ReactNode }) {
  const group = useId();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState(0);
  const target = useRef(0);
  const redraw = useRef(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const base = document.createElement("canvas");
    let to = (lng: number, lat: number) => ({ x: lng, y: lat });
    let baseFor = "";
    let travelled = 0;

    const trace = (ctx: CanvasRenderingContext2D, ring: readonly (readonly [number, number])[]) => {
      ctx.beginPath();
      ring.forEach(([lng, lat], i) => {
        const p = to(lng, lat);
        if (i) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      });
    };

    const layout = ({ w, h }: Stage) => {
      const wide = w > 960;
      const perLat = wide ? Math.max(h / 0.6, w / 1.25) : Math.min(h / 0.47, w / 0.5);
      const centre = wide ? { x: 0.68, y: 0.5, lng: 135.32, lat: 34.53 } : { x: 0.5, y: 0.5, lng: 135.36, lat: 34.56 };
      to = (lng, lat) => ({
        x: w * centre.x + (lng - centre.lng) * perLat * SQUASH,
        y: h * centre.y - (lat - centre.lat) * perLat,
      });
      baseFor = "";
    };

    // Coastline the way engraved charts show it: the sea is ruled, and lines follow the shore.
    const printBase = ({ w, h, ink }: Stage) => {
      const dpr = canvas.width / w;
      base.width = canvas.width;
      base.height = canvas.height;
      const ctx = base.getContext("2d");
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      const line = ink("--line");
      const ground = ink("--ground");
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      for (let y = 3; y < h + 10; y += 6.5) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const yy = y + 2.4 * Math.sin(x * 0.02 + y * 0.06) + 1.2 * Math.sin(x * 0.047 - y * 0.02);
          if (x) ctx.lineTo(x, yy);
          else ctx.moveTo(x, yy);
        }
        ctx.stroke();
      }
      ctx.lineJoin = "round";
      for (const reach of [30, 23, 16.5, 11, 6.5, 3]) {
        for (const [color, extra] of [[line, 2.2], [ground, 0]] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = reach * 2 + extra;
          for (const ring of SHORES) {
            trace(ctx, ring);
            ctx.closePath();
            ctx.stroke();
          }
        }
      }
      for (const ring of SHORES) {
        trace(ctx, ring);
        ctx.closePath();
        ctx.fillStyle = ground;
        ctx.fill();
        ctx.strokeStyle = ink("--fg");
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      const box = canvas.getBoundingClientRect();
      const text = windowRef.current?.getBoundingClientRect();
      if (text && w > 960) {
        const edge = text.right - box.left;
        const fade = ctx.createLinearGradient(edge - 20, 0, edge + 130, 0);
        fade.addColorStop(0, "#000");
        fade.addColorStop(1, "transparent");
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "source-over";
      }
    };

    const draw = (s: Stage, dt: number) => {
      const { ctx, w, h, ink } = s;
      const stamp = `${canvas.width}x${canvas.height}${ink("--ground")}`;
      if (stamp !== baseFor) {
        printBase(s);
        baseFor = stamp;
      }
      ctx.drawImage(base, 0, 0, w, h);

      travelled += (target.current - travelled) * (dt ? 1 - Math.exp(-dt * 5) : 1);
      if (Math.abs(travelled - target.current) < 0.004) travelled = target.current;

      const city = PARTS.slice(1).map((p) => to(p.place.lng, p.place.lat));
      const legs = [
        RIDE.map(([lng, lat]) => to(lng, lat)),
        [to(135.502, 34.665), city[0]],
        [city[0], city[1]],
      ];
      ctx.strokeStyle = ink("--line-2");
      ctx.lineWidth = 5;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      legs.forEach((leg, i) => {
        const share = Math.min(1, Math.max(0, travelled - i + 1));
        if (!share) return;
        const lengths = leg.slice(1).map((p, n) => Math.hypot(p.x - leg[n].x, p.y - leg[n].y));
        let left = lengths.reduce((a, b) => a + b, 0) * share;
        ctx.beginPath();
        ctx.moveTo(leg[0].x, leg[0].y);
        for (let n = 0; n < lengths.length && left > 0; n++) {
          const t = Math.min(1, left / lengths[n]);
          ctx.lineTo(leg[n].x + (leg[n + 1].x - leg[n].x) * t, leg[n].y + (leg[n + 1].y - leg[n].y) * t);
          left -= lengths[n];
        }
        ctx.stroke();
      });

      const small = w <= 960;
      const face = getComputedStyle(canvas);
      const names = `600 ${small ? 16 : 18}px ${face.fontFamily}`;
      // The two numbers from the structured data beside it, now on the map.
      const figures = `500 ${small ? 14 : 15}px ${face.getPropertyValue("--font-mono-face")}`;
      ctx.textBaseline = "middle";
      PARTS.forEach((p, i) => {
        const at = to(p.place.lng, p.place.lat);
        const here = i === target.current;
        const r = here ? 10 : 6;
        ctx.fillStyle = ink(here ? "--line-2" : "--fg");
        ctx.beginPath();
        ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ink("--ground");
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // On a narrow map there is no room beside the dots, so labels go above or below, inside the edges.
        ctx.font = names;
        const named = ctx.measureText(p.short).width;
        const left = i === 0 && !small;
        const x = left ? at.x - 20 : i === 0 ? 14 : Math.min(at.x + 16, w - 14 - named);
        const y = at.y + (i === 1 ? (small ? -24 : -18) : i === 2 ? 20 : small ? 30 : 0);
        ctx.textAlign = left ? "right" : "left";
        const where = `${p.place.lat}, ${p.place.lng}`;
        const below = y + (i === 1 ? -22 : 22);
        if (here) {
          // A blank patch behind the label, so a line of the sea can't be read as a dash.
          ctx.font = figures;
          const wide = ctx.measureText(where).width + 12;
          const start = left ? x : Math.min(x, w - 8 - wide + 6);
          ctx.fillStyle = ink("--ground");
          ctx.fillRect(left ? x - wide + 6 : start - 6, Math.min(y, below) - 13, wide, 48);
          ctx.fillStyle = ink("--fg");
          ctx.fillText(where, start, below);
        }
        ctx.font = names;
        ctx.lineWidth = 7;
        ctx.strokeStyle = ink("--ground");
        ctx.strokeText(p.short, x, y);
        ctx.fillStyle = ink("--fg");
        ctx.fillText(p.short, x, y);
      });
      ctx.textAlign = "left";
    };

    const stage = createStage(canvas, {
      layout,
      draw,
      moving: () => travelled !== target.current,
    });
    redraw.current = stage.redraw;
    document.fonts.ready.then(stage.redraw);
    return stage.destroy;
  }, []);

  const choose = (i: number) => {
    target.current = i;
    setPart(i);
    redraw.current();
  };

  const p = PARTS[part];

  return (
    <figure className={css.figure}>
      <canvas ref={canvasRef} className={css.canvas} aria-hidden />
      <div ref={windowRef} className={css.window}>
        <div className={css.intro}>{children}</div>
        <figcaption className={css.plan}>
          <fieldset className={css.parts}>
            <legend className={css.day}>Day 1: Arrival and Sightseeing</legend>
            {PARTS.map((x, i) => (
              <label key={x.id}>
                <input type="radio" name={group} checked={i === part} onChange={() => choose(i)} />
                <span>{x.label}</span>
              </label>
            ))}
          </fieldset>
          <div className={css.stop} aria-live="polite">
            <p className="head-3">{p.description}</p>
            <p>{p.brief}</p>
          </div>
          <pre className={css.json} aria-label="The same stop as structured data">
            <code>
              {[
                `"${p.id}": [{`,
                `  "description": "${p.description}",`,
                `  "brief": "${p.brief}"`,
                `}],`,
                `"topplacestovisit": [{`,
                `  "name": "${p.place.name}",`,
                `  "coordinates": { "lat": ${p.place.lat}, "lng": ${p.place.lng} }`,
                `}]`,
              ].map((line) => (
                <span key={line}>{line}</span>
              ))}
            </code>
          </pre>
          <p className={`${css.source} small soft`}>
            Part of a plan Waypoint made for Osaka. The map is a simplified drawing of the bay.
          </p>
        </figcaption>
      </div>
    </figure>
  );
}
