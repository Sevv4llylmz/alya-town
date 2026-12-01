"""Letter templates for the handwriting board (point clouds for the $P recognizer).

Each lowercase letter is drawn with several Windows fonts (print and handwriting styles), thinned to a
one-pixel skeleton and turned into 40 evenly spread points. The game compares the child's strokes with
these clouds, on the device, nothing is sent anywhere.
Usage: python tools/make_letters.py  ->  src/write/letters.json
"""
import json, string, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ['arial.ttf', 'comic.ttf', 'segoepr.ttf', 'Inkfree.ttf', 'GOTHIC.TTF', 'calibri.ttf', 'verdana.ttf', 'tahoma.ttf', 'trebuc.ttf', 'Candara.ttf', 'corbel.ttf', 'ebrima.ttf']
N = 40


def thin(img):
    """Zhang-Suen thinning on a boolean array."""
    a = img.copy().astype(np.uint8)
    changed = True
    while changed:
        changed = False
        for step in (0, 1):
            p = np.pad(a, 1)
            P2, P3, P4, P5 = p[:-2, 1:-1], p[:-2, 2:], p[1:-1, 2:], p[2:, 2:]
            P6, P7, P8, P9 = p[2:, 1:-1], p[2:, :-2], p[1:-1, :-2], p[:-2, :-2]
            nb = [P2, P3, P4, P5, P6, P7, P8, P9]
            B = sum(n.astype(int) for n in nb)
            seq = nb + [P2]
            A = sum(((seq[i] == 0) & (seq[i + 1] == 1)).astype(int) for i in range(8))
            if step == 0:
                c = (P2 * P4 * P6 == 0) & (P4 * P6 * P8 == 0)
            else:
                c = (P2 * P4 * P8 == 0) & (P2 * P6 * P8 == 0)
            m = (a == 1) & (B >= 2) & (B <= 6) & (A == 1) & c
            if m.any():
                a[m] = 0
                changed = True
    return a.astype(bool)


def spread(pts, n):
    """n points spread evenly over the skeleton (farthest point sampling)."""
    pts = np.array(pts, float)
    chosen = [pts[np.argmin(pts[:, 0] + pts[:, 1])]]
    d = np.linalg.norm(pts - chosen[0], axis=1)
    for _ in range(n - 1):
        i = int(np.argmax(d))
        chosen.append(pts[i])
        d = np.minimum(d, np.linalg.norm(pts - pts[i], axis=1))
    return np.array(chosen)


def letter_cloud(ch, font_path):
    f = ImageFont.truetype(font_path, 120)
    im = Image.new('L', (220, 220), 0)
    ImageDraw.Draw(im).text((50, 20), ch, font=f, fill=255)
    a = np.array(im) > 110
    if a.sum() < 30:
        return None
    sk = thin(a)
    ys, xs = np.nonzero(sk)
    if len(xs) < N:
        return None
    pts = spread(list(zip(xs, ys)), N)
    return [[round(float(x), 1), round(float(y), 1)] for x, y in pts]


def main():
    out = {}
    # small and capital letters both count: a word may start with a capital
    for ch in string.ascii_lowercase:
        out[ch] = []
        for form in (ch, ch.upper()):
            for fp in FONTS:
                path = Path('C:/Windows/Fonts') / fp
                if not path.exists():
                    continue
                c = letter_cloud(form, str(path))
                if c:
                    out[ch].append(c)
    dest = ROOT / 'src' / 'write' / 'letters.json'
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(out, separators=(',', ':')))
    print('letters', len(out), 'templates', sum(len(v) for v in out.values()), dest.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
