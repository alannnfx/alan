/** Try it first: serif title, two lines, a 2 x 2 checklist, and a soft panel holding a window with a stack of real
 *  launches (one card lifted, as if being dragged). Title by line; lines, checks and rows each rise as one wave. */
import { useEffect, useRef } from "react";
import Icon from "./Icon";
import { flow, works } from "../content";
import { lineReveal, rise } from "../motion";

const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const dateOf = (iso: string) => { const d = new Date(iso + "T00:00:00"); return `${MON[d.getMonth()]} ${d.getDate()}`; };
const Grip = () => (
  <svg className="row__grip" viewBox="0 0 14 14" aria-hidden="true">{[3, 7, 11].flatMap((y) => [5, 9].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.1" />))}</svg>
);

export default function Flow() {
  const root = useRef<HTMLElement>(null), h2 = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const r = root.current!;
    const off = [lineReveal(h2.current!), rise(r.querySelectorAll(".flow__copy p"), { trigger: r.querySelector(".flow__copy p")! }),
      rise(r.querySelectorAll(".checks li"), { trigger: r.querySelector(".checks")! }),
      rise(r.querySelectorAll(".win__body > *"), { trigger: r.querySelector(".win")!, y: 12 })];
    return () => off.forEach((f) => f());
  }, []);
  const p = flow.panel;
  return (
    <section ref={root} className="flow sec grid" aria-labelledby="flow-title">
      <div className="flow__copy">
        <span className="meta">{flow.label}</span>
        <h2 id="flow-title" ref={h2} style={{ marginTop: 14 }}>{flow.title[0]}<br />{flow.title[1]}</h2>
        {flow.body.map((b) => <p key={b}>{b}</p>)}
        <ul className="checks">{flow.checks.map((c) => <li key={c.text}><Icon name={c.icon} />{c.text}</li>)}</ul>
      </div>
      <div className="panel flow__panel" aria-hidden="true">
        <div className="win">
          <div className="win__bar"><span className="win__dots"><i /><i /><i /></span><span>{p.title}</span><span /></div>
          <div className="win__body">
            <p className="win__label">{p.label}</p>
            {p.rows.map((slug, i) => {
              const w = works.find((x) => x.slug === slug);
              if (!w) return <div key={i} className="row row--skel"><Grip /><span className="row__ico" /><span><span className="bar" /><span className="bar" /></span><span className="row__v">···</span></div>;
              return (
                <div key={i} className={`row${i === p.lift ? " row--lift" : ""}`}>
                  <Grip /><span className="row__ico"><img src={w.logo} alt="" loading="lazy" /></span>
                  <span><b>{w.name}</b><small>{w.category.toLowerCase()} · {dateOf(w.date)}</small></span>
                  <span className="row__v">{w.metrics?.views.toLocaleString("en-US")} views</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
