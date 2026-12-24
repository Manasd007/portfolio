import { Microprint } from "@/components/engraving/Microprint";
import { Portrait } from "@/components/engraving/Portrait";
import { SkillIndex } from "@/components/SkillIndex";
import { site } from "@/data/site";
import css from "./about.module.css";

export function About() {
  return (
    <section id="about" data-tone="paper" className={css.section} aria-labelledby="about-title">
      <Portrait label={`Portrait of ${site.name}, drawn in fine lines`}>
        <h2 id="about-title" className="head-1">
          Hi, I&rsquo;m Manas.
        </h2>
        <p>
          I graduated in computer science (AI and ML) from Manipal University Jaipur in June 2026, with the
          department&rsquo;s Student Excellence and Dean&rsquo;s List awards.
        </p>
        <p>
          I work on the whole product: the models, the services behind them and the interface. My favourite part is the
          backend work nobody sees, like caching, retrieval and what happens when something goes down. Given two
          designs, I&rsquo;ll usually pick the one that&rsquo;s easier to reason about.
        </p>
      </Portrait>

      <div className="shell">
        <Microprint from={1700} />
        <SkillIndex />
      </div>
    </section>
  );
}
