/** Projects: every entry in src/projects.ts becomes its own section with its own id, so alann.site/#id opens on it. */
import { useEffect, useRef } from "react";
import DitherBand from "./DitherBand";
import { Chevron } from "./Icon";
import { PROJECTS } from "../projects";
import { projects as copy } from "../content";
import { lineReveal, rise } from "../motion";

export default function Projects() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = root.current!;
    const off = [...r.querySelectorAll<HTMLElement>("h2")].map((h) => lineReveal(h));
    // the copy moves, not the section: a shared link must land on a section that is already in place
    r.querySelectorAll(".project").forEach((p) => off.push(rise(p.querySelectorAll(".project__copy > *"), { trigger: p })));
    return () => off.forEach((f) => f());
  }, []);
  return (
    <div ref={root} className="projects sec" id="projects">
      <div className="shead grid"><span className="meta">{copy.label}</span><h2>{copy.title}</h2></div>
      <div className="projects__list grid">
        {PROJECTS.map((p) => (
          <section key={p.id} id={p.id} className="project panel" aria-labelledby={`${p.id}-title`}>
            <div className="project__copy">
              <h3 id={`${p.id}-title`}>{p.title}</h3>
              <p>{p.text}</p>
              {p.url
                ? <a className="pill pill--solid" href={p.url} {...(/^https?:/.test(p.url) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{p.button} <Chevron /></a>
                : <span className="pill pill--soon">{copy.soon}</span>}
            </div>
            <DitherBand className="project__art" seed={p.seed} fade={0.5} />
          </section>
        ))}
      </div>
    </div>
  );
}
