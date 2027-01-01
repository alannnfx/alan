/**
 * Horizontal card rail, used by "worked with" and "what i posted lately".
 * Native overflow scroll with CSS snap does the swiping (touch, trackpad, keyboard). On top of it:
 * mouse drag with a throw, arrow steps, and, for the brands, an endless loop that moves on one card at a time.
 * Auto-move waits while the pointer or focus is on the rail, for 8 s after any touch, when it's offscreen, and never
 * runs with reduced motion. The loop needs the cards rendered `sets` times; it always rests on the second set.
 */
import gsap from "gsap";
import { reduced } from "./motion";

type Opts = { loop?: boolean; sets?: number; auto?: number; onEdge?: (atStart: boolean, atEnd: boolean) => void };
export type Rail = { step: (dir: 1 | -1) => void; destroy: () => void };

export function rail(el: HTMLElement, { loop = false, sets = 3, auto = 0, onEdge }: Opts = {}): Rail {
  const kids = [...el.children] as HTMLElement[], n = loop ? kids.length / sets : kids.length;
  const at = (i: number) => kids[i].offsetLeft - kids[0].offsetLeft;
  const max = () => el.scrollWidth - el.clientWidth;
  const nearest = (x: number) => { let b = 0; kids.forEach((_, i) => { if (Math.abs(at(i) - x) < Math.abs(at(b) - x)) b = i; }); return b; };
  let tw: gsap.core.Tween | null = null, drag = false, moved = 0, visible = false, over = false, hold = 0, idle = 0;

  const free = (on: boolean) => { el.style.scrollSnapType = on ? "none" : ""; };
  const edges = () => onEdge?.(el.scrollLeft < 8, el.scrollLeft > max() - 8);
  const settle = () => {                                   // keep the loop on its middle set; the jump is invisible
    if (!loop) return; const w = at(n);
    if (el.scrollLeft < w * 0.5) el.scrollLeft += w; else if (el.scrollLeft >= w * 1.5) el.scrollLeft -= w;
  };
  const glide = (i: number, ease = "expo.out", duration = 0.9) => {
    const x = Math.min(max(), at(Math.max(0, Math.min(kids.length - 1, i))));
    tw?.kill(); tw = null;
    if (reduced()) { el.scrollLeft = x; settle(); edges(); return; }
    free(true); tw = gsap.to(el, { scrollLeft: x, duration, ease, onComplete: () => { tw = null; settle(); free(false); edges(); } });
  };

  if (loop) el.scrollLeft = at(n);
  const onScroll = () => { edges(); clearTimeout(idle); idle = window.setTimeout(() => { if (!tw && !drag) settle(); }, 160); };

  // mouse drag (touch already scrolls natively)
  let sx = 0, sl = 0, vx = 0, lx = 0, lt = 0;
  const down = (e: PointerEvent) => { hold = performance.now() + 8000; moved = 0; if (e.pointerType !== "mouse" || e.button) return;
    tw?.kill(); tw = null; drag = true; sx = lx = e.clientX; sl = el.scrollLeft; vx = 0; lt = performance.now(); free(true); };
  const move = (e: PointerEvent) => { if (!drag) return; const d = e.clientX - sx; moved = Math.max(moved, Math.abs(d));
    if (moved > 5) el.classList.add("is-drag");
    const t = performance.now(), dt = Math.max(1, t - lt); vx = vx * 0.6 + ((e.clientX - lx) / dt) * 0.4; lx = e.clientX; lt = t; el.scrollLeft = sl - d; };
  const up = () => { if (!drag) return; drag = false; el.classList.remove("is-drag");
    if (moved > 5) glide(nearest(el.scrollLeft - (performance.now() - lt < 80 ? vx * 260 : 0))); else free(false); };
  const click = (e: MouseEvent) => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); moved = 0; } };
  const noDrag = (e: Event) => e.preventDefault();
  const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") over = true; }, leave = () => { over = false; };
  el.addEventListener("scroll", onScroll, { passive: true }); el.addEventListener("pointerdown", down); addEventListener("pointermove", move);
  addEventListener("pointerup", up); addEventListener("pointercancel", up); el.addEventListener("click", click, true); el.addEventListener("dragstart", noDrag);
  el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
  const ro = new ResizeObserver(() => { if (!tw && !drag) { if (loop) el.scrollLeft = at(n + (nearest(el.scrollLeft) % n)); edges(); } }); ro.observe(el);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.35 }); io.observe(el);
  const iv = auto && !reduced() ? window.setInterval(() => {
    if (!visible || over || drag || tw || document.hidden || performance.now() < hold || el.contains(document.activeElement)) return;
    glide(nearest(el.scrollLeft) + 1, "power3.inOut", 1.1);
  }, auto) : 0;
  edges();

  return {
    step: (d) => { hold = performance.now() + 8000; glide(nearest(el.scrollLeft) + d); },
    destroy: () => { tw?.kill(); clearInterval(iv); clearTimeout(idle); ro.disconnect(); io.disconnect(); free(false);
      el.removeEventListener("scroll", onScroll); el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move);
      removeEventListener("pointerup", up); removeEventListener("pointercancel", up); el.removeEventListener("click", click, true);
      el.removeEventListener("dragstart", noDrag); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); },
  };
}
