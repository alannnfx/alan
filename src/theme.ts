/**
 * Light / dark theme. The attribute is set before first paint by the inline script in index.html,
 * so this module only reads it, switches it and tells subscribers (the WebGL portraits read colours from here).
 * Choice is remembered per browser; with no saved choice the site follows the system setting.
 */
import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";
const KEY = "alan-theme";

/** Colours the canvases need as numbers. Keep in sync with tokens.css. */
export const palette = {
  dark: { bg: "#111113", fg: "#ECEAE4", mute: "#3A3A3F", dot: "#2A2A30", signal: "#8494EE" },
  // light: the portrait prints in deep navy dots on paper, the eye bar in periwinkle
  light: { bg: "#FAF8F4", fg: "#1B2157", mute: "#B9B5AC", dot: "#DCD8D0", signal: "#6B7FE0" },
} as const;

const subs = new Set<() => void>();
const root = () => document.documentElement;

export const getTheme = (): Theme => (typeof document !== "undefined" && root().dataset.theme === "dark" ? "dark" : "light");

function saved(): Theme | null {
  try { const v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : null; } catch { return null; }
}

function apply(t: Theme) {
  root().dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palette[t].bg);
  subs.forEach((f) => f());
}

/** Switch theme. With an origin point (the toggle's centre) the new theme opens as a circle from there. */
export function setTheme(t: Theme, origin?: { x: number; y: number }) {
  try { localStorage.setItem(KEY, t); } catch { /* private mode: still switch for this visit */ }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || still || !origin) { apply(t); return; }
  const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
  const vt = doc.startViewTransition(() => apply(t));
  vt.ready.then(() => {
    root().animate(
      { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${r}px at ${origin.x}px ${origin.y}px)`] },
      { duration: 620, easing: "cubic-bezier(.19,1,.22,1)", pseudoElement: "::view-transition-new(root)" } as KeyframeAnimationOptions,
    );
  }).catch(() => {});
}

const subscribe = (f: () => void) => {
  subs.add(f);
  // follow the system setting until the visitor picks one
  const mq = matchMedia("(prefers-color-scheme: light)");
  const sys = () => { if (!saved()) apply(mq.matches ? "light" : "dark"); };
  mq.addEventListener("change", sys);
  return () => { subs.delete(f); mq.removeEventListener("change", sys); };
};

export const useTheme = () => useSyncExternalStore(subscribe, getTheme, () => "light" as Theme);
