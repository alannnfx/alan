/**
 * Works: a conveyor of the 12 launches through alan's portrait (ported from his reference video).
 *
 * LAYOUT
 *  - The stage is the one parent. The beam (line + stand) and the portrait tile are both placed in it with
 *    left:50% and translateX(-50%), so they share the same centre line at every width.
 *  - Layers, back to front: glow, beam, cards, tile. The beam never crosses text.
 *  - Three rows. The middle one is flat; the outer two open like a bow tie. The slope is the tangent of the tilt, so every
 *    card lies exactly along its row, and the left half is the mirror of the right half: same tilt, same gap, same size.
 *    The outer rows move in step, the middle one sits half a card off, so gaps and cards alternate evenly.
 *  - Nothing is cut: the stage is as tall as the rows need (set here), and both ends fade out through a mask.
 *  - Cards move left to right: grey drafts on the left, the real launch on the right. A card changes while it crosses the
 *    beam: its bars fade out, then its text fades in, so text is never sliced. In the middle row the text waits until the
 *    card has cleared the tile.
 *
 * MOTION
 *  - Idle drift: 5.14% of stage width per second. Tile click: press, then a surge to 20x for about 1.4 s.
 *  - Offscreen: paused. Reduced motion: no drift, a tile click steps one card.
 */
import { useEffect, useRef } from "react";
import { works, worksCopy } from "../content";
import { lineReveal, reduced, powerOn } from "../motion";
import PixelPortrait from "./PixelPortrait";

export const CONVEYOR = {
  idlePerW: 74 / 1440,      // px/s per px of stage width
  surgeRatio: 1495 / 74,    // peak / idle
  ramp: 0.15, hold: 0.77, tau: 0.22,
  card: { w: 256, h: 58, gap: 30 }, phone: { w: 204, h: 58, gap: 18 }, // px before scale
  rowPos: [0, 0.5, 0],      // top / middle / bottom, in card pitches
  rowGap: 106, tiltDeg: 5,
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const fmt = (n: number) => n.toLocaleString("en-US");
const dateOf = (iso: string) => { const d = new Date(iso + "T00:00:00"); return `${MON[d.getMonth()]} ${d.getDate()}`; };

function cardHTML(i: number) {
  const w = works[i];
  const m = w.metrics;
  return `<div class="wc-real"><span class="wc-logo"><img src="${w.logo}" alt="" loading="lazy" /></span>
    <span class="wc-meta"><b>${w.name}</b><i>${w.category.toLowerCase()} · ${dateOf(w.date)}</i><i class="wc-alt">${m ? fmt(m.views) : ""} views</i></span>
    <span class="wc-num"><b>${m ? fmt(m.views) : ""}</b><i>views</i></span></div>
    <div class="wc-skel" aria-hidden="true"><span class="sk-logo"></span><span class="sk-a"></span><span class="sk-b"></span><span class="sk-c"></span><span class="sk-d"></span></div>`;
}

export default function WorksCarousel() {
  const stage = useRef<HTMLDivElement>(null), logo = useRef<HTMLButtonElement>(null), h2 = useRef<HTMLHeadingElement>(null);

  useEffect(() => lineReveal(h2.current!), []);
  useEffect(() => powerOn(stage.current!), []);

  useEffect(() => {
    const st = stage.current!, btn = logo.current!, rm = reduced();
    const C = CONVEYOR;
    let W = 0, s = 1, cw = 0, ch = 0, pitch = 0, tile = 0, N = 0, raf = 0, last = performance.now(), offset = 0, visible = true;
    const tan = Math.tan((C.tiltDeg * Math.PI) / 180), sin = Math.sin((C.tiltDeg * Math.PI) / 180);
    let surgeT = -1, surgeFrom = 0; // seconds since surge start, envelope value at (re)start
    type Slot = { el: HTMLAnchorElement; real: HTMLElement; skel: HTMLElement; idx: number; row: number; i: number; shift: number; pos: number };
    let slots: Slot[] = [];

    const build = () => {
      st.querySelectorAll(".wc-card").forEach((n) => n.remove()); slots = [];
      W = st.clientWidth; const phone = W < 768, c = phone ? C.phone : C.card;
      s = phone ? 0.9 : 1.12 * Math.max(0.82, Math.min(1.2, W / 1440));
      cw = c.w * s; ch = c.h * s; pitch = cw + c.gap * s; tile = btn.offsetWidth;
      N = Math.ceil(W / pitch) + 3; N += N % 2;              // even, so at rest the two halves mirror each other
      // tall enough for the outer cards at the point where the mask has faded them out
      st.style.height = `${Math.ceil(2 * (C.rowGap * s + tan * W * 0.47 + ch / 2 + (cw / 2) * sin) + 12)}px`;
      [-1, 0, 1].forEach((row, r) => {
        for (let i = 0; i < N; i++) {
          const a = document.createElement("a"); a.className = "wc-card"; a.target = "_blank"; a.rel = "noopener noreferrer";
          a.tabIndex = -1; a.setAttribute("aria-hidden", "true");
          a.style.width = `${cw}px`; a.style.height = `${ch}px`; a.style.setProperty("--s", String(s));
          st.appendChild(a);
          slots.push({ el: a, real: a, skel: a, idx: -1, row, i, shift: r * 4, pos: C.rowPos[r] });
        }
      });
      place(0);
    };

    const env = (t: number) => t < 0 ? 0 : t < C.ramp ? surgeFrom + (1 - surgeFrom) * (1 - Math.pow(1 - t / C.ramp, 2))
      : t < C.ramp + C.hold ? 1 : Math.exp(-(t - C.ramp - C.hold) / C.tau);

    const place = (dt: number) => {
      if (!rm) {
        let e = 0; if (surgeT >= 0) { surgeT += dt; e = env(surgeT); if (surgeT > C.ramp + C.hold + 8 * C.tau) surgeT = -1; }
        const idle = C.idlePerW * W; offset += idle * (1 + (C.surgeRatio - 1) * e) * dt;
      }
      const span = N * pitch, cx = W / 2, cy = st.clientHeight / 2;
      for (const sl of slots) {
        const raw = offset + (sl.i + sl.pos) * pitch, k = Math.floor(raw / span);
        const x = raw - k * span - (span - W) / 2 - pitch / 2;           // card centre in stage px
        const idx = (((sl.i + sl.shift - k * N) % works.length) + works.length * 1000) % works.length;
        if (idx !== sl.idx) { sl.idx = idx; sl.el.innerHTML = cardHTML(idx); sl.el.href = works[idx].post;
          sl.real = sl.el.querySelector(".wc-real")!; sl.skel = sl.el.querySelector(".wc-skel")!; }
        const dx = x - cx, ax = Math.abs(dx);
        const turn = ease(ax / (cw * 0.5)) * Math.sign(dx);   // the tilt flips smoothly while a card crosses the beam
        const y = cy + sl.row * (C.rowGap * s + tan * ax), rot = sl.row * C.tiltDeg * turn;
        sl.el.style.transform = `translate3d(${x - cw / 2}px, ${y - ch / 2}px, 0) rotate(${rot}deg)`;
        // bars out before the crossing, text in after it. The middle row also waits for the tile
        const from = sl.row === 0 ? tile / 2 + cw / 2 - 6 : cw * 0.02, over = sl.row === 0 ? cw * 0.18 : cw * 0.3;
        sl.skel.style.opacity = String(ease((-dx - from) / over)); sl.real.style.opacity = String(ease((dx - from) / over));
        sl.el.style.pointerEvents = dx > 0 ? "auto" : "none";
      }
    };

    const loop = () => { const t = performance.now(); const dt = Math.min(0.05, (t - last) / 1000); last = t; if (visible) place(dt); raf = requestAnimationFrame(loop); };

    const surge = () => {
      if (rm) { offset += pitch; place(0); return; }
      surgeFrom = surgeT >= 0 ? env(surgeT) : 0; surgeT = 0;
    };
    const down = () => btn.classList.add("is-pressed");
    const up = () => btn.classList.remove("is-pressed");
    btn.addEventListener("click", surge); btn.addEventListener("pointerdown", down);
    ["pointerup", "pointerleave", "blur"].forEach((e) => btn.addEventListener(e, up));
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; last = performance.now(); }, { rootMargin: "200px 0px" });
    io.observe(st);
    const ro = new ResizeObserver(() => { if (Math.abs(st.clientWidth - W) > 2) build(); });
    ro.observe(st);
    build(); raf = requestAnimationFrame(loop);
    (st as any).__surge = surge; // used by the preview capture to click at exact times
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); btn.removeEventListener("click", surge); };
  }, []);

  return (
    <section className="works sec" id="work">
      <div className="shead grid"><span className="meta">{worksCopy.label}</span><h2 ref={h2}>{worksCopy.title}</h2><p>{worksCopy.sub}</p></div>
      <div ref={stage} className="wc-stage">
        <div className="wc-glow" aria-hidden="true" />
        <div className="wc-beam" aria-hidden="true">
          <span className="wc-line" />
          <svg className="wc-base" viewBox="0 0 100 200" preserveAspectRatio="none"><path d="M48.5 0 C48.5 120 46 150 0 200 L100 200 C54 150 51.5 120 51.5 0 Z" /></svg>
        </div>
        <div className="wc-avatar">
          <button ref={logo} className="wc-logobtn" type="button" aria-label={worksCopy.surgeLabel}><PixelPortrait zoom={1.12} /></button>
        </div>
      </div>
      <p className="wc-hint meta">{worksCopy.hint}</p>
      <ul className="sr-only">{works.map((w) => <li key={w.slug}><a href={w.post}>{w.name}: {w.line}</a></li>)}</ul>
    </section>
  );
}
