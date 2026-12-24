import { prefersReducedMotion } from "@/lib/motion";
import { inkReader, openPress, runPress } from "./press";

/**
 * A portrait in ruled lines, the way a banknote plate is cut. The lines run on a slant across
 * the whole sheet, bend over the form of the head, and swell where the face is dark. They keep
 * travelling while the face holds still.
 */

const FRAGMENT = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 size, hand, turn;
uniform vec4 figure, words;
uniform float dpr, time, pitch, drawn, wind, press, foot, night;
uniform sampler2D plate;
uniform vec3 iris[3];
uniform vec3 paper, ink;

vec2 within(vec2 uv) { return clamp(uv, .004, .996); }
float tone(vec2 uv) { uv = within(uv); return texture2D(plate, vec2(uv.x, uv.y * 2. / 3.)).r; }
float relief(vec2 uv) { uv = within(uv); return texture2D(plate, vec2(uv.x * .5, (2. + uv.y) / 3.)).r; }
float person(vec2 uv) {
  vec2 on = step(0., uv) * step(uv, vec2(1.));
  uv = within(uv);
  return on.x * on.y * texture2D(plate, vec2(.5 + uv.x * .5, (2. + uv.y) / 3.)).r;
}

const vec2 ACROSS = vec2(.57, .82);
const vec2 ALONG = vec2(.82, -.57);

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;

  // What stands out moves with the turn, what sits back moves against it.
  vec2 q = p;
  for (int i = 0; i < 4; i++) q = p - turn * (relief((q - figure.xy) / figure.zw) - .35);
  vec2 uv = (q - figure.xy) / figure.zw;
  float who = person(uv) * mix(1., smoothstep(1., .8, uv.y), foot);

  // The cursor pushes the lines aside. No rings: they read as a target when they land on a face.
  float far = length(p - hand);
  float near = press * exp(-far * far / 24000.);

  float s = dot(q, ALONG);
  float rows = dot(q, ACROSS) - relief(uv) * figure.z * .07;
  rows += (9. * sin(s * .0052 + time * .24) + 5. * sin(s * .011 - time * .17)) * (1. - .7 * who);
  rows = (rows - near * pitch * 3.) / pitch;
  float soft = min(fwidth(rows), 1.) + .001;
  float f = rows - wind;
  float x = abs(fract(f) - .5) * 2.;

  float shade = tone(uv);
  shade = mix(shade, pow(1. - shade, 1.25), night);
  float duty = mix(.12, .05 + .84 * shade, who);

  vec2 off = max(max(words.xy - p, p - words.zw), 0.);
  duty *= smoothstep(0., 84., length(off)) * smoothstep(-20., 150., p.y);

  // Each line is cut in one stroke, alternately from either side, and each sets off when it likes.
  float line = floor(f);
  float way = (dot(p, ALONG) + .57 * size.y) / (.82 * size.x + .57 * size.y);
  way = mix(way, 1. - way, mod(line, 2.));
  float late = fract(sin(line * 12.9898) * 43758.5453);
  float cut = step(way, drawn * 1.7 - late * .7);

  float cover = smoothstep(duty + soft, duty - soft, x) * min(1., duty / .05) * cut;

  // Colour belongs to the ground. The face is printed in one ink.
  float side = p.x / size.x;
  vec3 ground = mix(iris[0], iris[1], smoothstep(.02, .42, side));
  ground = mix(ground, iris[2], smoothstep(.40, .82, side));
  vec3 face = mix(ink, iris[2], (1. - night) * .8 * smoothstep(.12, .4, abs(uv.x - .48)));
  gl_FragColor = vec4(mix(paper, mix(ground, face, who), cover * mix(.62, 1., who)), 1.);
}`;

/** Where the tip of the nose is on the plate, as printed by scripts/portrait.py. */
const NOSE = { x: 0.4799, y: 0.5442 };
const DRAW_SECONDS = 2.6;
const LINES_PER_SECOND = 0.3;

type Parts = { figure: HTMLElement; words: HTMLElement; plate: HTMLImageElement };

export function engravePortrait(canvas: HTMLCanvasElement, { figure, words, plate }: Parts) {
  const press = openPress(canvas, FRAGMENT);
  if (!press) return null;
  const { gl, at } = press;
  const u = {
    size: at("size"), hand: at("hand"), turn: at("turn"), figure: at("figure"), words: at("words"),
    dpr: at("dpr"), time: at("time"), pitch: at("pitch"), drawn: at("drawn"), wind: at("wind"), press: at("press"),
    foot: at("foot"), night: at("night"), iris: at("iris"), paper: at("paper"), ink: at("ink"),
  };
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, plate);

  const rgb = inkReader();
  const reduce = prefersReducedMotion();
  const face = { x: 0, y: 0, w: 1 };
  let sheet = { w: 1, h: 1 };
  let time = 0;
  let wind = 0;
  let progress = reduce ? 1 : 0;
  let drawing = false;
  let scrolled = window.scrollY;
  let weight = 0;
  let weightTo = 0;
  const hand = { x: 0, y: 0 };
  const handTo = { x: 0, y: 0 };
  const turn = { x: 0, y: 0 };

  const takeInks = () => {
    const style = getComputedStyle(canvas);
    const ground = rgb(style, "--ground");
    gl.uniform3fv(u.iris, ["--iris-1", "--iris-2", "--iris-3"].flatMap((t) => rgb(style, t)));
    gl.uniform3fv(u.paper, ground);
    gl.uniform3fv(u.ink, rgb(style, "--fg"));
    // On a dark sheet the ink is light, so it has to print the highlights instead.
    gl.uniform1f(u.night, ground[1] < 0.5 ? 1 : 0);
  };

  const paint = () => {
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.wind, wind % 1000);
    gl.uniform1f(u.drawn, 1 - Math.pow(1 - progress, 1.6));
    gl.uniform1f(u.press, weight);
    gl.uniform2f(u.hand, hand.x, hand.y);
    gl.uniform2f(u.turn, turn.x, turn.y);
    press.print();
  };

  const resize = () => {
    const fit = press.fit();
    if (!fit) return;
    sheet = fit;
    const box = canvas.getBoundingClientRect();
    const f = figure.getBoundingClientRect();
    const t = words.getBoundingClientRect();
    const left = f.left - box.left;
    const top = f.top - box.top;
    const pitch = Math.min(5.6, Math.max(3.4, f.width / 158));
    face.x = left + NOSE.x * f.width;
    face.y = top + NOSE.y * f.height;
    face.w = f.width;
    gl.uniform2f(u.size, fit.w, fit.h);
    gl.uniform1f(u.dpr, fit.dpr);
    gl.uniform1f(u.pitch, pitch);
    gl.uniform4f(u.figure, left, top, f.width, f.height);
    gl.uniform4f(u.words, t.left - box.left, t.top - box.top, t.right - box.left, t.bottom - box.top);
    gl.uniform1f(u.foot, f.bottom < box.bottom - 8 ? 1 : 0);
    takeInks();
    paint();
  };

  const frame = (dt: number, passed: number) => {
    time += dt;
    if (drawing) progress = Math.min(1, progress + Math.min(passed, 0.5) / DRAW_SECONDS);

    // Scrolling feeds the lines through faster, like paper through a press.
    wind += dt * LINES_PER_SECOND + Math.min(Math.abs(window.scrollY - scrolled), 200) * 0.0035;
    scrolled = window.scrollY;

    const follow = 1 - Math.exp(-dt * 9);
    hand.x += (handTo.x - hand.x) * follow;
    hand.y += (handTo.y - hand.y) * follow;
    weight += (weightTo - weight) * (1 - Math.exp(-dt * 4));

    const lean = (v: number) => Math.max(-1, Math.min(1, v));
    const idle = 1 - weight;
    const toX = weight * lean(((hand.x - face.x) / sheet.w) * 1.7) + idle * 0.55 * Math.sin(time * 0.6);
    const toY = weight * lean(((hand.y - face.y) / sheet.h) * 1.7) + idle * 0.4 * Math.sin(time * 0.43 + 1);
    const settle = 1 - Math.exp(-dt * 5);
    turn.x += (toX * face.w * 0.058 - turn.x) * settle;
    turn.y += (toY * face.w * 0.034 - turn.y) * settle;
    paint();
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const box = canvas.getBoundingClientRect();
    if (e.clientY < box.top || e.clientY > box.bottom) {
      weightTo = 0;
      return;
    }
    handTo.x = e.clientX - box.left;
    handTo.y = e.clientY - box.top;
    if (weight < 0.05) Object.assign(hand, handTo);
    weightTo = 1;
  };
  const onLeave = () => {
    weightTo = 0;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);

  const stop = runPress(canvas, {
    resize,
    frame,
    relight: () => {
      takeInks();
      paint();
    },
  });
  // The cutting waits until there is someone to watch it.
  const arrived = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      drawing = true;
      arrived.disconnect();
    },
    { rootMargin: "0px 0px -30% 0px" }
  );
  arrived.observe(figure);

  return {
    again: () => {
      progress = 0;
      drawing = true;
    },
    stop: () => {
      stop();
      arrived.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      press.close();
    },
  };
}
