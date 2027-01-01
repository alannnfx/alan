/**
 * Eight small demos, one per stage. All of them speak the hero's language: a dot is one thread, one number or one
 * trip, and blue is the work that matters right now. They are simplified models: each one states its formula below.
 * Plain DOM and SVG driven by a slider, so every demo works with a keyboard and needs no animation loop.
 */
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { labels } from "./content";
import { reduced } from "../motion";

const num = (x: number) => x.toLocaleString("en-US");
const times = (x: number) => (x >= 100 ? num(Math.round(x)) : x >= 10 ? x.toFixed(1) : x.toFixed(2)).replace(/\.0+$/, "");

/* ---------- shared parts ---------- */
function Fig({ name, out, controls, children }: { name: string; out: ReactNode; controls: ReactNode; children: ReactNode }) {
  return (
    <div className="fig" role="group" aria-label={`demo: ${name}`}>
      <div className="fig__out"><output aria-live="polite">{out}</output><span className="meta">{labels.model}</span></div>
      <div className="fig__view">{children}</div>
      <div className="fig__ctl">{controls}</div>
    </div>
  );
}
function Range({ label, value, text, min, max, step = 1, onChange }: { label: string; value: number; text: string; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className="rng">
      <label htmlFor={id}>{label}</label><span className="rng__val" aria-hidden="true">{text}</span>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={text}
        style={{ "--p": `${((value - min) / (max - min)) * 100}%` } as CSSProperties} onChange={(e) => onChange(+e.target.value)} />
    </div>
  );
}
function Seg<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; t: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      <span className="seg__label" aria-hidden="true">{label}</span>
      <div>{options.map((o) => <button key={o.v} type="button" aria-pressed={o.v === value} onClick={() => onChange(o.v)}>{o.t}</button>)}</div>
    </div>
  );
}
/** width of an element in px, so drawings keep real sizes instead of shrinking their text on phones */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null), [w, setW] = useState(0);
  useEffect(() => { const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width))); ro.observe(ref.current!); return () => ro.disconnect(); }, []);
  return [ref, w] as const;
}
/** Plays 0..max once when the demo first comes into view, and again on request. Touching the slider stops it. */
function useSteps(max: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null), timer = useRef(0), seen = useRef(false);
  const [s, setS] = useState(() => (reduced() ? max : 0)), [playing, setPlaying] = useState(false);
  const stop = () => { clearInterval(timer.current); timer.current = 0; setPlaying(false); };
  const play = () => {
    stop(); if (reduced()) { setS(max); return; }
    let k = 0; setS(0); setPlaying(true);
    timer.current = window.setInterval(() => { k++; setS(k); if (k >= max) stop(); }, ms);
  };
  const again = useRef(play); again.current = play;
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen.current) { seen.current = true; io.disconnect(); again.current(); } }, { threshold: 0.6 });
    io.observe(ref.current!); return () => { io.disconnect(); clearInterval(timer.current); };
  }, []);
  return { ref, s: Math.min(s, max), playing, play, set: (v: number) => { stop(); setS(v); } };
}

/* ---------- 1. Amdahl's law: speedup = 1 / ((1 - P) + P / N) ---------- */
export function Amdahl() {
  const [p, setP] = useState(90), [e, setE] = useState(5);
  const n = 2 ** e, P = p / 100, left = (1 - P) * 100, par = (P / n) * 100, up = 1 / (1 - P + P / n);
  const bar = (serial: number, parallel: number) => (
    <div className="am__bar"><i className="am__s" style={{ width: `${serial}%` }} /><i className="am__p" style={{ width: `${parallel}%` }} /></div>
  );
  return (
    <Fig name="what extra lanes can and can't speed up"
      out={<><b>{times(up)}x faster</b> {p === 100 ? "nothing is left waiting, so every lane counts" : `and never more than ${times(1 / (1 - P))}x, however many lanes you add`}</>}
      controls={<><Range label="work that can be split" value={p} text={`${p}%`} min={0} max={100} onChange={setP} /><Range label="lanes" value={e} text={num(n)} min={0} max={12} onChange={setE} /></>}>
      <div className="am">
        <div><span>1 lane</span>{bar(left, P * 100)}</div>
        <div><span>{num(n)} {n === 1 ? "lane" : "lanes"}</span>{bar(left, par)}</div>
        <ul className="key"><li><i className="d" /> has to run in order</li><li><i className="d is-on" /> can be split</li><li>width is time</li></ul>
      </div>
    </Fig>
  );
}

/* ---------- 2. One warp, one branch. Both sides are given the same length, so two passes keep half the slots busy ---------- */
const VALS = [34, 71, 12, 88, 55, 9, 63, 27, 94, 41, 18, 76, 50, 3, 82, 37, 66, 22, 97, 45, 14, 59, 79, 31, 6, 69, 48, 91, 25, 57, 84, 39];
export function Warp() {
  const [t, setT] = useState(50);
  const a = VALS.map((v) => v > t), ups = a.filter(Boolean).length, two = ups > 0 && ups < 32;
  const row = (side: boolean) => <div className="wp__row">{a.map((x, i) => <i key={i} className={`d ${x === side ? "is-on" : "is-off"}`} />)}</div>;
  return (
    <Fig name="one warp of 32 lanes meets an if"
      out={two ? <><b>two passes</b> {ups} lanes run one side, {32 - ups} the other, and each group waits for the other</> : <><b>one pass</b> all 32 lanes agree, so nobody waits</>}
      controls={<Range label="move the line" value={t} text={`x > ${t}`} min={0} max={100} onChange={setT} />}>
      <div className="wp">
        <div className="wp__vals" aria-hidden="true">
          {VALS.map((v, i) => <span key={i} className={a[i] ? "is-up" : ""}><i style={{ height: `${v}%` }} /></span>)}
          <em style={{ bottom: `${t}%` }} />
        </div>
        <div className={`wp__pass ${ups ? "" : "is-skip"}`}><code>if (x &gt; {t})</code>{row(true)}</div>
        <div className={`wp__pass ${ups < 32 ? "" : "is-skip"}`}><code>else</code>{row(false)}</div>
        <ul className="key"><li><i className="d is-on" /> lane doing work</li><li><i className="d is-off" /> lane sitting out</li></ul>
      </div>
    </Fig>
  );
}

/* ---------- 3. index = block * block size + thread ---------- */
export function Index() {
  const [i, setI] = useState(145); const size = 64, b = Math.floor(i / size), th = i % size, w = Math.floor(th / 32);
  return (
    <Fig name="from a thread's place to an array index"
      out={<><b>thread {num(i)}</b> is number {th} in block {b}, so it adds item {i}</>}
      controls={<Range label="pick a thread" value={i} text={String(i)} min={0} max={255} onChange={setI} />}>
      <div className="ix">
        <div className="ix__blocks" aria-hidden="true" onClick={(e) => { const k = (e.target as HTMLElement).dataset.i; if (k) setI(+k); }}>
          {[0, 1, 2, 3].map((k) => (
            <div key={k} className={k === b ? "is-here" : ""}><span>block {k}</span>
              <div>{Array.from({ length: size }, (_, j) => { const id = k * size + j; return <i key={j} data-i={id} className={`d ${id === i ? "is-on" : k === b && Math.floor(j / 32) === w ? "is-warp" : ""}`} />; })}</div>
            </div>
          ))}
        </div>
        <pre><code>{`int i = blockIdx.x * blockDim.x + threadIdx.x;
//  ${String(i).padEnd(3)} = ${b} * ${size} + ${th}
c[i] = a[i] + b[i];`}</code></pre>
        <ul className="key"><li><i className="d is-on" /> your thread</li><li><i className="d is-warp" /> the 32 that run with it</li></ul>
      </div>
    </Fig>
  );
}

/* ---------- 4. 32 lanes read 4-byte numbers, memory arrives in 32-byte pieces (8 numbers) ---------- */
export function Stride() {
  const [s, setS] = useState(1);
  const used = new Set(Array.from({ length: 32 }, (_, k) => k * s)), pieces = new Set([...used].map((x) => x >> 3)), pct = (128 / (pieces.size * 32)) * 100;
  return (
    <Fig name="how 32 lanes read memory"
      out={<><b>{pieces.size} pieces fetched</b> {pct === 100 ? "every byte gets used" : `only ${+pct.toFixed(1)}% of those bytes get used`}</>}
      controls={<Range label="gap between the numbers each lane reads" value={s} text={s === 1 ? "none, side by side" : `every ${s}${s === 2 ? "nd" : s === 3 ? "rd" : "th"} number`} min={1} max={8} onChange={setS} />}>
      <div className="mm">
        <div className="mm__mem" aria-hidden="true">{Array.from({ length: 32 }, (_, p) => (
          <div key={p} className={pieces.has(p) ? "is-in" : ""}>{Array.from({ length: 8 }, (_, k) => <i key={k} className={`d ${used.has(p * 8 + k) ? "is-on" : pieces.has(p) ? "is-off" : "is-rest"}`} />)}</div>
        ))}</div>
        <ul className="key"><li><i className="d is-on" /> a lane reads it</li><li><i className="d is-off" /> fetched, never used</li><li><i className="d is-rest" /> left alone</li><li>one box is 32 bytes</li></ul>
      </div>
    </Fig>
  );
}

/* ---------- 5. Reduce as a tree: n - 1 adds in a row, or log2(n) steps when neighbours pair up ---------- */
const SEED = [3, 1, 7, 0, 4, 1, 6, 3, 2, 5, 1, 8, 0, 4, 2, 3, 6, 1, 1, 5, 2, 7, 3, 0, 4, 2, 6, 1, 3, 3, 5, 2];
export function Tree() {
  const [n, setN] = useState(8), L = Math.log2(n), st = useSteps(L, 850), [box, w] = useWidth();
  const rows = useMemo(() => { const r = [SEED.slice(0, n)]; while (r[r.length - 1].length > 1) { const x = r[r.length - 1]; r.push(Array.from({ length: x.length / 2 }, (_, i) => x[2 * i] + x[2 * i + 1])); } return r; }, [n]);
  const gap = 62, top = 20, H = top * 2 + gap * L, x = (lv: number, i: number) => ((i + 0.5) * w) / (n >> lv), y = (lv: number) => top + lv * gap;
  return (
    <div ref={st.ref}><Fig name="adding numbers in pairs"
      out={<><b>{L} steps</b> in a tree, {n - 1} if you add them one by one</>}
      controls={<><Seg label="numbers" value={n} options={[8, 16, 32].map((v) => ({ v, t: String(v) }))} onChange={(v) => { setN(v); st.set(Math.log2(v)); }} />
        <Range label="step" value={st.s} text={`${st.s} of ${L}`} min={0} max={L} onChange={st.set} /><button type="button" className="fig__btn" onClick={st.play}>play the steps</button></>}>
      <div ref={box} className="tr">{w > 0 && (
        <svg width={w} height={H} role="img" aria-label={`${n} numbers added in pairs, the total is ${rows[L][0]}`}>
          {rows.slice(1).map((r, k) => r.map((_, i) => [0, 1].map((o) => <line key={`${k}${i}${o}`} x1={x(k, 2 * i + o)} y1={y(k)} x2={x(k + 1, i)} y2={y(k + 1)} className={k + 1 === st.s ? "is-now" : k + 1 < st.s ? "is-done" : ""} />)))}
          {rows.map((r, lv) => r.map((v, i) => { const sp = w / (n >> lv), big = sp > 30; return (
            <g key={`${lv}-${i}`} className={lv === st.s && lv > 0 ? "is-now" : lv <= st.s ? "is-done" : "is-wait"}>
              <circle cx={x(lv, i)} cy={y(lv)} r={big ? 15 : Math.min(5, sp * 0.3)} />{big && lv <= st.s && <text x={x(lv, i)} y={y(lv) + 4.5}>{v}</text>}
            </g>); }))}
        </svg>)}</div>
    </Fig></div>
  );
}

/* ---------- 6. Roofline for a made-up chip: reachable = min(peak, intensity * bandwidth) ---------- */
const PEAK = 1000, BW = 100, XL = -3, XR = 7, YB = 0, YT = 10.4; // log2 axes; roof bends at 10 flops per byte
export function Roofline() {
  const [v, setV] = useState(1), [box, w] = useWidth();
  const I = 2 ** v, got = Math.min(PEAK, I * BW), mem = I * BW < PEAK;
  const H = Math.max(260, Math.min(420, w * 0.56)), px = (a: number) => ((a - XL) / (XR - XL)) * w, py = (b: number) => H - ((b - YB) / (YT - YB)) * H;
  const roof = (a: number) => Math.min(Math.log2(PEAK), a + Math.log2(BW));
  const cols = Math.max(20, Math.round(w / 15)), col = Math.min(cols - 1, Math.round(((v - XL) / (XR - XL)) * cols - 0.5));
  const dots = useMemo(() => { const c = w / cols, out: { x: number; y: number; c: number; on: boolean }[] = []; if (!w) return out;
    for (let i = 0; i < cols; i++) for (let j = 0; j < Math.floor(H / c); j++) { const X = (i + 0.5) * c, Y = H - (j + 0.5) * c; out.push({ x: X, y: Y, c: i, on: Y > py(roof(XL + ((i + 0.5) / cols) * (XR - XL))) + 3 }); } return out; }, [w]);
  const ticks = [-2, 0, 2, 4, 6];
  return (
    <Fig name="the roofline of a made-up chip"
      out={<><b>{num(Math.round(got))} of {num(PEAK)} gflop/s</b> {mem ? "memory is the limit, so do more math per byte" : "math is the limit, more bandwidth won't help"}</>}
      controls={<Range label="math done per byte moved" value={v} text={`${I < 1 ? `1/${1 / I}` : +I.toFixed(1)} ${I === 1 ? "flop" : "flops"} per byte`} min={-3} max={6} step={1} onChange={setV} />}>
      <div ref={box} className="rf">{w > 0 && <>
        <svg width={w} height={H} role="img" aria-label={`speed rises with math per byte until it hits the peak of ${PEAK} gflop/s at 10 flops per byte`}>
          {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.on ? (d.c === col ? 4.2 : 1.9) : 0.8} className={d.on ? (d.c === col ? "is-on" : "is-in") : ""} />)}
          <path d={`M0 ${py(roof(XL))}L${px(Math.log2(PEAK / BW))} ${py(Math.log2(PEAK))}L${w} ${py(Math.log2(PEAK))}`} />
        </svg>
        <span className="rf__a">memory roof</span><span className="rf__b">math roof</span>
        <div className="rf__x" aria-hidden="true">{ticks.map((t) => <span key={t} style={{ left: px(t) }}>{t < 0 ? `1/${2 ** -t}` : 2 ** t}</span>)}</div>
        <p className="rf__axis" aria-hidden="true">flops per byte</p>
      </>}</div>
    </Fig>
  );
}

/* ---------- 7. n operations in a row: 2n memory trips one by one, 2 when they are fused ---------- */
export function Fusion() {
  const [n, setN] = useState(2), [fused, setFused] = useState<"no" | "yes">("no"), [box, w] = useWidth();
  const trips = fused === "yes" ? 2 : n * 2, H = 250, hi = 44, lo = H - 40, r = 20, c = w / n;
  const X = (i: number) => (i + 0.5) * c, lift = Math.min(c * 0.28, 46);
  const run = (x1: number, y1: number, x2: number, y2: number, k: string, trip: boolean) => { const L = Math.hypot(x2 - x1, y2 - y1), m = Math.max(2, Math.round(L / 11));
    return Array.from({ length: m + 1 }, (_, i) => <circle key={`${k}${i}`} cx={x1 + ((x2 - x1) * i) / m} cy={y1 + ((y2 - y1) * i) / m} r={3} className={trip ? "is-on" : "is-in"} />); };
  return (
    <Fig name="joining operations to save memory trips"
      out={<><b>{trips} memory trips</b> {fused === "yes" ? (n === 1 ? "one in, one out, there was nothing to join" : `one in, one out, for all ${n} operations`) : n === 1 ? "one in, one out" : "every result goes out to memory and comes straight back"}</>}
      controls={<><Seg label="run them" value={fused} options={[{ v: "no", t: "one by one" }, { v: "yes", t: "fused" }]} onChange={setFused} /><Range label="operations in a row" value={n} text={String(n)} min={1} max={6} onChange={setN} /></>}>
      <div ref={box} className="fu">{w > 0 && (
        <svg width={w} height={H} role="img" aria-label={`${n} operations, ${trips} trips between the chip and memory`}>
          <line x1={0} x2={w} y1={lo + 12} y2={lo + 12} />
          {Array.from({ length: n }, (_, i) => <g key={i}>
            {(fused === "no" || i === 0) && run(X(i) - lift, lo, X(i) - r * 0.5, hi + r + 9, `u${i}`, true)}
            {(fused === "no" || i === n - 1) && run(X(i) + r * 0.5, hi + r + 9, X(i) + lift, lo, `d${i}`, true)}
            {fused === "yes" && i < n - 1 && run(X(i) + r + 8, hi, X(i + 1) - r - 8, hi, `h${i}`, false)}
            <circle cx={X(i)} cy={hi} r={r} className="fu__op" /><text x={X(i)} y={hi + 4}>cos</text>
          </g>)}
          <text x={0} y={H - 8} className="fu__mem">memory</text>
        </svg>)}
        <ul className="key"><li><i className="d is-on" /> a trip to or from memory</li><li><i className="d" /> stays on the chip</li></ul>
      </div>
    </Fig>
  );
}

/* ---------- 8. Ring all-reduce with 4 gpus: 3 steps of passing and adding, 3 steps of passing the finished pieces ---------- */
const G = 4;
type Ring = { has: number[][]; moved: boolean[][] }; // has[gpu][piece] = bitmask of whose numbers are in it
const RING: Ring[] = (() => {
  const out: Ring[] = [{ has: Array.from({ length: G }, (_, g) => Array(G).fill(1 << g)), moved: Array.from({ length: G }, () => Array(G).fill(false)) }];
  for (let s = 0; s < 2 * (G - 1); s++) {
    const was = out[s].has, has = was.map((r) => [...r]), moved = was.map((r) => r.map(() => false));
    for (let g = 0; g < G; g++) { const to = (g + 1) % G, piece = s < G - 1 ? (g - s + 2 * G) % G : (g + 1 - (s - G + 1) + 2 * G) % G;
      has[to][piece] = s < G - 1 ? was[to][piece] | was[g][piece] : was[g][piece]; moved[to][piece] = true; }
    out.push({ has, moved });
  }
  return out;
})();
const SAY = ["each gpu only has its own numbers", "everyone passes one piece right and adds it in", "same again, pieces now hold three gpus' numbers", "every gpu owns one finished piece", "now they pass finished pieces around", "three pieces finished everywhere", "all four gpus hold the full total"];
export function RingReduce() {
  const st = useSteps(6, 1100), r = RING[st.s];
  return (
    <div ref={st.ref}><Fig name="four gpus sharing one total"
      out={<><b>step {st.s} of 6</b> {SAY[st.s]}</>}
      controls={<><Range label="step" value={st.s} text={`${st.s} of 6`} min={0} max={6} onChange={st.set} /><button type="button" className="fig__btn" onClick={st.play}>play the steps</button></>}>
      <div className="rg">
        <div className="rg__gpus" aria-hidden="true">{r.has.map((row, g) => (
          <div key={g}><span>gpu {g}</span>{row.map((m, p) => <div key={p} className={r.moved[g][p] ? "is-moved" : m === 15 ? "is-full" : ""}>{[0, 1, 2, 3].map((k) => <i key={k} className={`d ${m & (1 << k) ? (r.moved[g][p] ? "is-on" : "") : "is-off"}`} />)}</div>)}</div>
        ))}</div>
        <div className="rg__wire" aria-hidden="true" />
        <ul className="key"><li><i className="d is-on" /> just arrived</li><li><i className="d" /> numbers already added in</li><li><i className="d is-off" /> still missing</li><li>gpu 3 passes back to gpu 0</li></ul>
      </div>
    </Fig></div>
  );
}

export const figures: Record<string, () => ReactNode> = { parallel: Amdahl, chip: Warp, kernel: Index, memory: Stride, patterns: Tree, measure: Roofline, ai: Fusion, many: RingReduce };
