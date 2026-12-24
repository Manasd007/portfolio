import { prefersReducedMotion } from "@/lib/motion";
import { watchLamp } from "@/lib/lamp";

export type Stage = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  time: number;
  /** Reads a colour token as it applies to this canvas, in the current light. */
  ink: (token: string) => string;
};

type Options = {
  /** Called before the first frame and whenever the canvas changes size. */
  layout?: (stage: Stage) => void;
  draw: (stage: Stage, dt: number) => void;
  /** Return true while something is moving. Otherwise the canvas only paints on redraw(). */
  moving?: () => boolean;
};

const MAX_DPR = 2;

/**
 * A 2D canvas that keeps itself sharp, repaints when the light changes,
 * and does no work while it is off screen or the tab is hidden.
 */
export function createStage(canvas: HTMLCanvasElement, { layout, draw, moving }: Options) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { redraw: () => {}, destroy: () => {} };

  const inks = new Map<string, string>();
  const stage: Stage = {
    ctx,
    w: 0,
    h: 0,
    time: 0,
    ink: (token) => {
      let value = inks.get(token);
      if (!value) {
        value = getComputedStyle(canvas).getPropertyValue(token).trim();
        inks.set(token, value);
      }
      return value;
    },
  };

  let raf = 0;
  let last = 0;
  let visible = false;
  let stale = true;

  const frame = (now: number) => {
    raf = 0;
    if (!stage.w) return;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    stage.time += dt;
    stale = false;
    ctx.clearRect(0, 0, stage.w, stage.h);
    draw(stage, dt);
    if (moving?.() && !prefersReducedMotion()) request();
    else last = 0;
  };
  const request = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const redraw = () => {
    stale = true;
    request();
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    stage.w = w;
    stage.h = h;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layout?.(stage);
    redraw();
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const seen = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && (stale || moving?.())) request();
      if (!visible) {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    },
    { rootMargin: "240px" }
  );
  seen.observe(canvas);
  const unwatch = watchLamp(() => {
    inks.clear();
    redraw();
  });
  const onVisibility = () => {
    if (!document.hidden) redraw();
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    redraw,
    destroy: () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      unwatch();
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
