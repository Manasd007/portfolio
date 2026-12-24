"use client";

import { useEffect, useRef } from "react";
import { HERO_COLUMNS, heroSource } from "@/data/heroSource";
import { prefersReducedMotion } from "@/lib/motion";

const FONT_PX = 13;
const ROW_PX = 20;
const MAX_DPR = 2;
const COLUMN_GAP = 6;
const COLUMN_SHIFT = 41;
const IDLE_AFTER = 2.5;
const COOL_RATE = 1.7;
const COMPILED = 0.5;
const SCRAMBLE = 0.16;
const WORDS = /\S+/g;
const GLYPHS = "01{}[]<>=/#%";
const KEYWORDS =
  /\b(async|await|def|return|if|else|for|in|not|or|and|raise|try|except|as|continue|while|True|False|None|is)\b/g;

const STRIDE = HERO_COLUMNS + COLUMN_GAP;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const lineAt = (row: number, column: number) =>
  heroSource[(row + column * COLUMN_SHIFT + heroSource.length) % heroSource.length];

const buildRow = (row: number, cols: number, inset: number, side: 0 | 1) => {
  let text = lineAt(row, -1)[side].padEnd(STRIDE).slice(STRIDE - inset);
  for (let c = 0; text.length < cols; c++) text += lineAt(row, c)[side].padEnd(STRIDE);
  return text.slice(0, cols);
};

const glyphAt = (row: number, col: number, tick: number) => {
  const n = Math.sin(row * 127.1 + col * 311.7 + tick * 74.7) * 43758.5453;
  return GLYPHS[Math.floor((n - Math.floor(n)) * GLYPHS.length)];
};

const prepare = (ctx: CanvasRenderingContext2D, font: string) => {
  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.textRendering = "geometricPrecision";
};

export function HeroCompile() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const base = document.createElement("canvas");
    const baseCtx = base.getContext("2d");
    if (!baseCtx) return;

    const font = `${FONT_PX}px ${getComputedStyle(canvas).fontFamily}`;
    const reduce = prefersReducedMotion();

    let w = 0;
    let h = 0;
    let cell = 8;
    let cols = 0;
    let rows = 0;
    let inset = 0;
    let textTop = 0;
    let radius = 150;
    let bytecode: string[] = [];
    let heat = new Float32Array(0);

    let time = 0;
    let last = 0;
    let raf = 0;
    let onScreen = true;
    let disposed = false;
    let lastMove = -Infinity;
    const at = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    const fade = (y: number) =>
      (1 - clamp((y - textTop + 110) / 170, 0, 1) * 0.84) * (0.25 + 0.75 * clamp((y - 40) / 50, 0, 1));

    const drift = () => {
      target.x = w * (0.62 + 0.24 * Math.sin(time * 0.37));
      target.y = h * (0.3 + 0.15 * Math.sin(time * 0.59));
    };

    const paintBase = () => {
      baseCtx.clearRect(0, 0, w, h);
      for (let r = 0; r < rows; r++) {
        const y = r * ROW_PX + ROW_PX / 2;
        const text = buildRow(r, cols, inset, 0);
        const strength = fade(y);
        baseCtx.fillStyle = `rgba(236,233,226,${0.17 * strength})`;
        for (const pattern of [WORDS, KEYWORDS]) {
          for (const match of text.matchAll(pattern)) baseCtx.fillText(match[0], match.index * cell, y);
        }
      }
    };

    const resize = () => {
      const nextW = canvas.clientWidth;
      const nextH = canvas.clientHeight;
      if (!nextW || !nextH) return;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      w = nextW;
      h = nextH;
      for (const [el, c] of [[canvas, ctx], [base, baseCtx]] as const) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      prepare(ctx, font);
      prepare(baseCtx, font);
      cell = ctx.measureText("0".repeat(100)).width / 100;
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / ROW_PX);
      const heading = canvas.closest("section")?.querySelector("h1");
      const box = canvas.getBoundingClientRect();
      const text = heading?.getBoundingClientRect();
      inset = clamp(Math.round(((text?.left ?? box.left) - box.left) / cell), 0, STRIDE);
      textTop = text ? text.top - box.top : h * 0.6;
      radius = clamp(w * 0.12, 92, 180);
      bytecode = Array.from({ length: rows }, (_, r) => buildRow(r, cols, inset, 1));
      heat = new Float32Array(cols * rows);
      paintBase();
    };

    const warm = (dt: number) => {
      const cool = Math.exp(-dt * COOL_RATE);
      for (let i = 0; i < heat.length; i++) heat[i] = heat[i] < 0.02 ? 0 : heat[i] * cool;

      const reach = radius + 40;
      const r0 = clamp(Math.floor((at.y - reach) / ROW_PX), 0, rows);
      const r1 = clamp(Math.ceil((at.y + reach) / ROW_PX), 0, rows);
      const c0 = clamp(Math.floor((at.x - reach) / cell), 0, cols);
      const c1 = clamp(Math.ceil((at.x + reach) / cell), 0, cols);
      for (let r = r0; r < r1; r++) {
        const dy = r * ROW_PX + ROW_PX / 2 - at.y;
        for (let c = c0; c < c1; c++) {
          const dx = c * cell - at.x;
          const ragged =
            Math.sin(c * 0.31 + Math.sin(r * 0.9 + time * 0.8) * 1.6) * 14 +
            Math.sin(r * 1.1 - c * 0.17 - time * 0.6) * 12;
          const level = clamp((radius - Math.hypot(dx, dy) + ragged) / 44, 0, 1);
          const i = r * cols + c;
          if (level > heat[i]) heat[i] = level;
        }
      }
    };

    const paint = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(base, 0, 0, w, h);
      const tick = Math.floor(time * 14);

      for (let r = 0; r < rows; r++) {
        const top = r * ROW_PX;
        const y = top + ROW_PX / 2;
        const strength = fade(y);
        let c = 0;
        while (c < cols) {
          const level = heat[r * cols + c];
          if (level < SCRAMBLE) {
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
            text += compiled || ch === " " ? ch : glyphAt(r, c, tick);
            c++;
          }
          ctx.clearRect(start * cell, top, (c - start) * cell, ROW_PX);
          ctx.fillStyle = compiled
            ? `rgba(240,105,63,${0.92 * strength})`
            : `rgba(255,186,154,${0.7 * strength})`;
          ctx.fillText(text, start * cell, y);
        }
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      time += dt;
      const idle = time - lastMove > IDLE_AFTER;
      if (idle) drift();
      const ease = 1 - Math.exp(-dt * (idle ? 2.2 : 11));
      at.x += (target.x - at.x) * ease;
      at.y += (target.y - at.y) * ease;
      warm(dt);
      paint();
      loop();
    };
    const loop = () => {
      if (raf || reduce || disposed || !onScreen || document.hidden) return;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const resume = () => {
      last = performance.now();
      loop();
    };

    const settle = () => {
      resize();
      if (!w) return;
      drift();
      at.x = target.x;
      at.y = target.y;
      warm(0);
      paint();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      if (e.clientY > box.bottom) return;
      target.x = e.clientX - box.left;
      target.y = e.clientY - box.top;
      lastMove = time;
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else resume();
    };
    const sizes = new ResizeObserver(() => {
      if (canvas.clientWidth !== w || canvas.clientHeight !== h) settle();
    });
    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) resume();
      else stop();
    });

    document.fonts
      .load(font)
      .catch(() => undefined)
      .then(() => {
        if (disposed) return;
        settle();
        canvas.style.opacity = "1";
        sizes.observe(canvas);
        if (reduce) return;
        visible.observe(canvas);
        window.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("visibilitychange", onVisibility);
      });

    return () => {
      disposed = true;
      stop();
      sizes.disconnect();
      visible.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div className="hero-compile" aria-hidden>
      <canvas ref={canvasRef} className="hero-compile__canvas" />
    </div>
  );
}
