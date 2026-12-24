import { ProfileCard } from "@/components/ProfileCard";
import { SectionLabel } from "@/components/SectionLabel";

export function Intro() {
  return (
    <section className="shell py-[18vh]" aria-label="About the work">
      <SectionLabel as="h2" className="mb-10">Approach</SectionLabel>
      <div className="grid grid-cols-12 items-center gap-y-14 md:gap-x-10">
        <p className="col-span-12 max-w-[22ch] font-display text-[clamp(1.6rem,4.2vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.02em] md:col-span-7">
          I work across the whole stack: the model, the services around it, and
          the interface on top. The parts I care about are the ones nobody sees:
          routing, caching, retrieval, failover. That plumbing decides whether a
          system holds up under real traffic. The real work is making it fail
          safe, then fast.
        </p>
        <div className="col-span-12 flex justify-center md:col-span-5 md:justify-end">
          <ProfileCard />
        </div>
      </div>
    </section>
  );
}
