import { Engraved } from "@/components/engraving/Engraved";
import { HeroCode } from "@/components/engraving/HeroCode";
import { SectionLink } from "@/components/SectionLink";
import { site } from "@/data/site";
import css from "./hero.module.css";

export function Hero() {
  return (
    <Engraved
      tone="paper"
      lines={["Manas", "Dubey"]}
      ems={4.07}
      className={css.hero}
      label="Introduction"
      over={<HeroCode />}
    >
      <div className={`${css.foot} shell`}>
        <h1 data-clear className="head-1">
          I build AI products end&nbsp;to&nbsp;end.
        </h1>
        <div data-clear className={css.words}>
          <p>
            I&rsquo;m a software and AI engineer, currently interning at NeoFab.AI and open to work. So far I&rsquo;ve
            built an LLM gateway, a legal research assistant, a financial research tool and a travel planner. You can
            try a piece of each one below.
          </p>
          <p className={css.actions}>
            <SectionLink to="work" className="press">
              See my work
            </SectionLink>
            <a href={site.resume} target="_blank" rel="noreferrer" className="link reach">
              Résumé
            </a>
            <a href={`mailto:${site.email}`} className="link reach">
              Email me
            </a>
          </p>
        </div>
      </div>
    </Engraved>
  );
}
