/** What i cover: 4 x 2 grid, thin line icon + bold small title + two grey lines. Title rises by line, items as one wave. */
import { useEffect, useRef } from "react";
import Icon from "./Icon";
import { cover } from "../content";
import { lineReveal, rise } from "../motion";

export default function Cover() {
  const h2 = useRef<HTMLHeadingElement>(null), list = useRef<HTMLUListElement>(null);
  useEffect(() => { const a = lineReveal(h2.current!), b = rise(list.current!.children, { trigger: list.current! }); return () => { a(); b(); }; }, []);
  return (
    <section className="cover" aria-labelledby="cover-title">
      <div className="shead shead--wide grid"><span className="meta">{cover.label}</span><h2 id="cover-title" ref={h2}>{cover.title}</h2></div>
      <div className="grid">
        <ul ref={list} className="features">
          {cover.items.map((it) => <li key={it.title}><h3><Icon name={it.icon} />{it.title}</h3><p>{it.text}</p></li>)}
        </ul>
      </div>
    </section>
  );
}
