"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import type { Section } from "@/data/sections";
import { goTo, landOn } from "@/lib/sections";

type Props = Omit<ComponentProps<typeof Link>, "href" | "scroll" | "onNavigate"> & { to: Section };

export function SectionLink({ to, ...rest }: Props) {
  return (
    <Link
      {...rest}
      href={`/${to}`}
      scroll={false}
      onNavigate={(e) => {
        if (!document.getElementById(to)) return landOn(to);
        e.preventDefault();
        if (location.pathname !== `/${to}`) history.pushState(null, "", `/${to}`);
        goTo(to);
      }}
    />
  );
}
