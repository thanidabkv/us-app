# Sprite style in Mochi's own plush colours: few flat tones picked from the picture, outline, small pixels.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from PIL import Image, ImageFilter, ImageOps
import numpy as np
A = os.path.join(HERE, '..', '..', 'assets') + os.sep
OUT = (110, 70, 48)
def sprite(im, n=12, b=3):
    W, H = im.size
    s = im.resize((W // b, H // b), Image.BOX)
    on = np.array(s)[..., 3] > 110
    flat = Image.new('RGB', s.size, (0, 0, 0)); flat.paste(s, (0, 0), Image.fromarray((on * 255).astype('uint8')))
    q = flat.quantize(colors=n + 1, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal = np.array(q.getpalette()[:3 * (n + 1)]).reshape(-1, 3)
    idx = np.array(q).astype(int) + 1; idx[~on] = 0
    idx = np.array(Image.fromarray(idx.astype('uint8')).filter(ImageFilter.ModeFilter(3))).astype(int)
    hole = on & (idx == 0); idx[hole] = (np.array(q).astype(int) + 1)[hole]; idx[~on] = 0
    table = np.vstack([[0, 0, 0], pal]).astype('uint8')
    pad = np.pad(on, 1)
    edge = (pad[:-2, 1:-1] | pad[2:, 1:-1] | pad[1:-1, :-2] | pad[1:-1, 2:]) & ~on
    o = np.zeros((*on.shape, 4), 'uint8'); o[..., :3] = table[idx]; o[on, 3] = 255
    out = Image.fromarray(o)
    return out.resize((out.width * b, out.height * b), Image.NEAREST)
def save(name, out):
    out.save(A + f'{name}-px.webp', 'WEBP', lossless=True, method=6)
    c = Image.new('RGB', out.size, (255, 249, 232)); c.paste(out, (0, 0), out); c.save(f'{name}-sprite.png')
if __name__ == "__main__":
    for nm in ('mochi', 'mochi2'):
        save(nm, sprite(Image.open(A + f'{nm}-blank.webp').convert('RGBA')))
    def darker(im):
        a = np.array(im).astype(float); rgb = a[..., :3]
        lum = rgb[..., 0] * .299 + rgb[..., 1] * .587 + rgb[..., 2] * .114
        fur = np.clip((205 - lum) / 30, 0, 1)[..., None]
        a[..., :3] = rgb * (1 - fur) + rgb * np.array([.78, .74, .76]) * fur
        return Image.fromarray(a.astype('uint8'))
    src = Image.open(A + 'mochi-blank.webp').convert('RGBA'); W, H = src.size; P = 50
    L = ImageOps.expand(src, P).rotate(-9, Image.BICUBIC)
    R = ImageOps.expand(ImageOps.mirror(darker(src)), P).rotate(9, Image.BICUBIC)
    cw, ch = 220 + W + 10, H + 30
    o = Image.new('RGBA', (cw + 2 * P, ch + 2 * P)); o.alpha_composite(R, (220, 10)); o.alpha_composite(L, (0, 10))
    save('hug2', sprite(o.crop((P, P, P + cw, P + ch)), n=16))
