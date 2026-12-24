"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { watchGround } from "@/lib/ground";
import css from "./shell.module.css";

/** Scroll position, drawn as the woven security thread that runs down a banknote. */
export function Thread() {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      el.style.setProperty("--read", String(max > 0 ? Math.min(doc.scrollTop / max, 1) : 0));
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(
    () =>
      watchGround(
        () => window.innerHeight / 2,
        (section) => {
          if (ref.current) ref.current.dataset.tone = section.dataset.tone;
        }
      ),
    [pathname]
  );

  return (
    <div ref={ref} data-tone="paper" className={`${css.thread} no-print`} aria-hidden>
      <span />
    </div>
  );
}
