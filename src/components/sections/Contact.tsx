import { CopyEmail } from "@/components/CopyEmail";
import { Engraved } from "@/components/engraving/Engraved";
import { Microprint } from "@/components/engraving/Microprint";
import { site } from "@/data/site";
import css from "./contact.module.css";

const LINKS = [
  { label: "Voice bot", href: site.voiceBot, about: "Interview me by voice, in English or Hindi. It answers the way I would." },
  { label: "Résumé", href: site.resume, about: "PDF" },
  { label: "LinkedIn", href: site.linkedin, about: "manasdubey0007" },
  { label: "GitHub", href: site.github, about: "Manasd007" },
];

export function Contact() {
  return (
    <Engraved id="contact" tone="ink" className={css.section} label="Contact">
      <div className="shell">
        <h2 className={`${css.title} wide-title`}>
          <span data-clear>Let&rsquo;s talk.</span>
        </h2>
        <p data-clear className={`${css.ask} head-2`}>
          Hiring, or curious about something here? Send me an email.
        </p>
        <p data-clear className={css.mail}>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <CopyEmail email={site.email} />
        </p>

        <ul data-clear className={css.links}>
          {LINKS.map((l) => (
            <li key={l.label}>
              <a href={l.href} target="_blank" rel="noreferrer">
                <span className="head-2">{l.label}</span>
                <span className="soft">{l.about}</span>
              </a>
            </li>
          ))}
        </ul>

        <footer data-clear className={css.foot}>
          <Microprint from={3000} />
          <p className="small">
            © 2026 {site.name}. Designed and built by me.
          </p>
          <p className="small soft">Zoom in on the thin lines between sections. They&rsquo;re Conduit&rsquo;s source code.</p>
        </footer>
      </div>
    </Engraved>
  );
}
