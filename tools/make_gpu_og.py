"""Share image for /gpu/: the page's halftone "gpu" mid-run, one warp of 32 dots lit. Needs pillow, fonttools, brotli.
usage: python3 tools/make_gpu_og.py   (writes public/og-gpu.png)"""
import io, math
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
def face(wght, size):
    f = TTFont(ROOT / "public/media/fonts/Switzer-Variable.woff2"); f = instancer.instantiateVariableFont(f, {"wght": wght}); f.flavor = None
    b = io.BytesIO(); f.save(b); b.seek(0); return ImageFont.truetype(b, size)

S, W, H = 2, 1200, 630
BG, FG, MUTE, DOT, BLUE = (11, 11, 10), (236, 234, 228), (88, 86, 81), (38, 38, 36), (91, 124, 255)
im = Image.new("RGB", (W * S, H * S), BG); d = ImageDraw.Draw(im)
head, small = face(520, 74 * S), face(430, 25 * S)
d.text((44 * S, 30 * S), "gpu engineering, from zero", font=head, fill=FG)
# the word as a mask
word = face(600, 620); m = Image.new("L", (1500, 900)); x = 20
for ch in "gpu": ImageDraw.Draw(m).text((x, 20), ch, font=word, fill=255); x += word.getlength(ch) - 31
m = m.crop(m.getbbox()); bw, bh, ox, oy = 1112, 400, 44, 146
k = min(bw / m.width, bh / m.height); m = m.resize((int(m.width * k), int(m.height * k)))
c, done = 8.0, []
for i in range(int((W - 2 * ox) / c)):
    for j in range(int(bh / c)):
        px, py = (i + .5) * c, (j + .5) * c; on = px < m.width and py < m.height and m.getpixel((int(px), int(py))) > 127
        if on: done.append((px + ox, py + oy))
        else: d.ellipse([((px + ox) - .7) * S, ((py + oy) - .7) * S, ((px + ox) + .7) * S, ((py + oy) + .7) * S], fill=DOT)
cut = int(len(done) * .72)
for n, (px, py) in enumerate(done):
    late = n - cut; col = FG if late < 0 else BLUE if late < 64 else MUTE
    r = c * (.24 + .24 * math.exp(-(((px - 300) / W) ** 2 + ((py - 190) / W) ** 2) * 5)) if late < 0 else c * .46 if late < 64 else c * .17
    d.ellipse([(px - r) * S, (py - r) * S, (px + r) * S, (py + r) * S], fill=col)
d.text((44 * S, 572 * S), "a free roadmap in eight stages", font=small, fill=FG)
t = "alann.site/gpu"; d.text(((W - 44) * S - small.getlength(t), 572 * S), t, font=small, fill=FG)
im.resize((W, H), Image.LANCZOS).quantize(64).save(ROOT / "public/og-gpu.png", optimize=True)
