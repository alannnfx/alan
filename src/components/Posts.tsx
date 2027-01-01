/** What i posted lately: a rail of post cards, in the order of the array. To add one, paste a line in src/posts.ts. */
import { useEffect, useRef, useState } from "react";
import Arrows from "./Arrows";
import { POSTS, type Post } from "../posts";
import { posts as copy, profile } from "../content";
import { lineReveal, rise } from "../motion";
import { rail, type Rail } from "../scroller";

function Picture({ p }: { p: Post }) {
  const [broken, setBroken] = useState(false);
  if (!p.image || broken) return <span className="post__img post__img--none" aria-hidden="true" />;
  return (
    <span className="post__img">
      <img src={p.image} alt="" loading="lazy" decoding="async" draggable={false} referrerPolicy="no-referrer" onError={() => setBroken(true)} />
      {p.type === "video" && <span className="post__play"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L12.8 8Z" /></svg><span className="sr-only">video</span></span>}
    </span>
  );
}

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
      <div className="shead grid"><span className="meta">{copy.label}</span><h2 id="posts-title" ref={h2}>{copy.title}</h2>{!(edge.start && edge.end) && <Arrows what="post" start={edge.start} end={edge.end} onStep={(d) => r.current?.step(d)} />}</div>
      <ul ref={ul} className="rail rail--posts" data-lenis-prevent-horizontal="" tabIndex={0} aria-label={copy.title}>
        {POSTS.map((p) => (
          <li key={p.url}>
            <a className="post" href={p.url} {...ext}>
              <Picture p={p} />
              <span className="post__date">{p.date}</span>
              <span className="post__text">{p.text}</span>
              {p.views && <span className="post__meta"><span><b>{p.views}</b> views</span><span aria-hidden="true">↗</span></span>}
            </a>
          </li>
        ))}
        <li><a className="post post--all" href={profile.links.x} {...ext}><span>{copy.all}</span><span className="post__meta">{profile.handle} ↗</span></a></li>
      </ul>
    </section>
  );
}
