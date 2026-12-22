import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `Page not found, ${site.name}`,
};

const linkClass =
  "press tap font-display text-[clamp(1rem,2vw,1.3rem)] font-semibold tracking-[-0.01em] underline decoration-[color:var(--fg)] decoration-2 underline-offset-8 transition-colors hover:decoration-[color:var(--accent)]";

export default function NotFound() {
  return (
    <main id="main" className="shell flex min-h-[100svh] flex-col justify-between py-7">
      <Link href="/" className="mono-label press tap self-start text-[color:var(--fg)]">
        {site.name}
      </Link>
      <div className="pb-[8vh]">
        <h1 className="display-xl max-w-[12ch]">Nothing compiled here.</h1>
        <p className="mt-8 max-w-[42ch] text-[color:var(--muted)]">
          This address doesn&rsquo;t match any page on the site. The link may be old
          or have a typo in it.
        </p>
        <div className="mt-10 flex flex-wrap gap-8">
          <Link href="/" className={linkClass}>
            Go to the home page
          </Link>
          <Link href="/#work" className={linkClass}>
            See the work
          </Link>
        </div>
      </div>
    </main>
  );
}
