/**
 * Alan's blue pixel portrait: the image file itself (public/media/pfp/alan-cut.png), never redrawn. Transparent background,
 * 150 x 150 pixels stored at 2x (300 x 300, nearest neighbour). It is only ever scaled with hard pixel edges, and on normal
 * screens to a whole number of screen pixels per portrait pixel, so every pixel stays the same size.
 */
import { useEffect, useRef, useState } from "react";

export const GRID = 150; // portrait pixels across
export const PORTRAIT = "/media/pfp/alan-cut.png";
/** `want` is the size the layout asks for. Nearest size that keeps the pixels even. Sharp (2x+) screens hide the difference, so they use the asked size. */
export function crisp(want: number, how: "floor" | "ceil" = "floor") {
  const d = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
  if (d >= 2) return want;
  return Math.max(1, Math[how]((want * d) / GRID + (how === "floor" ? 0.02 : -0.02))) * GRID / d;
}

/** Fills its (positioned, clipped) parent, head and shoulders whole: centred, standing on the bottom edge. */
export default function PixelPortrait({ alt = "" }: { alt?: string }) {
  const img = useRef<HTMLImageElement>(null);
  const [size, setSize] = useState(0);
  useEffect(() => {
    const box = img.current!.parentElement!;
    const fit = () => setSize(box.clientWidth < GRID ? box.clientWidth : crisp(box.clientWidth, "ceil")); // small tiles: whole picture, never cropped
    fit(); const ro = new ResizeObserver(fit); ro.observe(box); return () => ro.disconnect();
  }, []);
  return <img ref={img} className="pixel pixel--fill" src={PORTRAIT} width={GRID * 2} height={GRID * 2} alt={alt} draggable={false} decoding="async" style={size ? { width: size, height: size } : undefined} />;
}
