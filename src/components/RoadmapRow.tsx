/** The door to /gpu/: one ruled row, and under it a warp of 32 dots that lights up in a single wave on hover or focus. */
import { useEffect, useRef, type CSSProperties } from "react";
import { roadmap as r } from "../content";
import { lineReveal } from "../motion";

export default function RoadmapRow() {
  const h2 = useRef<HTMLHeadingElement>(null);
  useEffect(() => lineReveal(h2.current!), []);
  return (
    <section className="rmap" id="gpu">
      <a className="rmap__a grid" href={r.href}>
        <span className="meta">{r.label}</span>
        <h2 ref={h2}>{r.title}</h2>
        <p>{r.text}</p>
        <span className="rmap__dots" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</span>
      </a>
    </section>
  );
}
