"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { prefersReducedMotion } from "@/lib/motion";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.12, touchMultiplier: 1.5, autoRaf: true, anchors: true });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Next.js places the page (top, #section, or where Back left it). Lenis only has to drop
  // whatever glide was still running from the previous page.
  useEffect(() => {
    lenisRef.current?.stop();
    lenisRef.current?.start();
  }, [pathname]);

  // Once the reader has moved on from #section, the address drops it. Otherwise coming Back
  // to this page would jump to that section instead of where they left off.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const settle = () => {
      const target = location.hash && document.getElementById(location.hash.slice(1));
      if (target && Math.abs(target.getBoundingClientRect().top) > innerHeight * 0.6) {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 180);
    };
    addEventListener("scroll", onScroll, { passive: true });
    // A quick press can leave the page before the scroll has settled.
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
