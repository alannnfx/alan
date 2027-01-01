/**
 * The blue dither band under the hero: domain-warped noise drifting slowly, ordered (bayer 4x4) dither into five
 * blues, one pixel per 2 css px, the top edge thinning out into sparse dots. ~30 fps, paused offscreen.
 * Light theme: paper shows through, dense areas go deep navy. Dark theme: the ramp flips, dense areas glow pale.
 * Reduced motion: one still frame, redrawn on resize and theme change. No WebGL: a soft CSS gradient.
 */
import { useEffect, useRef } from "react";
import { useTheme } from "../theme";

const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;
uniform vec2 uRes;uniform float uCell,uTime,uSeed,uFade;uniform vec3 c1,c2,c3,c4,c5;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*n(p);p=m*p;a*=.48;}return v/.93;}
float b2(vec2 p){return mod(p.x*2.+p.y*3.,4.);}
float bayer(vec2 c){vec2 a=mod(c,2.),b=mod(floor(c/2.),2.);return (4.*b2(a)+b2(b)+.5)/16.;}
void main(){
  vec2 cell=floor(gl_FragCoord.xy/uCell);
  vec2 p=cell*uCell/uRes.y*.9+uSeed;
  float t=uTime*.02;
  vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,1.3)-t*.8));
  vec2 r=vec2(fbm(p+2.2*q+vec2(1.7,9.2)+t*.5),fbm(p+2.2*q+vec2(8.3,2.8)-t*.4));
  float f=fbm(p+1.9*r);
  float v=smoothstep(.34,.82,f);
  v=clamp(v+.55*smoothstep(.56,.74,r.x)*v,0.,1.);
  float y=gl_FragCoord.y/uRes.y;
  v*=smoothstep(1.,1.-uFade,y);
  float lv=floor(v*5.+bayer(cell));
  vec3 c=lv<1.5?c1:lv<2.5?c2:lv<3.5?c3:lv<4.5?c4:c5;
  float a=lv<.5?0.:1.;
  gl_FragColor=vec4(c*a,a);
}`;
const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
const RAMP = {
  light: ["#C9D1F7", "#95A5F1", "#6B7FE0", "#2D3794", "#12163E"],
  dark: ["#1A1F48", "#2A3584", "#4A5CC4", "#8494EE", "#C9D1F7"],
};

export default function DitherBand({ seed = 1.7, fade = 0.22, className = "" }: { seed?: number; fade?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const live = useRef({ theme, redraw: () => {} });
  live.current.theme = theme;
  useEffect(() => { live.current.redraw(); }, [theme]);

  useEffect(() => {
    const el = box.current!, canvas = cv.current!;
    let gl: WebGLRenderingContext | null = null;
    try { gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false }); } catch { /* fallback gradient stays */ }
    if (!gl) return;
    const sh = (t: number, s: string) => { const o = gl!.createShader(t)!; gl!.shaderSource(o, s); gl!.compileShader(o); return o; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const U = (k: string) => gl!.getUniformLocation(pr, k);
    gl.uniform1f(U("uSeed"), seed); gl.uniform1f(U("uFade"), fade);
    const uRes = U("uRes"), uCell = U("uCell"), uTime = U("uTime"), uC = ["c1", "c2", "c3", "c4", "c5"].map(U);
    el.dataset.gl = "";
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = true, raf = 0, last = 0, disposed = false;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(el.clientWidth * d); canvas.height = Math.round(el.clientHeight * d);
      gl!.viewport(0, 0, canvas.width, canvas.height);
      gl!.uniform2f(uRes, canvas.width, canvas.height); gl!.uniform1f(uCell, Math.max(2, Math.round(2 * d)));
    };
    const draw = (t: number) => {
      RAMP[live.current.theme].forEach((c, i) => gl!.uniform3fv(uC[i], hex(c)));
      gl!.uniform1f(uTime, t / 1000); gl!.clearColor(0, 0, 0, 0); gl!.clear(gl!.COLOR_BUFFER_BIT); gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
    };
    const now = () => (still ? 12000 : performance.now());
    const loop = (t: number) => { if (disposed) return; raf = requestAnimationFrame(loop); if (!visible || t - last < 33) return; last = t; draw(t); };
    size(); draw(now());
    live.current.redraw = () => draw(now());
    const ro = new ResizeObserver(() => { size(); draw(now()); }); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(el);
    if (!still) raf = requestAnimationFrame(loop);
    return () => { disposed = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); live.current.redraw = () => {}; delete el.dataset.gl;
      gl!.getExtension("WEBGL_lose_context")?.loseContext(); };
  }, [seed, fade]);

  return <div ref={box} className={`band ${className}`} aria-hidden="true"><canvas ref={cv} /></div>;
}
