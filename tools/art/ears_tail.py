# After chibi.py: small one-colour ears + a long curly tail, then the retro sprites.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
A = os.path.join(HERE, '..', '..', 'assets') + os.sep
EARS = {'mochi': (170, 150, 118, 135, 95, 206), 'mochi2': (146, 125, 105, 110, 85, 186)}
# old tail zone (x0, x1, y0, y1) and new tail as bezier segments + base width
TAIL = {
  'mochi':  ((0, 100, 212, 262), [((140, 292), (90, 308), (30, 300), (24, 258)), ((24, 258), (18, 228), (24, 204), (28, 192)), ((28, 192), (32, 172), (10, 162), (8, 180))], 14),
  'mochi2': ((222, 292, 178, 230), [((228, 254), (280, 270), (314, 252), (312, 214)), ((312, 214), (310, 192), (312, 180), (318, 172)), ((318, 172), (326, 160), (344, 168), (340, 184))], 12),
}
def bez(p0, p1, p2, p3, n=60):
    t = np.linspace(0, 1, n)[:, None]
    return ((1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3)
for name in ('mochi', 'mochi2'):
    im = Image.open(A + f'{name}-blank.webp').convert('RGBA'); W, H = im.size
    a = np.array(im).astype(float)
    ys, xs = np.mgrid[0:H, 0:W]
    cx, cy, rx, ry, y0, y1 = EARS[name]
    d = np.sqrt(((xs - cx) / rx) ** 2 + ((ys - cy) / ry) ** 2)
    edge = np.clip((1 - d) * rx / 1.5 + .5, 0, 1)
    a[..., 3] *= np.where((ys >= y0) & (ys <= y1), edge, 1)
    (tx0, tx1, ty0, ty1), segs, tw = TAIL[name]
    a[(xs >= tx0) & (xs < tx1) & (ys >= ty0) & (ys < ty1) & (d > 1.02), 3] = 0   # old tail only, never the head
    a[a[..., 3] < 40, 3] = 0
    PAD = 30
    a = np.pad(a, ((0, 0), (PAD, PAD), (0, 0)))
    W += 2 * PAD; cx += PAD
    body = Image.fromarray(a.astype('uint8'))
    fur = tuple(int(v) for v in np.array(im)[H - 70, im.width // 2, :3])
    dark = tuple(int(v * .82) for v in fur)
    pts = np.vstack([bez(*map(np.array, s)) for s in segs])
    tail = Image.new('RGBA', (W, H)); dr = ImageDraw.Draw(tail)
    for col, off in ((dark, 2), (fur, 0)):
        for i, (x, y) in enumerate(pts):
            r = tw / 2 * (1 - .35 * i / len(pts))
            dr.ellipse((x - r + off * .5, y - r + off, x + r + off * .5, y + r + off), fill=col + (255,))
    tail = tail.filter(ImageFilter.GaussianBlur(.6))
    er = int(rx * .26); ears = Image.new('RGBA', (W, H))
    for side in (-1, 1):
        ex, ey = cx + side * rx * .95, cy + 2
        g = Image.new('RGBA', (er * 2 + 2, er * 2 + 2)); gp = g.load()
        for y in range(g.height):
            for x in range(g.width):
                dx, dy = (x - er) / er, (y - er) / er
                if dx * dx + dy * dy <= 1:
                    l = max(0, min(1, ((x - er * .7) ** 2 + (y - er * .6) ** 2) ** .5 / (er * 1.6)))
                    c0, c1 = (247, 225, 198), (224, 192, 156)
                    gp[x, y] = tuple(int(c0[i] + (c1[i] - c0[i]) * l) for i in range(3)) + (255,)
        ears.alpha_composite(g.filter(ImageFilter.GaussianBlur(.6)), (int(ex - er), int(ey - er)))
    out = Image.new('RGBA', (W, H)); out.alpha_composite(tail); out.alpha_composite(ears); out.alpha_composite(body)
    out.save(A + f'{name}-blank.webp', 'WEBP', quality=92, method=6)
