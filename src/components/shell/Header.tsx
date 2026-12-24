"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { SectionLink } from "@/components/SectionLink";
import type { Section } from "@/data/sections";
import { site } from "@/data/site";
import { watchGround } from "@/lib/ground";
import { goToTop } from "@/lib/sections";
import { Lamp } from "./Lamp";
import css from "./shell.module.css";

const PAGES: { label: string; to: Section; always?: boolean }[] = [
  { label: "Work", to: "work", always: true },
  { label: "Experience", to: "experience" },
  { label: "About", to: "about" },
  { label: "Contact", to: "contact", always: true },
];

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
      <Link
        href="/"
        className={css.home}
        data-clear-bar-item
        onNavigate={(e) => {
          if (!goToTop()) return;
          e.preventDefault();
          if (location.pathname !== "/") history.pushState(null, "", "/");
        }}
      >
        {site.name}
      </Link>
      <div className={css.right} data-clear-bar-item>
        <nav aria-label="Main" className={css.nav}>
          {PAGES.map((p) => (
            <SectionLink key={p.to} to={p.to} data-always={p.always || undefined}>
              {p.label}
            </SectionLink>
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
