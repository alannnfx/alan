/** Worked with: an endless rail of compact brand cards (data in src/brands.ts). Moves on one card every 3.2 s, drags, swipes, snaps. */
import { useEffect, useRef, type CSSProperties } from "react";
import Arrows from "./Arrows";
import { BRANDS, type Brand } from "../brands";
import { workedWith as copy } from "../content";
import { lineReveal } from "../motion";
import { rail, type Rail } from "../scroller";

const SETS = 5; // copies of the list: enough to fill a very wide screen while the loop rests on the second one
const isPlaceholder = (s: string) => /^\s*\[.*\]\s*$/.test(s);

function Card({ b, clone }: { b: Brand; clone: boolean }) {
  // [bracketed] lines are notes for alan: shown by `npm run dev`, left out of the live build
  const line = b.line && (!isPlaceholder(b.line) || import.meta.env.DEV) ? b.line : "";
  const body = (
    <>
      <span className="brand__logo" aria-hidden="true">
        {b.mark && <i className="brand__mark" style={{ "--src": `url(${b.mark})` } as CSSProperties} />}
        {b.wordmark ? <i className="brand__type" style={{ "--src": `url(${b.wordmark.src})`, aspectRatio: b.wordmark.ratio } as CSSProperties} /> : <span className="brand__word">{b.name}</span>}
      </span>
      <span className="sr-only">{b.name}</span>
      {line && <span className="brand__line">{line}</span>}
      {b.url && <i className="brand__go" aria-hidden="true">↗</i>}
    </>
  );
  return (
    <li aria-hidden={clone || undefined}>
      {b.url ? <a className="brandcard" href={b.url} target="_blank" rel="noopener noreferrer" tabIndex={clone ? -1 : undefined}>{body}</a> : <div className="brandcard">{body}</div>}
    </li>
  );
}

export default function WorkedWith() {
  const h2 = useRef<HTMLHeadingElement>(null), list = useRef<HTMLUListElement>(null), r = useRef<Rail | null>(null);
  useEffect(() => { const a = lineReveal(h2.current!); r.current = rail(list.current!, { loop: true, sets: SETS, auto: 3200 }); return () => { a(); r.current?.destroy(); }; }, []);
  return (
    <section className="worked sec" id="worked-with" aria-labelledby="worked-title">
      <div className="shead grid"><span className="meta">{copy.label}</span><h2 id="worked-title" ref={h2}>{copy.title}</h2><Arrows what="brand" onStep={(d) => r.current?.step(d)} /></div>
      <ul ref={list} className="rail rail--brands" data-lenis-prevent-horizontal="" tabIndex={0} aria-label={copy.title}>
        {Array.from({ length: SETS }, (_, k) => k).flatMap((k) => BRANDS.map((b) => <Card key={k + b.name} b={b} clone={k !== 1} />))}
      </ul>
    </section>
  );
}
