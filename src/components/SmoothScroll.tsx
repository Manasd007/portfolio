"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { prefersReducedMotion } from "@/lib/motion";
import { goTo, sectionAt, setGlider, takeLanding } from "@/lib/sections";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const page = useRef<HTMLElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.12, touchMultiplier: 1.5, autoRaf: true });
    lenisRef.current = lenis;
    setGlider(lenis);
    return () => {
      lenis.destroy();
      lenisRef.current = null;
      setGlider(null);
    };
  }, []);

  useEffect(() => {
    const main = document.getElementById("main");
    if (main === page.current) return;
    page.current = main;
    lenisRef.current?.stop();
    lenisRef.current?.start();
    const section = takeLanding();
    if (section) goTo(section, false);
  }, [pathname]);

  useEffect(() => {
    const old = sectionAt(`/${location.hash.slice(1)}`);
    if (old) history.replaceState(null, "", `/${old}`);
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const section = old ?? (visit?.type === "navigate" ? sectionAt(location.pathname) : null);
    if (!section) return;
    goTo(section, false);
    const landed = scrollY;
    document.fonts.ready.then(() => {
      if (Math.abs(scrollY - landed) < 2) goTo(section, false);
    });
  }, []);

  useEffect(() => {
    const skip = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.('a[href="#main"]')) return;
      const main = document.getElementById("main");
      if (!main) return;
      e.preventDefault();
      main.tabIndex = -1;
      main.focus();
    };
    document.addEventListener("click", skip);
    return () => document.removeEventListener("click", skip);
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const settle = () => {
      const section = sectionAt(location.pathname);
      const target = section && document.getElementById(section);
      if (!target) return;
      const { top, bottom } = target.getBoundingClientRect();
      if (top > innerHeight * 0.6 || bottom < innerHeight * 0.4) history.replaceState(null, "", "/");
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 180);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("pointerdown", settle, { capture: true, passive: true });
    addEventListener("keydown", settle, { capture: true, passive: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("scroll", onScroll);
      removeEventListener("pointerdown", settle, { capture: true });
      removeEventListener("keydown", settle, { capture: true });
    };
  }, []);

  return <>{children}</>;
}
