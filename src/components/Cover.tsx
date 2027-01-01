/** What i cover: three topics as cards, then the launches by topic (4 x 2, thin line icons). Title by line, each group as one wave. */
import { useEffect, useRef } from "react";
import Icon from "./Icon";
import { cover } from "../content";
import { lineReveal, rise } from "../motion";

export default function Cover() {
  const h2 = useRef<HTMLHeadingElement>(null), three = useRef<HTMLUListElement>(null), list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const off = [lineReveal(h2.current!), rise(three.current!.children, { trigger: three.current! }), rise(list.current!.children, { trigger: list.current! })];
    return () => off.forEach((f) => f());
  }, []);
  return (
    <section className="cover sec" id="what-i-cover" aria-labelledby="cover-title">
      <div className="shead shead--wide grid"><span className="meta">{cover.label}</span><h2 id="cover-title" ref={h2}>{cover.title}</h2></div>
      <div className="grid">
        <ul ref={three} className="topics">
          {cover.topics.map((t) => <li key={t.title}><Icon name={t.icon} /><h3>{t.title}</h3><p>{t.text}</p></li>)}
        </ul>
        <p className="cover__sub meta">{cover.launchesLabel}</p>
        <ul ref={list} className="features">
          {cover.items.map((it) => <li key={it.title}><h3><Icon name={it.icon} />{it.title}</h3><p>{it.text}</p></li>)}
        </ul>
      </div>
    </section>
  );
}
