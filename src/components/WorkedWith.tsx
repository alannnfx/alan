/** Worked with: an endless rail of big brand cards (data in src/brands.ts). Moves on one card every 3.6 s, drags, swipes, snaps. */
import { useEffect, useRef, type CSSProperties } from "react";
import Arrows from "./Arrows";
import { BRANDS, type Brand } from "../brands";
import { workedWith as copy } from "../content";
import { lineReveal } from "../motion";
import { rail, type Rail } from "../scroller";

const isPlaceholder = (s: string) => /^\s*\[.*\]\s*$/.test(s);

function Card({ b, clone }: { b: Brand; clone: boolean }) {
  // [bracketed] lines are notes for alan: shown by `npm run dev`, left out of the live build
  const line = b.line && (!isPlaceholder(b.line) || import.meta.env.DEV) ? b.line : "";
  const body = (
    <>
      <span className="brand__stage" aria-hidden="true">
        {b.logo ? <span className="brand__logo" style={{ "--src": `url(${b.logo.src})`, aspectRatio: b.logo.ratio } as CSSProperties} /> : <span className="brand__word">{b.name}</span>}
      </span>
      <span className="brand__foot"><b>{b.name}</b>{line && <span>{line}</span>}{b.url && <i aria-hidden="true">↗</i>}</span>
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
  useEffect(() => { const a = lineReveal(h2.current!); r.current = rail(list.current!, { loop: true, auto: 3600 }); return () => { a(); r.current?.destroy(); }; }, []);
  return (
    <section className="worked sec" id="worked-with" aria-labelledby="worked-title">
      <div className="shead grid"><span className="meta">{copy.label}</span><h2 id="worked-title" ref={h2}>{copy.title}</h2><Arrows what="brand" onStep={(d) => r.current?.step(d)} /></div>
      <ul ref={list} className="rail rail--brands" data-lenis-prevent-horizontal="" tabIndex={0} aria-label={copy.title}>
        {[0, 1, 2].flatMap((k) => BRANDS.map((b) => <Card key={k + b.name} b={b} clone={k !== 1} />))}
      </ul>
    </section>
  );
}
