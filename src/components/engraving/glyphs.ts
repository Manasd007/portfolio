export type Glyph = { char: string; x: number; y: number };

/** Sets ctx.font to match an element and returns where each of its letters sits on the page. */
export function readGlyphs(ctx: CanvasRenderingContext2D, line: HTMLElement, origin: DOMRect, scale = 1): Glyph[] {
  const node = line.firstChild;
  if (!node?.textContent) return [];
  const style = getComputedStyle(line);
  ctx.font = `expanded ${style.fontWeight} ${parseFloat(style.fontSize) * scale}px ${style.fontFamily}`;
  ctx.textBaseline = "alphabetic";
  const ascent = ctx.measureText("M").fontBoundingBoxAscent;
  const upper = style.textTransform === "uppercase";
  const range = document.createRange();
  return [...node.textContent].map((char, i) => {
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    const r = range.getBoundingClientRect();
    return {
      char: upper ? char.toUpperCase() : char,
      x: (r.left - origin.left) * scale,
      y: (r.top - origin.top) * scale + ascent,
    };
  });
}
