/** Conduit's failover rules, small enough to run in the page. Mirrors conduit/resilience.py. */

export const FAILURE_THRESHOLD = 5;
export const COOLDOWN_S = 30;
/** Nobody wants to watch a real thirty-second cooldown. */
export const SPEED = 5;

export const PROVIDERS = ["OpenAI", "Anthropic", "Gemini", "Groq", "Ollama"] as const;

export type Breaker = {
  up: boolean;
  failures: number;
  openedAt: number | null;
};

export type State = "closed" | "open" | "half_open";

export const newBreakers = (): Breaker[] =>
  PROVIDERS.map(() => ({ up: true, failures: 0, openedAt: null }));

export function stateOf(b: Breaker, now: number): State {
  if (b.openedAt === null) return "closed";
  return now - b.openedAt >= COOLDOWN_S / SPEED ? "half_open" : "open";
}

/** One attempt. Returns whether the provider answered. */
export function attempt(b: Breaker, now: number): boolean {
  if (b.up) {
    b.failures = 0;
    b.openedAt = null;
    return true;
  }
  if (stateOf(b, now) === "half_open") {
    b.openedAt = now;
    return false;
  }
  b.failures += 1;
  if (b.failures >= FAILURE_THRESHOLD) b.openedAt = now;
  return false;
}

/** Most prompts are simple, so most go to the cheap end. */
const PREFERENCE = [0.16, 0.12, 0.2, 0.36, 0.16];

export function route(random: number, aim?: number): number[] {
  let sum = 0;
  const drawn = PREFERENCE.findIndex((share) => random < (sum += share));
  const first = aim ?? Math.max(0, drawn);
  const rest = [3, 2, 0, 4, 1].filter((i) => i !== first);
  return [first, ...rest];
}
