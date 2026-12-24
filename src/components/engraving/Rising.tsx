import css from "./rising.module.css";

export function Rising({ children, className = "" }: { children: string; className?: string }) {
  const digits = [...children];
  const step = digits.length > 1 ? 0.42 / (digits.length - 1) : 0;
  return (
    <span className={`${css.figure} ${className}`}>
      <span className="sr-only">{children}</span>
      <span aria-hidden>
        {digits.map((d, i) => (
          <span key={i} style={{ fontSize: `${(0.58 + step * i).toFixed(3)}em` }}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}
