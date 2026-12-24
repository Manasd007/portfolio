import { prefersReducedMotion } from "@/lib/motion";
import { readGlyphs } from "./glyphs";
import { inkReader, openPress, runPress } from "./press";

/**
 * Draws a name the way an intaglio plate does: one field of ruled lines, fine across the
 * ground and swelling inside the letters. The letters are read from the real text in the
 * page, so what is drawn is always what is written there.
 */

const FRAGMENT = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 size;
uniform float dpr, time, pitch, inked, ground, press;
uniform sampler2D plate;
uniform vec3 iris[3];
uniform vec3 paper;
uniform vec2 hand;

float rule(float f, float duty) {
  float w = fwidth(f) * 1.1;
  float x = abs(fract(f) - .5) * 2.;
  return smoothstep(duty + w, duty - w, x) * smoothstep(0., .05, duty);
}

vec3 ink(float x) {
  vec3 c = mix(iris[0], iris[1], smoothstep(.02, .42, x));
  return mix(c, iris[2], smoothstep(.40, .82, x));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec4 m = texture2D(plate, p / size);
  float letter = m.r, relief = m.g, clear = m.b;

  float far = length(p - hand);
  float near = press * exp(-far * far / 52000.);

  float y = p.y + 10. * sin(p.x * .0062 + time * .22) + 6. * sin(p.x * .013 - p.y * .006 - time * .15);
  y += relief * pitch * 1.7;
  y += near * pitch * 1.15 * sin(far * .045 - time * 1.8);

  float weave = p.x * .042 + .9 * sin(p.y * .011 + time * .1);
  float sway = pitch * .62;
  float fine = .13 * (1. - clear);
  float net = max(rule((y + sway * sin(weave)) / pitch, fine), rule((y - sway * sin(weave)) / pitch, fine));

  float swell = .62 + .13 * sin(p.x * .0045 - p.y * .009 + time * .3) - .2 * near;
  float sweep = clamp(inked * 1.6 - p.x / size.x * .6, 0., 1.);
  float body = rule((y + 2.2 * sin(p.x * .05)) / pitch, swell * sweep);

  float cover = mix(net * ground, body, letter);
  gl_FragColor = vec4(mix(paper, ink(p.x / size.x), cover), 1.);
}`;

const INK_SECONDS = 1.3;

export function engrave(canvas: HTMLCanvasElement, host: HTMLElement) {
  const press = openPress(canvas, FRAGMENT);
  if (!press) return null;
  const { gl, at } = press;

  const u = {
    size: at("size"), dpr: at("dpr"), time: at("time"), pitch: at("pitch"), inked: at("inked"),
    ground: at("ground"), press: at("press"), iris: at("iris"), paper: at("paper"), hand: at("hand"),
  };

  const reduce = prefersReducedMotion();
  const plate = document.createElement("canvas");
  const rgb = inkReader();

  let w = 0;
  let h = 0;
  let time = 3;
  let inked = reduce ? 1 : 0;
  let weight = 0;
  let weightTo = 0;
  const hand = { x: 0, y: 0 };
  const handTo = { x: 0, y: 0 };

  const takeInks = () => {
    const style = getComputedStyle(host);
    gl.uniform3fv(u.iris, ["--iris-1", "--iris-2", "--iris-3"].flatMap((t) => rgb(style, t)));
    gl.uniform3fv(u.paper, rgb(style, "--ground"));
    gl.uniform1f(u.ground, parseFloat(style.getPropertyValue("--ground-print")) || 0);
  };

  /** Red: the letters. Green: their raised edges. Blue: clear windows behind running text. */
  const cutPlate = (scale: number) => {
    const ctx = plate.getContext("2d");
    if (!ctx) return;
    plate.width = Math.round(w * scale);
    plate.height = Math.round(h * scale);
    const box = canvas.getBoundingClientRect();
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, plate.width, plate.height);
    ctx.globalCompositeOperation = "lighter";

    // Only the shadow lands on the plate. Unlike ctx.filter, this blurs in every browser.
    const away = plate.width * 2;
    const soften = (color: string, blur: number, paint: () => void) => {
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = blur * 2 * scale;
      ctx.shadowOffsetX = away;
      ctx.translate(-away, 0);
      ctx.fillStyle = "#fff";
      paint();
      ctx.restore();
    };

    for (const line of host.querySelectorAll<HTMLElement>("[data-letters]")) {
      const size = parseFloat(getComputedStyle(line).fontSize);
      const glyphs = readGlyphs(ctx, line, box, scale);
      const letters = () => {
        for (const g of glyphs) ctx.fillText(g.char, g.x, g.y);
      };
      ctx.fillStyle = "#f00";
      letters();
      soften("#0f0", size / 13, letters);
    }

    for (const el of host.querySelectorAll<HTMLElement>("[data-clear]")) {
      const r = el.getBoundingClientRect();
      const x = (r.left - box.left) * scale;
      const y = (r.top - box.top) * scale;
      soften("#00f", 26, () =>
        ctx.fillRect(x - 44 * scale, y - 14 * scale, (r.width + 88) * scale, (r.height + 40) * scale)
      );
    }
    if (box.top + window.scrollY < 1) {
      for (const el of document.querySelectorAll<HTMLElement>("[data-clear-bar-item]")) {
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        soften("#00f", 16, () =>
          ctx.fillRect((r.left - 22) * scale, (r.top - 2) * scale, (r.width + 44) * scale, (r.height + 4) * scale)
        );
      }
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate);
  };

  const paint = () => {
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.inked, 1 - Math.pow(1 - inked, 3));
    gl.uniform1f(u.press, weight);
    gl.uniform2f(u.hand, hand.x, hand.y);
    press.print();
  };

  const frame = (dt: number, passed: number) => {
    time += dt;
    inked = Math.min(1, inked + Math.min(passed, 0.3) / INK_SECONDS);
    const follow = 1 - Math.exp(-dt * 9);
    hand.x += (handTo.x - hand.x) * follow;
    hand.y += (handTo.y - hand.y) * follow;
    weight += (weightTo - weight) * (1 - Math.exp(-dt * 4));
    paint();
  };

  const resize = () => {
    const size = press.fit();
    if (!size) return;
    const { dpr } = size;
    w = size.w;
    h = size.h;
    gl.uniform2f(u.size, w, h);
    gl.uniform1f(u.dpr, dpr);
    const letters = host.querySelector<HTMLElement>("[data-letters]");
    const type = letters ? parseFloat(getComputedStyle(letters).fontSize) : 200;
    gl.uniform1f(u.pitch, Math.min(9.5, Math.max(3.6, type / 32)));
    takeInks();
    cutPlate(dpr);
    paint();
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const box = canvas.getBoundingClientRect();
    handTo.x = e.clientX - box.left;
    handTo.y = e.clientY - box.top;
    if (weight < 0.05) Object.assign(hand, handTo);
    weightTo = 1;
  };
  const onLeave = () => {
    weightTo = 0;
  };
  host.addEventListener("pointermove", onMove, { passive: true });
  host.addEventListener("pointerleave", onLeave);
  const stop = runPress(canvas, {
    resize,
    frame,
    relight: () => {
      takeInks();
      paint();
    },
  });

  return () => {
    stop();
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
    press.close();
  };
}
