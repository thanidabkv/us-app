# Apple, rice ball, milk, cookie in the same plush pixel style as Mochi.
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
A = os.path.join(HERE, '..', '..', 'assets') + os.sep
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from food import mask, plush, S, A
from sprite import sprite
def apple():
    m = mask(lambda d: (d.ellipse((60, 120, 270, 430), fill=255), d.ellipse((210, 120, 420, 430), fill=255), d.ellipse((90, 180, 390, 450), fill=255)))
    m = m.filter(ImageFilter.GaussianBlur(14)).point(lambda v: 255 if v > 128 else 0)
    im = plush(m, (226, 82, 76), (180, 50, 54), (255, 150, 140))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((228, 60, 256, 160), 12, fill=(122, 88, 56, 255))
    leaf = plush(mask(lambda d: d.ellipse((260, 70, 380, 140), fill=255)).rotate(-20, center=(260, 105)), (122, 184, 98), (84, 142, 70), (176, 220, 140))
    im.alpha_composite(leaf); return im
def riceball():
    m = mask(lambda d: d.polygon([(240, 50), (440, 420), (40, 420)], fill=255))
    m = m.filter(ImageFilter.GaussianBlur(40)).point(lambda v: 255 if v > 110 else 0)
    im = plush(m, (242, 232, 212), (204, 188, 162), (252, 248, 238))
    nori = mask(lambda d: d.rounded_rectangle((160, 290, 320, 440), 18, fill=255))
    nori = Image.fromarray((np.array(nori) * (np.array(m) > 0)).astype('uint8'))
    im.alpha_composite(plush(nori, (52, 74, 62), (30, 46, 38), (84, 110, 92)))
    return im
def milk():
    m = mask(lambda d: (d.rounded_rectangle((130, 170, 350, 450), 30, fill=255), d.polygon([(130, 190), (175, 90), (305, 90), (350, 190)], fill=255), d.rounded_rectangle((185, 40, 295, 110), 16, fill=255)))
    im = plush(m, (248, 246, 240), (210, 206, 198), (255, 255, 255))
    lab = mask(lambda d: d.rounded_rectangle((150, 250, 330, 380), 22, fill=255))
    im.alpha_composite(plush(lab, (132, 182, 224), (94, 146, 196), (176, 214, 240)))
    cap = mask(lambda d: d.rounded_rectangle((180, 30, 300, 90), 16, fill=255))
    im.alpha_composite(plush(cap, (132, 182, 224), (94, 146, 196), (176, 214, 240)))
    return im
def cookie():
    m = mask(lambda d: d.ellipse((50, 60, 430, 440), fill=255))
    im = plush(m, (222, 168, 100), (184, 128, 70), (244, 204, 140))
    d = ImageDraw.Draw(im)
    for x, y, r in [(170, 170, 30), (300, 150, 26), (330, 280, 32), (200, 300, 30), (130, 250, 22), (260, 360, 24), (250, 230, 18)]:
        d.ellipse((x - r, y - r, x + r, y + r), fill=(108, 66, 42, 255))
        d.ellipse((x - r * .6, y - r * .7, x, y - r * .1), fill=(140, 92, 60, 255))
    return im
for name, fn in (('apple', apple), ('riceball', riceball), ('milk', milk), ('cookie', cookie)):
    out = sprite(fn().resize((144, 144), Image.LANCZOS), n=12, b=3)
    out.save(A + f'food-{name}.webp', 'WEBP', lossless=True, method=6)
    c = Image.new('RGB', out.size, (255, 249, 232)); c.paste(out, (0, 0), out); c.resize((288, 288), Image.NEAREST).save(f'food-{name}.png')

def gift():
    # robin's-egg blue gift box with a white satin ribbon and bow
    box = mask(lambda d: d.rounded_rectangle((80, 210, 400, 450), 26, fill=255))
    lid = mask(lambda d: d.rounded_rectangle((60, 160, 420, 250), 24, fill=255))
    im = plush(box, (129, 216, 208), (88, 176, 168), (178, 236, 230))
    im.alpha_composite(plush(lid, (138, 222, 214), (92, 180, 172), (188, 240, 234)))
    W_ = (248, 248, 244); Sh = (190, 198, 196); L_ = (255, 255, 255)
    band = mask(lambda d: (d.rectangle((215, 160, 265, 450), fill=255)))
    im.alpha_composite(plush(band, W_, Sh, L_))
    bow = mask(lambda d: (d.ellipse((120, 70, 245, 175), fill=255), d.ellipse((235, 70, 360, 175), fill=255)))
    hole = mask(lambda d: (d.ellipse((160, 105, 225, 150), fill=255), d.ellipse((255, 105, 320, 150), fill=255)))
    bow = Image.fromarray(((np.array(bow) > 0) & (np.array(hole) == 0)).astype('uint8') * 255)
    im.alpha_composite(plush(bow, W_, Sh, L_))
    im.alpha_composite(plush(mask(lambda d: d.ellipse((212, 120, 268, 176), fill=255)), W_, Sh, L_))
    return im

if __name__ == '__main__':
    out = sprite(gift().resize((144, 144), Image.LANCZOS), n=12, b=3)
    out.save(A + 'food-gift.webp', 'WEBP', lossless=True, method=6)
    c = Image.new('RGB', out.size, (255, 255, 255)); c.paste(out, (0, 0), out); c.resize((288, 288), Image.NEAREST).save('food-gift.png')
