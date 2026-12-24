import type { Metadata } from "next";
import Link from "next/link";
import { Engraved } from "@/components/engraving/Engraved";
import { SectionLink } from "@/components/SectionLink";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: `Page not found, ${site.name}`,
};

export default function NotFound() {
  return (
    <main id="main">
      <Engraved
        tone="paper"
        lines={["404"]}
        ems={2.18}
        className="flex min-h-svh flex-col justify-between gap-12 pt-[calc(var(--bar)+4svh)] pb-[8svh] [--name-cap:62svh]"
        label="Page not found"
      >
        <div className="shell">
          <div data-clear className="max-w-xl">
            <h1 className="head-1">There&rsquo;s no page here.</h1>
            <p className="mt-4">
              The link might be old, or the address might have a typo in it.
            </p>
            <p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href="/" className="press">
                Go to the home page
              </Link>
              <SectionLink to="work" className="link reach">
                See my work
              </SectionLink>
            </p>
          </div>
        </div>
      </Engraved>
    </main>
  );
}
