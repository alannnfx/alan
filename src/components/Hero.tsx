/**
 * Hero: a framed top bar (name / sections / theme + let's talk), the line on the left with its first words dimmed, the bio
 * lines and the telegram button on the right, alan's blue pixel portrait standing in a dot field, and a strip of launches
 * along the bottom. On load the line rises while the portrait builds up from the bottom; it dissolves as you scroll away.
 */
import { useEffect, useRef, useState } from "react";
import DotField from "./DotField";
import { crisp, GRID, PORTRAIT } from "./PixelPortrait";
import ThemeToggle from "./ThemeToggle";
import { Chevron } from "./Icon";
import { profile, nav, contact, works, worksCopy } from "../content";
import { marquee, lineReveal, heroExit, pixelRise } from "../motion";

// the figure stands on the strip, straight on the page
function figureSize(w: number, h: number) {
  const phone = w < 768, tablet = w <= 1024;
  return crisp(phone ? Math.min(w, h * 0.56) : tablet ? Math.min(h * 0.66, w * 0.9) : Math.min(h * 0.86, w * 0.46, 900));
}

export default function Hero({ ready }: { ready: boolean }) {
  const h1 = useRef<HTMLHeadingElement>(null), track = useRef<HTMLDivElement>(null), root = useRef<HTMLElement>(null);
  const fig = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);
  useEffect(() => {
    const field = root.current!.querySelector<HTMLElement>(".hero__field")!;
    const fit = () => setSize(figureSize(field.clientWidth, field.clientHeight));
    fit(); const ro = new ResizeObserver(fit); ro.observe(field); return () => ro.disconnect();
  }, []);
  useEffect(() => (ready ? pixelRise(fig.current!) : undefined), [ready]);
  useEffect(() => (ready ? lineReveal(h1.current!, { scroll: false, delay: 0.15 }) : undefined), [ready]);
  useEffect(() => marquee(track.current!, 1.6), []);
  useEffect(() => heroExit(root.current!, [...root.current!.querySelectorAll<HTMLElement>(".hero__copy, .hero__side")], fig.current!), []);
  const words = profile.intro.split(" ");
  const ext = { target: "_blank", rel: "noopener noreferrer" };

  return (
    <section ref={root} className="hero" id="home">
      <DotField className="hero__field" />
      <div ref={fig} className="hero__figure" style={size ? { width: size, height: size } : undefined}>
        <span className="hero__glow" aria-hidden="true" />
        <img className="pixel" src={PORTRAIT} width={GRID * 2} height={GRID * 2} alt="portrait of alan in blue pixels" fetchPriority="high" draggable={false} />
      </div>
      <div className="hero__frame" aria-hidden="true" />

      <header className="hero__bar">
        <a className="brand" href="#home">{profile.name}</a>
        <nav aria-label="Sections">{nav.map((n) => <a key={n.href} className="ulink" href={n.href}>{n.label}</a>)}</nav>
        <div className="hero__actions">
          <ThemeToggle />
          <a className="pill pill--solid" href={contact.cta.href} {...ext}>let's talk</a>
        </div>
      </header>

      <div className="hero__main">
        <div className="hero__copy">
          <span className="hero__status meta"><i className="dot" />{profile.status}</span>
          <h1 ref={h1}><span className="hero__dim">{words.slice(0, 2).join(" ")}</span> {words.slice(2).join(" ")}</h1>
        </div>
        <div className="hero__side">
          <ul>{profile.meta.map((m) => <li key={m}>{m}</li>)}</ul>
          <a className="pill pill--solid" href={contact.cta.href} {...ext}>{contact.cta.label} <Chevron /></a>
        </div>
      </div>

      <div className="hero__strip">
        <p>{worksCopy.sub}</p>
        <div className="hero__logos">
          <div ref={track} className="hero__logos-track">
            {[0, 1].map((k) => (
              <ul key={k} aria-hidden={k === 1 || undefined}>
                {works.map((w) => (
                  <li key={w.slug}><span className="hero__logo"><img src={w.logo} alt="" loading="lazy" decoding="async" /></span>{w.name}</li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
