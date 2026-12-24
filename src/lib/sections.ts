import type Lenis from "lenis";
import { SECTIONS, type Section } from "@/data/sections";

let glider: Lenis | null = null;
let next: Section | null = null;

export const setGlider = (lenis: Lenis | null) => {
  glider = lenis;
};

export const sectionAt = (path: string) => SECTIONS.find((s) => path === `/${s}`) ?? null;

export function goTo(section: Section, glide = true) {
  const el = document.getElementById(section);
  if (!el) return false;
  if (glide && glider) glider.scrollTo(el);
  else el.scrollIntoView({ behavior: "instant" });
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
  return true;
}

export function goToTop() {
  if (!document.getElementById(SECTIONS[0])) return false;
  if (glider) glider.scrollTo(0);
  else scrollTo({ top: 0, behavior: "instant" });
  return true;
}

export const landOn = (section: Section) => {
  next = section;
};
export const takeLanding = () => {
  const section = next;
  next = null;
  return section;
};
