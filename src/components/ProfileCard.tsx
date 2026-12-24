"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { site } from "@/data/site";
import "./ProfileCard.css";

const AVATAR = "/me.png";
const REST = {
  "--pointer-x": "50%",
  "--pointer-y": "50%",
  "--rotate-x": "0deg",
  "--rotate-y": "0deg",
  "--bg-x": "50%",
  "--bg-y": "50%",
  "--card-opacity": "0",
};

export function ProfileCard() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  const setVars = useCallback((vars: Record<string, string>) => {
    const el = wrapRef.current;
    if (!el) return;
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  }, []);

  const onMove = useCallback(
    (e: React.PointerEvent) => {
      const card = cardRef.current;
      if (!card) return;
      const { clientX, clientY } = e;
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const px = (clientX - r.left) / r.width;
        const py = (clientY - r.top) / r.height;
        setVars({
          "--pointer-x": `${px * 100}%`,
          "--pointer-y": `${py * 100}%`,
          "--rotate-x": `${(px - 0.5) * 18}deg`,
          "--rotate-y": `${(0.5 - py) * 18}deg`,
          "--bg-x": `${30 + px * 40}%`,
          "--bg-y": `${30 + py * 40}%`,
          "--card-opacity": "1",
        });
      });
    },
    [setVars]
  );

  const onEnter = () => wrapRef.current?.classList.add("active");
  const onLeave = () => {
    cancelAnimationFrame(raf.current);
    wrapRef.current?.classList.remove("active");
    setVars(REST);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <div className="pc-wrap" ref={wrapRef}>
      <div
        className="pc-card"
        ref={cardRef}
        onPointerMove={onMove}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
      >
        <Image
          className="pc-avatar"
          src={AVATAR}
          alt=""
          width={896}
          height={1194}
          sizes="(max-width: 640px) 320px, 360px"
          draggable={false}
        />

        <div className="pc-grade" aria-hidden />
        <div className="pc-shine" aria-hidden />
        <div className="pc-glare" aria-hidden />

        <div className="pc-head">
          <div className="pc-name">{site.name}</div>
          <div className="pc-title">{site.role}</div>
        </div>

        <div className="pc-user">
          <div className="pc-user-left">
            <Image
              className="pc-mini"
              src={AVATAR}
              alt=""
              width={34}
              height={34}
              draggable={false}
            />
            <div style={{ minWidth: 0 }}>
              <div className="pc-handle">{site.handle}</div>
              <div className="pc-status">Open to work</div>
            </div>
          </div>
          <a className="pc-contact press" href={`mailto:${site.email}`}>
            Email
          </a>
        </div>
      </div>
    </div>
  );
}
