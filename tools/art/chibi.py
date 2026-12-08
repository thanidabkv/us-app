import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
A = os.path.join(HERE, '..', '..', 'assets') + os.sep
from PIL import Image
import numpy as np
# name, neck row, body height factor, body width factor
for name, neck, k, kw in (('mochi', 250, .55, .78), ('mochi2', 215, .55, .78)):
    im = Image.open(os.path.join(HERE, 'src', f'{name}-blank.png')).convert('RGBA'); W, H = im.size
    head = im.crop((0, 0, W, neck + 2))
    a = np.array(head); fade = np.ones(a.shape[0]); fade[-8:] = np.linspace(1, 0, 8)
    a[..., 3] = (a[..., 3] * fade[:, None]).astype('uint8'); head = Image.fromarray(a)
    body = im.crop((0, neck - 12, W, H)); bh = round(body.height * k); bw = round(W * kw)
    body = body.resize((bw, bh), Image.LANCZOS)
    top = neck - 16
    out = Image.new('RGBA', (W, top + bh), (0, 0, 0, 0))
    out.alpha_composite(body, ((W - bw) // 2, top))
    out.alpha_composite(head, (0, 0))
    al = np.array(out); al[..., 3] = np.where(al[..., 3] < 50, 0, al[..., 3]); out = Image.fromarray(al).crop(Image.fromarray(al).getbbox())
    out.save(A + f'{name}-blank.webp', 'WEBP', quality=92, method=6)
    out.save(f'{name}-chibi.png'); print(name, out.size, out.getbbox())
