"use client";

import { useState } from "react";
import { projects } from "@/data/projects";
import { skills, type Proof } from "@/data/site";
import css from "./skills.module.css";

const PLACES: { id: Proof; name: string }[] = [
  ...projects.map((p) => ({ id: p.slug as Proof, name: p.name })),
  { id: "neofab", name: "NeoFab.AI" },
];

const nameOf = (id: Proof) => PLACES.find((p) => p.id === id)!.name;
const count = (id: Proof) => skills.flatMap((g) => g.items).filter((s) => s.proof.includes(id)).length;

/** Skills, with the work each one was used in. */
export function SkillIndex() {
  const [place, setPlace] = useState<Proof | null>(null);

  return (
    <div className={css.index}>
      <div className={css.head}>
        <h3 className="head-2">What I work with</h3>
        <div role="group" aria-label="Show the skills used in" className={css.places}>
          {PLACES.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={place === p.id}
              onClick={() => setPlace(place === p.id ? null : p.id)}
            >
              {p.name}
            </button>
          ))}
        </div>
        <p className="small soft" role="status">
          {place ? `I used ${count(place)} of these ${place === "neofab" ? "at" : "on"} ${nameOf(place)}.` : "Pick one to see what I used there."}
        </p>
      </div>
      <dl className={css.groups}>
        {skills.map((g) => (
          <div key={g.group}>
            <dt>{g.group}</dt>
            {g.items.map((s) => (
              <dd key={s.name} data-out={place ? !s.proof.includes(place) : undefined}>
                {s.name}
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </div>
  );
}
