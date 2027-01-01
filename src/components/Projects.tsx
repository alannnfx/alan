/** Projects: every entry in src/projects.ts becomes its own section with its own id, so alann.site/#games opens on it. */
import { useEffect, useRef, useState } from "react";
import DitherBand from "./DitherBand";
import { Chevron } from "./Icon";
import { PROJECTS, type Card as CardData } from "../projects";
import { projects as copy } from "../content";
import { lineReveal, rise } from "../motion";

function Card({ c }: { c: CardData }) {
  const [broken, setBroken] = useState(false); // a picture that fails to load falls back to the dot pattern
  return (
    <article className={`project panel${c.slim ? " project--slim" : ""}`}>
      <div className="project__copy">
        <span className="meta">{c.label}</span>
        <h3>{c.title}</h3>
        <p>{c.text}</p>
        {c.built && <p className="project__built">{c.built}</p>}
        <div className="btns">
          {c.buttons.map((b, i) => b.url
            ? <a key={b.text} className={`pill${i === 0 ? " pill--solid" : ""}`} href={b.url} {...(/^https?:/.test(b.url) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{b.text} {i === 0 && <Chevron />}</a>
            : <span key={b.text} className="pill pill--soon">{copy.soon}</span>)}
        </div>
      </div>
      {!c.slim && (c.image && !broken
        ? <div className="project__art"><img src={c.image} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setBroken(true)} /></div>
        : <DitherBand className="project__art" seed={c.seed ?? 1} fade={0.5} />)}
    </article>
  );
}

export default function Projects() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = root.current!;
    const off = [lineReveal(r.querySelector<HTMLElement>("h2")!)];
    // the copy moves, not the card: a shared link must land on a section that is already in place
    r.querySelectorAll(".project").forEach((p) => off.push(rise(p.querySelectorAll(".project__copy > *"), { trigger: p })));
    return () => off.forEach((f) => f());
  }, []);
  return (
    <div ref={root} className="projects sec" id="projects">
      <div className="shead grid"><span className="meta">{copy.label}</span><h2>{copy.title}</h2></div>
      <div className="projects__list grid">
        {PROJECTS.map((p) => <section key={p.id} id={p.id} className="project-set" aria-label={p.cards[0].title}>{p.cards.map((c) => <Card key={c.title} c={c} />)}</section>)}
      </div>
    </div>
  );
}
