/**
 * Works: the 12 launches around alan's portrait.
 *
 * LAYOUT (mirrored, always)
 *  - The stage is the one parent. The beam (line + stand) and the portrait tile are both placed in it with
 *    left:50% and translateX(-50%), so they share the same centre line at every width.
 *  - Layers, back to front: glow, beam, cards, tile. The beam never crosses text.
 *  - Every card sits in a slot, and every slot on the right has its mirror on the left: same size, distance and tilt.
 *    Every card is a real launch, and no launch shows twice. From 1020 px: 2 columns a side x 3 rows, all 12 at once.
 *    From 768: 1 column a side x 3 rows. Phones: two rows above the portrait and two below (no room beside it).
 *  - Cards keep at least CLEAR px from the tile. At rest every card is whole, fully inside the stage and fully opaque.
 *
 * MOTION
 *  - One row at a time moves one slot outward, both sides together: the outer pair slides away and fades, the inner pair
 *    takes its place, and a new pair comes out next to the portrait. On desktop that new pair is the one that just left.
 *  - Tile click: press, then every row surges through four quick steps.
 *  - Offscreen or while the mouse is on a card: paused. Reduced motion: still, a tile click swaps in the next pairs.
 */
import { useEffect, useRef } from "react";
import { works, worksCopy } from "../content";
import { lineReveal, reduced, powerOn } from "../motion";
import PixelPortrait from "./PixelPortrait";

export const ORBIT = {
  clear: 24,                 // smallest gap between the tile and any card, px
  tiltDeg: 5,
  beat: 2.1, step: 0.95,     // a row moves every `beat` seconds and takes `step` seconds
  surgeSteps: 4, surgeStep: 0.32,
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (v: number) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };

const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const fmt = (n: number) => n.toLocaleString("en-US");
const dateOf = (iso: string) => { const d = new Date(iso + "T00:00:00"); return `${MON[d.getMonth()]} ${d.getDate()}`; };

function cardHTML(i: number) {
  const w = works[i];
  const m = w.metrics;
  return `<div class="wc-real"><span class="wc-logo"><img src="${w.logo}" alt="" /></span>
    <span class="wc-meta"><b>${w.name}</b><i>${w.category.toLowerCase()} · ${dateOf(w.date)}</i>${m ? `<i class="wc-alt">${fmt(m.views)} views</i>` : ""}</span>
    ${m ? `<span class="wc-num"><b>${fmt(m.views)}</b><i>views</i></span>` : ""}</div>`;
}

type Card = { el: HTMLAnchorElement; idx: number; side: -1 | 1; col: number }; // col -1: about to come out, col = cols: gone
type Row = { level: number; cards: Card[]; p: number; dur: number; todo: number }; // p: progress of the running step, -1 at rest

/** All sizes in px, from the stage width alone. */
function layout(W: number, tile: number) {
  const phone = W < 768, tan = Math.tan((ORBIT.tiltDeg * Math.PI) / 180), sin = Math.sin((ORBIT.tiltDeg * Math.PI) / 180);
  let cols = 1, cw: number, inner: number, gap = 20, s: number, ch: number, compact = true, edge: number;
  let levels: number[], y: (l: number) => number;
  if (phone) {
    inner = 11; edge = 12; cw = Math.floor(Math.min(240, W / 2 - inner - edge)); s = clamp(cw / 164, 0.78, 1.15); ch = 54 * s;
    const first = tile / 2 + ORBIT.clear + 2 + ch / 2 + (cw / 2) * sin, next = ch + 12;
    levels = [-2, 1, -1, 2]; y = (l) => Math.sign(l) * (first + (Math.abs(l) - 1) * next);
  } else {
    cols = W >= 1020 ? 2 : 1; edge = Math.max(18, W * 0.03); gap = W >= 1240 ? 24 : 16;
    const room = W / 2 - tile / 2 - ORBIT.clear - 2 - edge;
    cw = Math.floor(Math.min(cols === 2 ? 330 : 300, (room - (cols - 1) * gap) / cols));
    const spare = room - cols * cw - (cols - 1) * gap;       // wide screens: open the gaps a little
    inner = tile / 2 + ORBIT.clear + 2 + Math.min(28, spare * 0.3); gap += cols === 2 ? Math.min(28, spare * 0.3) : 0;
    compact = cw < 238; s = compact ? clamp(cw / 176, 0.9, 1.25) : clamp(cw / 256, 0.93, 1.25); ch = (compact ? 54 : 58) * s;
    const rise = ch + (cw / 2) * sin + 30 * s;
    levels = [-1, 0, 1]; y = (l) => l * rise;
  }
  const ax = (col: number) => inner + cw / 2 + Math.max(0, col) * (cw + gap);   // distance of a slot from the centre line
  const top = Math.abs(y(Math.max(...levels))) + tan * (ax(cols - 1) - ax(0)) + ch / 2 + (cw / 2) * sin;
  return { cols, cw, ch, s, compact, edge, levels, y, ax, tan, height: Math.ceil(2 * (top + (phone ? 34 : 18))) };
}

export default function WorksCarousel() {
  const stage = useRef<HTMLDivElement>(null), logo = useRef<HTMLButtonElement>(null), h2 = useRef<HTMLHeadingElement>(null);

  useEffect(() => lineReveal(h2.current!), []);
  useEffect(() => powerOn(stage.current!), []);

  useEffect(() => {
    const st = stage.current!, btn = logo.current!, rm = reduced();
    let W = 0, L = layout(1440, 150), rows: Row[] = [], queue: number[] = [];
    let raf = 0, last = performance.now(), visible = false, hover = false, wait = 1.6, turn = 0;

    const make = (idx: number, side: -1 | 1, col: number): Card => {
      const el = document.createElement("a"); el.className = `wc-card${L.compact ? " is-compact" : ""}`; el.target = "_blank"; el.rel = "noopener noreferrer";
      el.tabIndex = -1; el.setAttribute("aria-hidden", "true"); el.href = works[idx].post; el.innerHTML = cardHTML(idx);
      el.style.width = `${L.cw}px`; el.style.height = `${L.ch}px`; el.style.setProperty("--s", String(L.s));
      st.appendChild(el); return { el, idx, side, col };
    };

    const put = (row: Row) => {
      const p = Math.max(0, row.p), go = ease(p / 0.75), sg = Math.sign(row.level);
      for (const c of row.cards) {
        const ax = L.ax(c.col) + (row.p < 0 || c.col < 0 ? 0 : (L.ax(c.col + 1) - L.ax(c.col)) * go);
        const x = W / 2 + c.side * ax, y = st.clientHeight / 2 + L.y(row.level) + sg * L.tan * (ax - L.ax(0));
        // with 2 columns the pair that leaves is gone before it comes out again, so a launch never shows twice
        const a = row.p < 0 ? 1 : c.col < 0 ? ease((p - (L.cols > 1 || row.dur < 0.5 ? 0.5 : 0.3)) / 0.4) : c.col === L.cols - 1 ? 1 - ease(p / 0.42) : 1;
        c.el.style.transform = `translate3d(${x - L.cw / 2}px, ${y - L.ch / 2}px, 0) rotate(${sg * c.side * ORBIT.tiltDeg}deg) scale(${c.col < 0 ? 0.94 + 0.06 * a : 1})`;
        if (row.p >= 0) { c.el.style.opacity = String(a); c.el.style.pointerEvents = a < 0.6 ? "none" : "auto"; }
      }
    };

    const begin = (row: Row, dur: number) => {
      const out = row.cards.filter((c) => c.col === L.cols - 1).sort((a, b) => b.side - a.side);
      queue.push(...out.map((c) => c.idx));
      row.cards.push(make(queue.shift()!, -1, -1), make(queue.shift()!, 1, -1));
      row.p = 0; row.dur = dur; put(row);
    };
    const finish = (row: Row) => {
      row.cards = row.cards.filter((c) => { if (c.col === L.cols - 1) { c.el.remove(); return false; } return true; });
      row.cards.forEach((c) => { c.col += 1; c.el.style.opacity = ""; c.el.style.pointerEvents = ""; });
      row.p = -1; put(row);
    };

    const build = () => {
      st.querySelectorAll(".wc-card").forEach((n) => n.remove());
      W = st.clientWidth; L = layout(W, btn.offsetWidth);
      st.style.height = `${L.height}px`; st.style.setProperty("--edge", `${L.edge}px`);
      queue = works.map((_, i) => i);
      rows = L.levels.map((level) => ({ level, cards: [], p: -1, dur: 1, todo: 0 }));
      for (let col = 0; col < L.cols; col++) for (const row of rows) for (const side of [-1, 1] as const) row.cards.push(make(queue.shift()!, side, col));
      rows.forEach(put);
    };

    const tick = (dt: number) => {
      const on = !st.classList.contains("is-off");
      if (on && !hover && !rm && (wait -= dt) <= 0) { const row = rows[turn++ % rows.length]; if (row.p < 0 && !row.todo) begin(row, ORBIT.step); wait = ORBIT.beat; }
      for (const row of rows) {
        if (row.p < 0 && row.todo > 0) { row.todo--; begin(row, ORBIT.surgeStep); }
        if (row.p < 0) continue;
        row.p += dt / row.dur;
        if (row.p >= 1) finish(row); else put(row);
      }
    };
    const loop = () => { const t = performance.now(); const dt = Math.min(0.05, (t - last) / 1000); last = t; if (visible) tick(dt); raf = requestAnimationFrame(loop); };

    const surge = () => {
      if (rm) { rows.forEach((r) => { begin(r, 1); finish(r); }); return; }
      wait = ORBIT.beat + ORBIT.surgeSteps * ORBIT.surgeStep;
      rows.forEach((r) => { r.todo = ORBIT.surgeSteps; if (r.p >= 0) r.dur = ORBIT.surgeStep; });
    };
    const down = () => btn.classList.add("is-pressed");
    const up = () => btn.classList.remove("is-pressed");
    const over = (e: PointerEvent) => { hover = e.pointerType === "mouse" && e.type !== "pointerleave" && !!(e.target as Element).closest?.(".wc-card"); };
    btn.addEventListener("click", surge); btn.addEventListener("pointerdown", down);
    ["pointerup", "pointerleave", "blur"].forEach((e) => btn.addEventListener(e, up));
    st.addEventListener("pointerover", over); st.addEventListener("pointerleave", over);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; last = performance.now(); });
    io.observe(st);
    const ro = new ResizeObserver(() => { if (Math.abs(st.clientWidth - W) > 2) build(); });
    ro.observe(st);
    build(); raf = requestAnimationFrame(loop);
    (st as any).__surge = surge; // used by the preview capture to click at exact times
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); btn.removeEventListener("click", surge); btn.removeEventListener("pointerdown", down);
      st.removeEventListener("pointerover", over); st.removeEventListener("pointerleave", over); st.querySelectorAll(".wc-card").forEach((n) => n.remove()); };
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
          <button ref={logo} className="wc-logobtn" type="button" aria-label={worksCopy.surgeLabel}><PixelPortrait /></button>
        </div>
      </div>
      <p className="wc-hint meta">{worksCopy.hint}</p>
      <ul className="sr-only">{works.map((w) => <li key={w.slug}><a href={w.post}>{w.name}: {w.line}</a></li>)}</ul>
    </section>
  );
}
