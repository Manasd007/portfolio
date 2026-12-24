type Ring = { inner: number; outer: number; petals: number };

/** One pass of the lathe: a wave wrapped around a circle, repeated at stepped phases. */
export function cutRing(
  ctx: CanvasRenderingContext2D,
  radius: number,
  ring: Ring,
  { curves, from = 0, every = 1, turn = 0, depth = 1 }: { curves: number; from?: number; every?: number; turn?: number; depth?: number }
) {
  const mid = (ring.inner + ring.outer) / 2;
  const amp = ((ring.outer - ring.inner) / 2) * depth;
  const steps = Math.max(240, Math.round(ring.petals * 22));
  for (let k = from; k < curves; k += every) {
    const phase = (k / curves) * Math.PI * 2;
    ctx.beginPath();
    for (let a = 0; a <= steps; a++) {
      const t = (a / steps) * Math.PI * 2;
      const r = radius * (mid + amp * Math.sin(t * ring.petals + phase + turn));
      if (a) ctx.lineTo(r * Math.cos(t), r * Math.sin(t));
      else ctx.moveTo(r * Math.cos(t), r * Math.sin(t));
    }
    ctx.stroke();
  }
}
