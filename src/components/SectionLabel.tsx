import type { CSSProperties, ReactNode } from "react";

export function SectionLabel({
  as: Tag = "p",
  children,
  className = "",
  style,
}: {
  as?: "p" | "h2";
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <Tag className={`section-label ${className}`.trim()} style={style}>
      {children}
    </Tag>
  );
}
