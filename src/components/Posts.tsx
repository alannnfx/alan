/** What i posted lately: a rail of post cards, newest first. To add one, paste a line in src/posts.ts. */
import { useEffect, useRef, useState } from "react";
import Arrows from "./Arrows";
import { POSTS } from "../posts";
import { posts as copy, profile } from "../content";
import { lineReveal, rise } from "../motion";
import { rail, type Rail } from "../scroller";

const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const dateOf = (iso: string) => { const [, m, d] = iso.split("-").map(Number); return `${MON[m - 1]} ${d}`; };
const list = [...POSTS].sort((a, b) => b.date.localeCompare(a.date));

export default function Posts() {
  const h2 = useRef<HTMLHeadingElement>(null), ul = useRef<HTMLUListElement>(null), r = useRef<Rail | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const a = lineReveal(h2.current!), b = rise([...ul.current!.children].slice(0, 6), { trigger: ul.current! });
    r.current = rail(ul.current!, { onEdge: (start, end) => setEdge((o) => (o.start === start && o.end === end ? o : { start, end })) });
    return () => { a(); b(); r.current?.destroy(); };
  }, []);
  const ext = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <section className="posts sec" id="posts" aria-labelledby="posts-title">
      <div className="shead grid"><span className="meta">{copy.label}</span><h2 id="posts-title" ref={h2}>{copy.title}</h2><Arrows what="post" start={edge.start} end={edge.end} onStep={(d) => r.current?.step(d)} /></div>
      <ul ref={ul} className="rail rail--posts" data-lenis-prevent-horizontal="" tabIndex={0} aria-label={copy.title}>
        {list.map((p) => (
          <li key={p.url}>
            <a className={`post${p.image ? "" : " post--text"}`} href={p.url} {...ext}>
              {p.image && <span className="post__img"><img src={p.image} alt="" loading="lazy" decoding="async" draggable={false} /></span>}
              <span className="post__text">{p.text}</span>
              <span className="post__meta"><time dateTime={p.date}>{dateOf(p.date)}</time>{p.views != null && <span><b>{p.views.toLocaleString("en-US")}</b> views</span>}</span>
            </a>
          </li>
        ))}
        <li><a className="post post--all" href={profile.links.x} {...ext}><span>{copy.all}</span><span className="post__meta">{profile.handle} ↗</span></a></li>
      </ul>
    </section>
  );
}
