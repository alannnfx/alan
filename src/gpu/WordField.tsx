/**
 * The headline is the workload. The word "gpu" is a few thousand dots, and the lanes you pick compute them one step
 * at a time, all at the same clock. One lane crawls, 32 sweep like a wall, 2,048 are done in a blink.
 * Canvas 2D: idle dots are drawn once into a base layer, only finished and active dots are redrawn.
 * On load (once): one lane, then 32, then 2,048 finish the same word. Reduced motion: the finished word, no run.
 */
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { palette, useTheme, getTheme } from "../theme";
import { reduced } from "../motion";

const RATE = 24;      // steps per second, the same for every lane count
const GLOW = 0.42;    // seconds a dot stays blue after its step
const GROUPS = 5;     // blue fades to bone in this many shades

export type Runner = { run: (lanes: number) => void };
type Props = {
  ready: boolean;
  onCount: (dots: number) => void;      // how many dots this screen has
  onLanes: (lanes: number) => void;     // the opening run switches lanes by itself
  onStep: (step: number, done: number) => void;
  onEnd: () => void;
  ref?: Ref<Runner>;
};

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`; };

export default function WordField({ ready, onCount, onLanes, onStep, onEnd, ref }: Props) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ run: (lanes: number) => void; intro: () => void; paint: () => void } | null>(null);
  const cb = useRef({ onCount, onLanes, onStep, onEnd }); cb.current = { onCount, onLanes, onStep, onEnd };
  const theme = useTheme();
  useImperativeHandle(ref, () => ({ run: (n) => api.current?.run(n) }), []);

  useEffect(() => {
    const el = box.current!, c = cv.current!, g = c.getContext("2d")!;
    const base = document.createElement("canvas"), bg = base.getContext("2d")!;
    let W = 0, H = 0, D = 1, cell = 8, n = 0;
    let xs = new Float32Array(0), ys = xs, at = xs; // at: when a dot was computed, -1 = still waiting
    let raf = 0, last = 0, clock = 0, acc = 0, lanes = 1, done = 0, step = 0, running = false, visible = true, began = false;
    let plan: { t: number; lanes: number }[] = [];
    const light = { x: 0.3, y: 0.15, tx: 0.3, ty: 0.15 };
    let shades: string[] = [];

    const colours = () => { const p = palette[getTheme()]; shades = Array.from({ length: GROUPS }, (_, i) => mix(p.signal, p.fg, i / GROUPS)); shades.push(p.fg); };

    function layout() {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false;
      W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1);
      for (const k of [c, base]) { k.width = Math.round(W * D); k.height = Math.round(H * D); }
      // fit the word: measure at 100 px, scale to the box
      const s = document.createElement("canvas"), m = s.getContext("2d", { willReadFrequently: true })!;
      const face = (px: number) => `600 ${px}px Switzer, system-ui, sans-serif`;
      const spaced = "letterSpacing" in m;
      m.font = face(100); if (spaced) m.letterSpacing = "-5px";
      const q = m.measureText("gpu"), l = q.actualBoundingBoxLeft, rt = q.actualBoundingBoxRight, up = q.actualBoundingBoxAscent, dn = q.actualBoundingBoxDescent;
      const k = Math.min((W * 0.995) / (l + rt), (H * 0.97) / (up + dn)), px = 100 * k;
      const ww = (l + rt) * k, wh = (up + dn) * k, ox = 0, oy = (H - wh) / 2;
      cell = Math.max(4.2, Math.sqrt((ww * wh * 0.5) / 4000));
      s.width = Math.ceil(ww); s.height = Math.ceil(wh);
      m.font = face(px); if (spaced) m.letterSpacing = `${-5 * k}px`;
      m.fillText("gpu", l * k, up * k);
      const ink = m.getImageData(0, 0, s.width, s.height).data;
      const X: number[] = [], Y: number[] = [], F: number[] = [];
      // column by column, so a warp of 32 reads as one tall bar moving across the word
      for (let i = 0; i < Math.ceil(W / cell); i++) for (let j = 0; j < Math.ceil(H / cell); j++) {
        const x = (i + 0.5) * cell, y = (j + 0.5) * cell, sx = Math.round(x - ox), sy = Math.round(y - oy);
        const hit = sx >= 0 && sy >= 0 && sx < s.width && sy < s.height && ink[(sy * s.width + sx) * 4 + 3] > 127;
        if (hit) { X.push(x); Y.push(y); } else F.push(x, y);
      }
      n = X.length; xs = Float32Array.from(X); ys = Float32Array.from(Y); at = new Float32Array(n).fill(-1);
      field = F; drawBase(); cb.current.onCount(n); return true;
    }
    let field: number[] = [];
    function drawBase() {
      const p = palette[getTheme()]; bg.setTransform(D, 0, 0, D, 0, 0); bg.clearRect(0, 0, W, H);
      bg.fillStyle = p.dot; bg.globalAlpha = 0.55; bg.beginPath();
      for (let i = 0; i < field.length; i += 2) { bg.moveTo(field[i] + 0.7, field[i + 1]); bg.arc(field[i], field[i + 1], 0.7, 0, 7); }
      bg.fill(); bg.globalAlpha = 1; bg.fillStyle = p.mute; bg.beginPath(); const r = cell * 0.17;
      for (let i = 0; i < n; i++) { bg.moveTo(xs[i] + r, ys[i]); bg.arc(xs[i], ys[i], r, 0, 7); }
      bg.fill();
    }
    // the job each dot computes: how big it should be under one soft light
    const size = (i: number) => {
      const dx = (xs[i] - light.x * W) / W, dy = (ys[i] - light.y * H) / W;
      return cell * (0.2 + 0.29 * Math.exp(-(dx * dx + dy * dy) * 5.5));
    };
    function paint() {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.drawImage(base, 0, 0); g.setTransform(D, 0, 0, D, 0, 0);
      for (let s = 0; s <= GROUPS; s++) {
        g.fillStyle = shades[s]; g.beginPath(); let any = false;
        for (let i = 0; i < done; i++) {
          const a = at[i]; if (a < 0) continue;
          const t = (clock - a) / GLOW, k = t >= 1 ? GROUPS : Math.floor(t * GROUPS); if (k !== s) continue;
          const grow = t >= 1 ? 1 : 1 - Math.pow(1 - t, 3), r = size(i) * (0.55 + 0.45 * grow);
          g.moveTo(xs[i] + r, ys[i]); g.arc(xs[i], ys[i], r, 0, 7); any = true;
        }
        if (any) g.fill();
      }
    }
    function frame(now: number) {
      raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; clock += dt;
      if (running) {
        while (plan.length && clock >= plan[0].t) { lanes = plan.shift()!.lanes; cb.current.onLanes(lanes); }
        acc += dt * RATE;
        while (acc >= 1 && done < n) { acc -= 1; step++; const end = Math.min(n, done + lanes); for (let i = done; i < end; i++) at[i] = clock; done = end; }
        cb.current.onStep(step, done);
        if (done >= n) { running = false; plan = []; cb.current.onEnd(); }
      }
      light.x += (light.tx - light.x) * Math.min(1, dt * 7); light.y += (light.ty - light.y) * Math.min(1, dt * 7);
      paint();
      const settling = Math.abs(light.tx - light.x) + Math.abs(light.ty - light.y) > 0.002 || (done > 0 && clock - at[done - 1] < GLOW + 0.05);
      if (visible && (running || settling)) wake();
    }
    const wake = () => { if (!raf) { raf = requestAnimationFrame((t) => { if (!last || t - last > 200) last = t; frame(t); }); } };
    const fill = () => { clock = 100; at.fill(0); done = n; running = false; paint(); cb.current.onEnd(); };
    const reset = () => { clock = 0; acc = 0; step = 0; done = 0; at.fill(-1); };

    colours();
    let dead = false, ro: ResizeObserver | undefined;
    const family = "600 100px Switzer";
    Promise.resolve(document.fonts?.load(family, "gpu")).catch(() => {}).then(() => {
      if (dead) return;
      let w0 = 0, h0 = 0;
      ro = new ResizeObserver(() => {
        const r = el.getBoundingClientRect(); if (Math.abs(r.width - w0) < 1 && Math.abs(r.height - h0) < 1) return;
        w0 = r.width; h0 = r.height; const part = running && n ? done / n : -1;
        if (!layout()) return;
        if (part >= 0) { done = Math.round(part * n); at.fill(clock - 1, 0, done); wake(); } // mid-run: carry on at the new size
        else if (began || reduced()) fill();                                                // finished: stay finished
        else { paint(); if (want) api.current!.intro(); }
      });
      ro.observe(el);
    });
    let want = false;
    api.current = {
      run: (k) => { began = true; plan = []; lanes = k; cb.current.onLanes(k); if (reduced()) { fill(); return; } reset(); running = true; wake(); },
      intro: () => { want = true; if (began || !n) return; began = true; if (reduced()) { cb.current.onLanes(2048); fill(); return; }
        reset(); lanes = 1; cb.current.onLanes(1); plan = [{ t: 1.5, lanes: 32 }, { t: 3.6, lanes: 2048 }]; running = true; wake(); },
      paint: () => { colours(); drawBase(); paint(); },
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }); io.observe(el);
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse" || reduced() || !visible) return; const r = el.getBoundingClientRect(); light.tx = (e.clientX - r.left) / r.width; light.ty = Math.max(-0.3, Math.min(1.2, (e.clientY - r.top) / r.height)); wake(); };
    addEventListener("pointermove", move, { passive: true });
    return () => { dead = true; cancelAnimationFrame(raf); raf = 0; ro?.disconnect(); io.disconnect(); removeEventListener("pointermove", move); api.current = null; };
  }, []);

  useEffect(() => { if (ready) api.current?.intro(); }, [ready]);
  useEffect(() => { api.current?.paint(); }, [theme]);

  return <div ref={box} className="gw-field"><canvas ref={cv} role="img" aria-label="the word gpu, drawn from thousands of small dots" /></div>;
}
