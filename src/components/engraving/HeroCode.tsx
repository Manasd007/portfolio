"use client";

import { useEffect, useRef } from "react";
import { HERO_COLUMNS, heroSource } from "@/data/heroSource";
import { isLampOn, watchLamp } from "@/lib/lamp";
import { createStage, type Stage } from "@/lib/stage";
import { readGlyphs, type Glyph } from "./glyphs";

const FONT_PX = 13;
const ROW_PX = 20;
const GAP = 6;
const SHIFT = 41;
const STRIDE = HERO_COLUMNS + GAP;
const IDLE_AFTER = 2.5;
const COOL_RATE = 1.7;
const COMPILED = 0.5;
const SCRAMBLE = 0.16;
const NOISE = "01{}[]<>=/#%";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const lineAt = (row: number, column: number) =>
  heroSource[(row + column * SHIFT + heroSource.length) % heroSource.length];

const buildRow = (row: number, cols: number, inset: number, side: 0 | 1) => {
  let text = lineAt(row, -1)[side].padEnd(STRIDE).slice(STRIDE - inset);
  for (let c = 0; text.length < cols; c++) text += lineAt(row, c)[side].padEnd(STRIDE);
  return text.slice(0, cols);
};

const noiseAt = (row: number, col: number, tick: number) => {
  const n = Math.sin(row * 127.1 + col * 311.7 + tick * 74.7) * 43758.5453;
  return NOISE[Math.floor((n - Math.floor(n)) * NOISE.length)];
};

/**
 * What the UV lamp finds in the hero paper: Conduit's source, printed faintly,
 * which turns into its real Python bytecode wherever the lamp is held.
 */
export function HeroCode() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.closest("section");
    if (!canvas || !host) return;

    const base = document.createElement("canvas");
    const font = `500 ${FONT_PX}px ${getComputedStyle(canvas).fontFamily}`;
    let cell = 8;
    let cols = 0;
    let rows = 0;
    let source: string[] = [];
    let bytecode: string[] = [];
    let heat = new Float32Array(0);
    let letters: { font: string; glyphs: Glyph[] }[] = [];
    let quiet: { left: number; top: number; right: number; bottom: number }[] = [];
    let baseInk = "";
    let lastMove = -Infinity;
    const at = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    const cutOut = (ctx: CanvasRenderingContext2D) => {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.textBaseline = "alphabetic";
      ctx.lineWidth = 14;
      ctx.lineJoin = "round";
      for (const line of letters) {
        ctx.font = line.font;
        for (const g of line.glyphs) {
          ctx.strokeText(g.char, g.x, g.y);
          ctx.fillText(g.char, g.x, g.y);
        }
      }
      ctx.restore();
    };

    const layout = ({ ctx, w, h }: Stage) => {
      ctx.font = font;
      cell = ctx.measureText("0".repeat(100)).width / 100;
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / ROW_PX);
      const box = canvas.getBoundingClientRect();
      const words = [...host.querySelectorAll("[data-clear]")].map((el) => el.getBoundingClientRect());
      const inset = clamp(Math.round(((words[0]?.left ?? box.left) - box.left) / cell), 0, STRIDE);
      quiet = words.map((r) => ({
        left: r.left - box.left - 60,
        top: r.top - box.top - 26,
        right: r.right - box.left + 24,
        bottom: r.bottom - box.top + 26,
      }));
      const bar = document.querySelector("header")?.offsetHeight ?? 0;
      quiet.push({ left: 0, top: 0, right: w, bottom: bar });
      source = Array.from({ length: rows }, (_, r) => buildRow(r, cols, inset, 0));
      bytecode = Array.from({ length: rows }, (_, r) => buildRow(r, cols, inset, 1));
      heat = new Float32Array(cols * rows);
      letters = [...host.querySelectorAll<HTMLElement>("[data-letters]")].map((line) => {
        const glyphs = readGlyphs(ctx, line, box);
        return { font: ctx.font, glyphs };
      });
      baseInk = "";
    };

    const hushed = (r: number, c: number) => {
      const x = c * cell;
      const y = r * ROW_PX + ROW_PX / 2;
      return quiet.some((q) => x > q.left && x < q.right && y > q.top && y < q.bottom);
    };

    const printBase = ({ w, h, ink }: Stage) => {
      base.width = canvas.width;
      base.height = canvas.height;
      const ctx = base.getContext("2d");
      if (!ctx) return;
      ctx.scale(canvas.width / w, canvas.height / h);
      ctx.font = font;
      ctx.textBaseline = "middle";
      ctx.fillStyle = ink("--fg");
      ctx.globalAlpha = 0.24;
      source.forEach((text, r) => {
        const seen = [...text].map((ch, c) => (hushed(r, c) ? " " : ch)).join("");
        ctx.fillText(seen, 0, r * ROW_PX + ROW_PX / 2);
      });
    };

    const warm = (dt: number, time: number, w: number) => {
      const cool = Math.exp(-dt * COOL_RATE);
      for (let i = 0; i < heat.length; i++) heat[i] = heat[i] < 0.02 ? 0 : heat[i] * cool;
      const radius = clamp(w * 0.12, 92, 190);
      const reach = radius + 40;
      const r1 = clamp(Math.ceil((at.y + reach) / ROW_PX), 0, rows);
      const c1 = clamp(Math.ceil((at.x + reach) / cell), 0, cols);
      for (let r = clamp(Math.floor((at.y - reach) / ROW_PX), 0, rows); r < r1; r++) {
        const dy = r * ROW_PX + ROW_PX / 2 - at.y;
        for (let c = clamp(Math.floor((at.x - reach) / cell), 0, cols); c < c1; c++) {
          const ragged =
            Math.sin(c * 0.31 + Math.sin(r * 0.9 + time * 0.8) * 1.6) * 14 + Math.sin(r * 1.1 - c * 0.17 - time * 0.6) * 12;
          const level = clamp((radius - Math.hypot(c * cell - at.x, dy) + ragged) / 44, 0, 1);
          const i = r * cols + c;
          if (level > heat[i]) heat[i] = level;
        }
      }
    };

    const draw = (s: Stage, dt: number) => {
      if (!isLampOn()) return;
      const { ctx, w, h, time, ink } = s;
      if (ink("--fg") !== baseInk) {
        baseInk = ink("--fg");
        printBase(s);
      }
      const idle = performance.now() - lastMove > IDLE_AFTER * 1000;
      if (idle) {
        target.x = w * (0.68 + 0.2 * Math.sin(time * 0.37));
        target.y = h * (0.72 + 0.16 * Math.sin(time * 0.59));
      }
      const follow = dt ? 1 - Math.exp(-dt * (idle ? 2.2 : 11)) : 1;
      at.x += (target.x - at.x) * follow;
      at.y += (target.y - at.y) * follow;
      warm(dt, time, w);

      ctx.drawImage(base, 0, 0, w, h);
      ctx.font = font;
      ctx.textBaseline = "middle";
      const tick = Math.floor(time * 14);
      const hot = ink("--rose");
      const turning = ink("--oxblood");
      for (let r = 0; r < rows; r++) {
        const top = r * ROW_PX;
        let c = 0;
        while (c < cols) {
          const level = heat[r * cols + c];
          if (level < SCRAMBLE || hushed(r, c)) {
            c++;
            continue;
          }
          const compiled = level >= COMPILED;
          const start = c;
          let text = "";
          while (c < cols) {
            const next = heat[r * cols + c];
            if (next < SCRAMBLE || next >= COMPILED !== compiled) break;
            const ch = bytecode[r][c];
            text += compiled || ch === " " ? ch : noiseAt(r, c, tick);
            c++;
          }
          ctx.clearRect(start * cell, top, (c - start) * cell, ROW_PX);
          ctx.fillStyle = compiled ? hot : turning;
          ctx.fillText(text, start * cell, top + ROW_PX / 2);
        }
      }
      cutOut(ctx);
    };

    let stage: ReturnType<typeof createStage> | undefined;
    let gone = false;
    let stopWatching = () => {};
    const start = () => {
      document.fonts
        .load(font)
        .catch(() => undefined)
        .then(() => {
          if (!gone && !stage) stage = createStage(canvas, { layout, draw, moving: isLampOn });
        });
    };
    // Nothing is loaded or drawn until the lamp is first switched on.
    if (isLampOn()) start();
    else {
      stopWatching = watchLamp(() => {
        if (isLampOn()) start();
      });
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      target.x = e.clientX - box.left;
      target.y = e.clientY - box.top;
      lastMove = performance.now();
    };
    host.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      gone = true;
      stopWatching();
      stage?.destroy();
      host.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="absolute inset-0 -z-1 h-full w-full font-mono"
    />
  );
}
