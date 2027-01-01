/**
 * The dot grid behind the hero: faint dots, a few brighter ones twinkling slowly, dots swell under the cursor (mouse only).
 * ~30 fps, paused offscreen. Reduced motion: one still frame. No WebGL: the same grid as a CSS background.
 */
import { useEffect, useRef } from "react";
import { palette, useTheme } from "../theme";

const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
uniform vec2 uRes,uMouse;uniform float uCell,uTime,uAmt;uniform vec3 uDot,uFg;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 g=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uCell,c=floor(g);
  float near=uAmt*smoothstep(13.,1.,length(c+.5-uMouse/uCell));
  float tw=step(.985,h(c+3.17))*(.55+.45*sin(uTime*1.1+h(c)*40.));
  float r=.085+.055*tw+.13*near,aa=.9/uCell;
  float a=smoothstep(r+aa,r-aa,length(fract(g)-.5));
  gl_FragColor=vec4(mix(uDot,uFg,max(.6*tw,.35*near))*a,a);
}`;
const rgb = (x: string) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255);

export default function DotField({ className = "" }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), theme = useTheme();
  const live = useRef({ theme, redraw: () => {} });
  live.current.theme = theme;
  useEffect(() => { live.current.redraw(); }, [theme]);
  useEffect(() => {
    const el = box.current!, c = cv.current!;
    let gl: WebGLRenderingContext | null = null;
    try { gl = c.getContext("webgl", { premultipliedAlpha: true, antialias: false }); } catch { /* CSS grid stays */ }
    if (!gl) return; const g = gl;
    const sh = (t: number, s: string) => { const o = g.createShader(t)!; g.shaderSource(o, s); g.compileShader(o); return o; };
    const pr = g.createProgram()!; g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) return;
    g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const ap = g.getAttribLocation(pr, "p"); g.enableVertexAttribArray(ap); g.vertexAttribPointer(ap, 2, g.FLOAT, false, 0, 0);
    const [uRes, uMouse, uCell, uTime, uAmt, uDot, uFg] = ["uRes", "uMouse", "uCell", "uTime", "uAmt", "uDot", "uFg"].map((k) => g.getUniformLocation(pr, k));
    el.dataset.gl = "";
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let d = 1, raf = 0, last = 0, visible = true; const m = { x: -999, y: -999, a: 0, t: 0 };
    const size = () => { d = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(el.clientWidth * d); c.height = Math.round(el.clientHeight * d);
      g.viewport(0, 0, c.width, c.height); g.uniform2f(uRes, c.width, c.height); g.uniform1f(uCell, (innerWidth < 768 ? 7 : 9) * d); };
    const draw = (t: number) => { const p = palette[live.current.theme]; m.a += (m.t - m.a) * 0.15;
      g.uniform3fv(uDot, rgb(p.dot)); g.uniform3fv(uFg, rgb(p.fg)); g.uniform1f(uTime, t / 1000); g.uniform2f(uMouse, m.x * d, m.y * d); g.uniform1f(uAmt, still ? 0 : m.a);
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
    const loop = (t: number) => { raf = requestAnimationFrame(loop); if (visible && t - last >= 30) { last = t; draw(t); } };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse" || !visible) return; const r = el.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top;
      m.t = m.x > 0 && m.y > 0 && m.x < r.width && m.y < r.height ? 1 : 0; };
    size(); draw(0); live.current.redraw = () => draw(still ? 0 : performance.now());
    const ro = new ResizeObserver(() => { size(); live.current.redraw(); }); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(el);
    if (!still) { raf = requestAnimationFrame(loop); addEventListener("pointermove", move, { passive: true }); }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); live.current.redraw = () => {}; delete el.dataset.gl; g.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, []);
  return <div ref={box} className={`dots ${className}`} aria-hidden="true"><canvas ref={cv} /></div>;
}
