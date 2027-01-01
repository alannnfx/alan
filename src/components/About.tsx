/** About: the blue pixel portrait in a framed square with the same soft glow, title and short lines. The picture builds up from the bottom once. */
import { useEffect, useRef, useState } from "react";
import PixelPortrait from "./PixelPortrait";
import { about } from "../content";
import { lineReveal, rise } from "../motion";

export default function About() {
  const img = useRef<HTMLDivElement>(null), h2 = useRef<HTMLHeadingElement>(null);
  const [seen, setSeen] = useState(false);
  const copy = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = copy.current!;
    const off = [lineReveal(h2.current!),
      rise(c.querySelectorAll(".about__body p"), { trigger: c.querySelector(".about__body")! })];
    return () => off.forEach((f) => f());
  }, []);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(img.current!); return () => io.disconnect();
  }, []);
  return (
    <section className="about sec grid" id="about">
      <div ref={img} className={`about__img${seen ? " is-in" : ""}`}><PixelPortrait alt="portrait of alan in blue pixels" /></div>
      <div ref={copy} className="about__copy">
        <div><span className="meta">{about.label}</span><h2 ref={h2}>{about.title}</h2></div>
        <div className="about__body">{about.body.map((b) => <p key={b}>{b}</p>)}</div>
      </div>
    </section>
  );
}
