import { watchLamp } from "@/lib/lamp";
import { prefersReducedMotion } from "@/lib/motion";

/** What every engraved sheet needs: one shader over the whole canvas, inks, and a clock. */

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const MAX_PIXELS = 5.5e6;

export function openPress(canvas: HTMLCanvasElement, fragment: string) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  if (!gl || !gl.getExtension("OES_standard_derivatives")) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  return {
    gl,
    at: (name: string) => gl.getUniformLocation(program, name),
    print: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
    /** Matches the drawing buffer to the canvas. Returns null while it has no size. */
    fit: () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PIXELS / (w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      return { w, h, dpr };
    },
    close: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}

/** Reads colour tokens as the 0 to 1 values a shader wants. */
export function inkReader() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  return (style: CSSStyleDeclaration, token: string) => {
    if (!ctx) return [0, 0, 0];
    ctx.fillStyle = style.getPropertyValue(token).trim();
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v / 255);
  };
}

type Run = {
  resize: () => void;
  /** dt is smoothed for motion. passed is the real time since the last frame. */
  frame: (dt: number, passed: number) => void;
  relight: () => void;
};

/** Runs frames only while the canvas can be seen, and none at all under reduced motion. */
export function runPress(canvas: HTMLCanvasElement, { resize, frame, relight }: Run) {
  const reduce = prefersReducedMotion();
  let last = 0;
  let raf = 0;
  let visible = false;

  const request = () => {
    if (!raf && visible && !reduce && !document.hidden) raf = requestAnimationFrame(tick);
  };
  const tick = (now: number) => {
    raf = 0;
    const passed = last ? (now - last) / 1000 : 0;
    last = now;
    frame(Math.min(passed, 0.05), passed);
    request();
  };
  const rest = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  const sizes = new ResizeObserver(() => {
    resize();
    request();
  });
  sizes.observe(canvas);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
    else rest();
  });
  seen.observe(canvas);
  const unwatch = watchLamp(relight);
  const onVisibility = () => (document.hidden ? rest() : request());
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    rest();
    sizes.disconnect();
    seen.disconnect();
    unwatch();
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
