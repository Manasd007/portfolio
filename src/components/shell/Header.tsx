"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { site } from "@/data/site";
import { watchGround } from "@/lib/ground";
import { Lamp } from "./Lamp";
import css from "./shell.module.css";

const PAGES = [
  { label: "Work", href: "/#work", always: true },
  { label: "Experience", href: "/#experience" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact", always: true },
];

/** The bar is printed on whatever sheet is beneath it, so it takes that section's inks. */
export function Header() {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    return watchGround(
      () => bar.offsetHeight / 2,
      (section) => {
        bar.dataset.tone = section.dataset.tone;
        const atTop = section.hasAttribute("data-engraved") && section.offsetTop === 0 && window.scrollY < 12;
        bar.toggleAttribute("data-clear-bar", atTop);
      }
    );
  }, [pathname]);

  return (
    <header ref={ref} data-tone="paper" className={`${css.bar} no-print`}>
      <Link href="/" className={css.home} data-clear-bar-item>
        {site.name}
      </Link>
      <div className={css.right} data-clear-bar-item>
        <nav aria-label="Main" className={css.nav}>
          {PAGES.map((p) => (
            <Link key={p.href} href={p.href} data-always={p.always || undefined}>
              {p.label}
            </Link>
          ))}
          <a href={site.resume} target="_blank" rel="noreferrer">
            Résumé
          </a>
        </nav>
        <Lamp />
      </div>
    </header>
  );
}
