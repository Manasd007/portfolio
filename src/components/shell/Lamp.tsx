"use client";

import { useSyncExternalStore } from "react";
import { isLampOn, setLamp, watchLamp } from "@/lib/lamp";
import { prefersReducedMotion } from "@/lib/motion";
import css from "./shell.module.css";

export function Lamp() {
  const on = useSyncExternalStore(watchLamp, isLampOn, () => false);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next = !on;
    if (!document.startViewTransition || prefersReducedMotion()) {
      setLamp(next);
      return;
    }
    const box = e.currentTarget.getBoundingClientRect();
    root.style.setProperty("--lamp-x", `${box.left + box.width / 2}px`);
    root.style.setProperty("--lamp-y", `${box.top + box.height / 2}px`);
    root.dataset.lampMoving = "";
    document
      .startViewTransition(() => setLamp(next))
      .finished.finally(() => delete root.dataset.lampMoving);
  };

  return (
    <button type="button" className={css.lamp} aria-pressed={on} onClick={toggle}>
      <svg viewBox="0 0 34 14" width="34" height="14" aria-hidden className={css.tube}>
        <rect x="1" y="3" width="4" height="8" />
        <rect x="29" y="3" width="4" height="8" />
        <rect x="7" y="3.75" width="20" height="6.5" className={css.glass} />
      </svg>
      Dark mode
    </button>
  );
}
