# Plush-style food (soft dome shading) pixelated the same way as Mochi.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, sys
A = os.path.join(HERE, '..', '..', 'assets') + os.sep
S = 480
def mask(draw_fn):
    m = Image.new('L', (S, S), 0); draw_fn(ImageDraw.Draw(m)); return m
def plush(m, base, shade, lite):
    h = np.array(m.filter(ImageFilter.GaussianBlur(S * .06))).astype(float) / 255
    gy, gx = np.gradient(h)
    light = np.clip(.42 - (gx * -1 + gy * -1.3) * S * .09 + h * .45, 0, 1.1)[..., None]
    b, s_, l = (np.array(c, float) for c in (base, shade, lite))
    rgb = np.where(light < .55, s_ + (b - s_) * (light / .55), b + (l - b) * np.clip((light - .55) / .55, 0, 1))
    a = np.dstack([np.clip(rgb, 0, 255), np.array(m)]).astype('uint8')
    return Image.fromarray(a, 'RGBA')
def banana():
    def f(d):
        d.ellipse((30, 40, 470, 470), fill=255)
        d.ellipse((100, -120, 470, 290), fill=0)
    m = mask(f).rotate(-8)
    m = m.filter(ImageFilter.GaussianBlur(3)).point(lambda v: 255 if v > 128 else 0)
    im = plush(m, (246, 211, 92), (214, 162, 52), (255, 240, 160))
    a = np.array(m) > 0; ys, xs = np.where(a)
    L = xs < S * .4; R = xs > S * .6
    lx, ly = xs[L][ys[L].argmin()], ys[L].min(); rx, ry = xs[R][ys[R].argmin()], ys[R].min()
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((lx - 4, ly - 34, lx + 34, ly + 26), 12, fill=(124, 94, 56, 255))   # stem
    d.ellipse((rx - 22, ry - 6, rx + 14, ry + 30), fill=(112, 84, 50, 255))                  # tip
    return im
def strawberry():
    def f(d):
        d.ellipse((70, 110, 410, 380), fill=255)
        d.polygon([(90, 280), (390, 280), (240, 460)], fill=255)
    m = mask(f).filter(ImageFilter.GaussianBlur(28)).point(lambda v: 255 if v > 128 else 0)
    im = plush(m, (238, 92, 90), (196, 58, 62), (255, 160, 150))
    d = ImageDraw.Draw(im)
    for x, y in [(160, 220), (240, 200), (320, 220), (190, 290), (290, 290), (240, 360), (130, 300), (350, 300)]:
        d.ellipse((x - 9, y - 12, x + 9, y + 12), fill=(255, 226, 150, 255))
    lm = mask(lambda d: [d.ellipse((240 - 140 + i * 70, 85, 240 - 40 + i * 70, 165), fill=255) for i in range(3)] + [d.rounded_rectangle((225, 20, 255, 110), 14, fill=255)])
    leaf = plush(lm, (122, 184, 98), (84, 142, 70), (176, 220, 140))
    im.alpha_composite(leaf)
    return im
from sprite import sprite
if __name__ == '__main__':
    for name, fn in (('banana', banana), ('strawberry', strawberry)):
        big = fn()
        out = sprite(big.resize((144, 144), Image.LANCZOS), n=12, b=3)
        out.save(A + f'food-{name}.webp', 'WEBP', lossless=True, method=6)
        c = Image.new('RGB', out.size, (255, 249, 232)); c.paste(out, (0, 0), out); c.resize((288, 288), Image.NEAREST).save(f'food-{name}.png')
