/** /gpu/: a beginner's route into gpu engineering. Hero (the word is the workload), ways to start without a gpu, the route, eight stages. */
import { useCallback, useEffect, useRef, useState } from "react";
import NavPill from "../components/NavPill";
import SiteFooter from "../components/SiteFooter";
import ThemeToggle from "../components/ThemeToggle";
import { contact, profile } from "../content";
import { lineReveal, rise, smoothScroll } from "../motion";
import { after, hero, labels, route, stages, start, type Stage } from "./content";
import { figures } from "./figures";
import WordField, { type Runner } from "./WordField";

const ext = { target: "_blank", rel: "noopener noreferrer" };
const LANES = [1, 32, 2048];
const here = [{ label: "home", href: "/" }, { label: "stages", href: "#route" }];

function Hero() {
  const h1 = useRef<HTMLHeadingElement>(null), word = useRef<Runner>(null), live = useRef<HTMLSpanElement>(null);
  const [dots, setDots] = useState(0), [lanes, setLanes] = useState(1), [ended, setEnded] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); return lineReveal(h1.current!, { scroll: false, delay: 0.1 }); }, []);
  const steps = (k: number) => Math.ceil(dots / k).toLocaleString("en-US");
  const run = (k: number) => { setEnded(false); word.current?.run(k); };
  const onStep = useCallback((s: number, d: number) => { if (live.current) live.current.textContent = `step ${s.toLocaleString("en-US")}, ${d.toLocaleString("en-US")} dots done`; }, []);
  return (
    <section className="gh" id="home">
      <header className="hero__bar">
        <a className="brand" href="/">{profile.name}</a>
        <nav aria-label="Sections"><a className="ulink" href="/">home</a><a className="ulink" href="#start">{start.label}</a><a className="ulink" href="#route">{route.label}</a></nav>
        <div className="hero__actions"><ThemeToggle /><a className="pill pill--solid" href={contact.cta.href} {...ext}>let's talk</a></div>
      </header>
      <div className="gh__head grid">
        <h1 ref={h1}>{hero.title[0]}<br />{hero.title[1]}</h1>
        <div className="gh__side"><p>{hero.sub}</p><a className="pill pill--solid" href={`#${stages[0].id}`}>{hero.cta}</a></div>
      </div>
      <div className="gh__body grid">
      <WordField ref={word} ready={ready} onCount={setDots} onLanes={setLanes} onStep={onStep} onEnd={useCallback(() => setEnded(true), [])} />
      <div className="gh__strip">
        <div className="gh__lanes" role="group" aria-label={hero.lanesLabel}>
          {LANES.map((k) => (
            <button key={k} type="button" aria-pressed={k === lanes} onClick={() => run(k)}>
              <b>{k.toLocaleString("en-US")} {k === 1 ? "lane" : "lanes"}</b><span>{dots ? `${steps(k)} ${Math.ceil(dots / k) === 1 ? "step" : "steps"}` : "\u00a0"}</span>
            </button>
          ))}
        </div>
        <div className="gh__note"><p>{hero.model}</p><p className="meta"><span ref={live} hidden={ended} />{ended && <>{dots.toLocaleString("en-US")} dots done. pick a lane count to run it again</>}</p></div>
      </div>
      </div>
    </section>
  );
}

function Start() {
  return (
    <section className="gs" id="start">
      <div className="shead shead--wide grid"><span className="meta">{start.label}</span><h2 data-reveal>{start.title}</h2></div>
      <div className="gs__body grid">
        <p>{start.body}</p>
        <ul data-rise>{start.ways.map((w) => <li key={w.name}><strong>{w.name}</strong><span>{w.text}</span><a className="lk__a" href={w.href} {...ext}>{w.cta}</a></li>)}</ul>
      </div>
    </section>
  );
}

function Route() {
  return (
    <section className="gr" id="route">
      <div className="shead shead--wide grid"><span className="meta">{route.label}</span><h2 data-reveal>{route.title[0]}<br />{route.title[1]}</h2></div>
      <div className="grid"><ol data-rise>{stages.map((s) => (
        <li key={s.id}><a href={`#${s.id}`}><span className="gr__n">{s.n}</span><strong>{s.title}</strong><span className="gr__b">{s.build.title}</span><i aria-hidden="true" /></a></li>
      ))}</ol></div>
    </section>
  );
}

function StageView({ s }: { s: Stage }) {
  const Fig = figures[s.id];
  return (
    <section className={`st st--${s.layout}`} id={s.id} aria-labelledby={`${s.id}-t`}>
      <div className="st__head grid"><span className="meta">{labels.stage} {s.n}</span><h2 id={`${s.id}-t`} data-reveal>{s.title}</h2><p>{s.line}</p></div>
      <div className="st__body grid">
        <div className="st__fig"><Fig /></div>
        <div className="st__build">
          <h3>{labels.build}</h3><p className="st__what">{s.build.title}</p>
          <ol>{s.build.steps.map((t) => <li key={t}>{t}</li>)}</ol>
          <p className="st__done"><span>{labels.done}</span> {s.build.done}</p>
        </div>
        <div className="st__learn"><h3>{labels.learn}</h3><ul>{s.learn.map((t) => <li key={t}>{t}</li>)}</ul></div>
      </div>
      <div className="st__links grid"><h3>{labels.links}</h3>
        <ul>{s.links.map((l) => <li key={l.href}><a className="lk" href={l.href} {...ext}><strong>{l.name}</strong><span>{l.from}</span><span>{l.why}</span></a></li>)}</ul></div>
    </section>
  );
}

export default function GpuPage() {
  const main = useRef<HTMLElement>(null);
  useEffect(() => smoothScroll(), []);
  useEffect(() => {
    const m = main.current!;
    const c = [...m.querySelectorAll<HTMLElement>("[data-reveal]")].map((e) => lineReveal(e));
    m.querySelectorAll<HTMLElement>("[data-rise]").forEach((l) => c.push(rise(l.children, { trigger: l })));
    return () => c.forEach((f) => f());
  }, []);
  return (
    <div className="gpu">
      <NavPill items={here} />
      <main ref={main}>
        <Hero /><Start /><Route />
        {stages.map((s) => <StageView key={s.id} s={s} />)}
        <section className="ga"><div className="shead shead--wide grid"><span className="meta">{after.label}</span><h2 data-reveal>{after.title}</h2></div>
          <div className="ga__body grid"><p>{after.body}</p><a className="pill pill--solid" href={after.link.href} {...ext}>{after.link.name}</a><p className="ga__note">{after.note}</p></div></section>
      </main>
      <SiteFooter base="/" />
    </div>
  );
}
