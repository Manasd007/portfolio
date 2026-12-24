"use client";

import { useEffect, useRef, useState } from "react";
import css from "./copy.module.css";

type State = "idle" | "copied" | "failed";
const LABEL: Record<State, string> = {
  idle: "Copy address",
  copied: "Copied",
  failed: "Select and copy it",
};

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2200);
  };

  return (
    <button type="button" onClick={copy} className={css.copy} data-state={state}>
      <span aria-live="polite">{LABEL[state]}</span>
    </button>
  );
}
