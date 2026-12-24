import { heroSource } from "@/data/heroSource";
import css from "./microprint.module.css";

const TEXT = heroSource
  .map(([line]) => line.trim())
  .filter(Boolean)
  .join(" ");

export function Microprint({ from = 0, className = "" }: { from?: number; className?: string }) {
  return (
    <div className={`${css.rule} ${className}`} aria-hidden>
      <span>{`${TEXT} ${TEXT}`.slice(from % TEXT.length).slice(0, 1200)}</span>
    </div>
  );
}
