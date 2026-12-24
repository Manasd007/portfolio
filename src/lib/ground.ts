/**
 * Reports the section showing at a given height of the window, so fixed parts of the
 * page can take the inks of whatever sheet is beneath them.
 */
export function watchGround(at: () => number, onChange: (section: HTMLElement) => void) {
  let raf = 0;
  const match = () => {
    raf = 0;
    const line = at();
    for (const el of document.querySelectorAll<HTMLElement>("main [data-tone]")) {
      const box = el.getBoundingClientRect();
      if (box.top <= line && box.bottom > line) return onChange(el);
    }
  };
  const request = () => {
    if (!raf) raf = requestAnimationFrame(match);
  };
  match();
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  return () => {
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
    cancelAnimationFrame(raf);
  };
}
