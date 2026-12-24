"use client";

import { useEffect, useRef, useState } from "react";
import { createStage, type Stage } from "@/lib/stage";
import { COOLDOWN_S, FAILURE_THRESHOLD, PROVIDERS, SPEED, attempt, newBreakers, route, stateOf } from "./breaker";
import css from "./gateway.module.css";

type Leg = "in" | "out" | "back" | "home";
type Request = {
  leg: Leg;
  at: number;
  chain: number[];
  hop: number;
  provider: number;
  ok: boolean;
  cached: boolean;
};
type Point = { x: number; y: number };

const EVERY_S = 0.36;
const CACHE_SHARE = 0.3;
const PACE: Record<Leg, number> = { in: 0.75, out: 0.95, back: 0.8, home: 0.7 };
const STRANDS = 7;

const ease = (t: number) => t * t * (3 - 2 * t);

const START = { answered: 0, cached: 0, failedOver: 0, errors: 0 };

export function Gateway() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gateRef = useRef<HTMLParagraphElement>(null);
  const portRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const breakers = useRef(newBreakers());
  const clock = useRef(0);
  /** Requests sent straight to the provider just touched, so its breaker reacts within seconds. */
  const aimed = useRef<number[]>([]);
  const [tally, setTally] = useState(START);
  const [status, setStatus] = useState<string[]>(() => PROVIDERS.map(() => "online"));
  const [down, setDown] = useState<boolean[]>(() => PROVIDERS.map(() => false));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const requests: Request[] = [];
    const life = PROVIDERS.map(() => 1);
    let wait = 0;
    let shown = PROVIDERS.map(() => "online");
    let gate = { x: 0, y: 0, half: 0 };
    let ports: Point[] = [];

    const bump = (key: keyof typeof START) => setTally((t) => ({ ...t, [key]: t[key] + 1 }));

    const sync = () => {
      const now = clock.current;
      const next = breakers.current.map((b) => {
        const s = stateOf(b, now);
        if (s === "open") {
          const left = Math.ceil(COOLDOWN_S - (now - (b.openedAt ?? 0)) * SPEED);
          return `skipped for ${left} s`;
        }
        if (s === "half_open") return "trying one call";
        if (!b.up) return `failed ${b.failures} of ${FAILURE_THRESHOLD}`;
        return "online";
      });
      if (next.some((v, i) => v !== shown[i])) {
        shown = next;
        setStatus(next);
      }
    };

    const layout = () => {
      const box = canvas.getBoundingClientRect();
      const g = gateRef.current?.getBoundingClientRect();
      if (!g) return;
      gate = { x: g.left - box.left + g.width / 2, y: g.top - box.top + g.height / 2, half: g.height / 2 };
      ports = portRefs.current.map((el) => {
        const r = el!.getBoundingClientRect();
        return { x: r.left - box.left, y: r.top - box.top + r.height / 2 };
      });
    };

    const trunk = (u: number): Point => ({ x: -20 + (gate.x + 20) * u, y: gate.y });
    const limb = (i: number, u: number): Point => {
      const spread = (i - 2) * gate.half * 0.32;
      return {
        x: gate.x + (ports[i].x - gate.x) * u,
        y: gate.y + spread + (ports[i].y - gate.y - spread) * ease(Math.min(1, u * 1.12)),
      };
    };

    const rope = (s: Stage, path: (u: number) => Point, strands: number, swing: number, turns: number, color: string) => {
      const { ctx } = s;
      const steps = Math.ceil(turns * 14);
      const spine = Array.from({ length: steps + 1 }, (_, n) => path(n / steps));
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let k = 0; k < strands; k++) {
        const phase = (k / strands) * Math.PI * 2 - s.time * 0.9;
        for (let n = 0; n <= steps; n++) {
          const y = spine[n].y + swing * Math.sin((n / steps) * turns * Math.PI * 2 + phase);
          if (n) ctx.lineTo(spine[n].x, y);
          else ctx.moveTo(spine[n].x, y);
        }
      }
      ctx.stroke();
    };

    const send = (r: Request) => {
      const now = clock.current;
      while (r.hop < r.chain.length && stateOf(breakers.current[r.chain[r.hop]], now) === "open") r.hop++;
      if (r.hop >= r.chain.length) {
        Object.assign(r, { leg: "home", at: 0, ok: false });
        return;
      }
      Object.assign(r, { leg: "out", at: 0, provider: r.chain[r.hop] });
    };

    const arrive = (r: Request) => {
      if (r.leg === "in") {
        if (r.cached) Object.assign(r, { leg: "home", at: 0, ok: true });
        else send(r);
      } else if (r.leg === "out") {
        r.ok = attempt(breakers.current[r.provider], clock.current);
        Object.assign(r, { leg: "back", at: 0 });
      } else if (r.leg === "back") {
        if (r.ok) Object.assign(r, { leg: "home", at: 0 });
        else {
          r.hop++;
          send(r);
        }
      } else {
        if (!r.ok) bump("errors");
        else {
          bump("answered");
          if (r.cached) bump("cached");
          else if (r.hop > 0) bump("failedOver");
        }
        return false;
      }
      return true;
    };

    const step = (dt: number) => {
      clock.current += dt;
      wait -= dt;
      if (wait <= 0) {
        wait = EVERY_S;
        const aim = aimed.current.shift();
        requests.push({
          leg: "in",
          at: 0,
          chain: route(Math.random(), aim),
          hop: 0,
          provider: 0,
          ok: true,
          cached: aim === undefined && Math.random() < CACHE_SHARE,
        });
      }
      for (let i = requests.length - 1; i >= 0; i--) {
        const r = requests[i];
        r.at += dt / PACE[r.leg];
        if (r.at >= 1 && !arrive(r)) requests.splice(i, 1);
      }
      sync();
    };

    const draw = (s: Stage, dt: number) => {
      if (!ports.length) return;
      if (dt) step(dt);
      const { ctx } = s;
      const line = s.ink("--line");
      const dark = s.ink("--line-2");

      rope(s, trunk, 11, gate.half * 0.62, Math.max(1.5, gate.x / 230), line);
      breakers.current.forEach((b, i) => {
        const open = stateOf(b, clock.current) !== "closed";
        const target = open ? 0 : b.up ? 1 : 0.45;
        life[i] += (target - life[i]) * (dt ? 1 - Math.exp(-dt * 5) : 1);
        ctx.globalAlpha = 0.35 + 0.65 * life[i];
        rope(s, (u) => limb(i, u), open ? 1 : STRANDS, 9 * life[i], Math.max(1.5, (ports[i].x - gate.x) / 190), line);
        ctx.globalAlpha = 1;
      });

      ctx.lineCap = "round";
      for (const r of requests) {
        const inbound = r.leg === "back" || r.leg === "home";
        const u = inbound ? 1 - r.at : r.at;
        const path = r.leg === "in" || r.leg === "home" ? trunk : (t: number) => limb(r.provider, t);
        const lost = inbound && !r.ok;
        const a = path(Math.max(0, u - 0.035));
        const b = path(Math.min(1, u + 0.035));
        ctx.strokeStyle = dark;
        ctx.lineWidth = lost ? 2 : 7;
        ctx.beginPath();
        if (lost) {
          const m = path(u);
          ctx.moveTo(m.x - 6, m.y - 6);
          ctx.lineTo(m.x + 6, m.y + 6);
          ctx.moveTo(m.x + 6, m.y - 6);
          ctx.lineTo(m.x - 6, m.y + 6);
        } else {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
        ctx.stroke();
      }
      ctx.lineCap = "butt";
    };

    const stage = createStage(canvas, { layout, draw, moving: () => true });
    return stage.destroy;
  }, []);

  const flip = (i: number) => {
    const b = breakers.current[i];
    b.up = !b.up;
    aimed.current = aimed.current.filter((n) => n !== i);
    aimed.current.push(...Array(b.up ? 2 : FAILURE_THRESHOLD).fill(i));
    setDown((d) => d.map((v, n) => (n === i ? !b.up : v)));
  };

  return (
    <figure className={css.figure}>
      <div className={css.board}>
        <canvas ref={canvasRef} className={css.canvas} aria-hidden />
        <p className={css.caller}>Your app</p>
        <p ref={gateRef} className={css.gate}>
          <span>Conduit</span>
        </p>
        <ul className={css.ports} aria-label="Providers. Press one to take it down.">
          {PROVIDERS.map((name, i) => (
            <li key={name}>
              <button
                ref={(el) => {
                  portRefs.current[i] = el;
                }}
                type="button"
                aria-pressed={down[i]}
                onClick={() => flip(i)}
                className={css.port}
              >
                <strong>{name}</strong>
                <span className={css.state}>{status[i]}</span>
                <span className={css.act}>{down[i] ? "Bring it back" : "Take it down"}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className={css.caption}>
        <p className={css.tally}>
          <span><b>{tally.answered}</b> answered</span>
          <span><b>{tally.cached}</b> from the cache</span>
          <span><b>{tally.failedOver}</b> rerouted</span>
          <span><b>{tally.errors}</b> {tally.errors === 1 ? "error" : "errors"}</span>
        </p>
        <p className="small soft">
          The traffic is simulated, but the rules are Conduit&rsquo;s own. After five failures a provider is skipped
          for thirty seconds, then gets one call to see if it&rsquo;s back. Here the wait runs five times faster.
        </p>
      </figcaption>
    </figure>
  );
}
