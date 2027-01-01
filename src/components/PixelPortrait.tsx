/**
 * Alan's blue pixel portrait, the image file itself (public/media/pfp/alan-blue.png, 150 x 150 pixels), never redrawn.
 * It is only ever scaled with hard pixel edges, and on normal screens to a whole number of screen pixels per image pixel,
 * so every pixel stays the same size. `want` is the size the layout asks for.
 */
import { useEffect, useRef, useState } from "react";

export const GRID = 150;
/** Nearest size that keeps the pixels even. Sharp (2x+) screens hide the difference, so they use the asked size. */
export function crisp(want: number, how: "floor" | "ceil" = "floor") {
  const d = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
  if (d >= 2) return want;
  return Math.max(1, Math[how]((want * d) / GRID + (how === "floor" ? 0.02 : -0.02))) * GRID / d;
}

/** Fills its (positioned, clipped) parent: centred, standing on the bottom edge. zoom 1 = as wide as the parent. */
export default function PixelPortrait({ alt = "", zoom = 1 }: { alt?: string; zoom?: number }) {
  const img = useRef<HTMLImageElement>(null);
  const [size, setSize] = useState(0);
  useEffect(() => {
    const box = img.current!.parentElement!;
    const fit = () => setSize(crisp(box.clientWidth * zoom, "ceil"));
    fit(); const ro = new ResizeObserver(fit); ro.observe(box); return () => ro.disconnect();
  }, [zoom]);
  return <img ref={img} className="pixel pixel--fill" src="/media/pfp/alan-blue.png" width={GRID} height={GRID} alt={alt} draggable={false} decoding="async" style={size ? { width: size, height: size } : undefined} />;
}
