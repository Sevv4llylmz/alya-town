"""Cut the picture sheets in ../yeni_oyun_gorselleri into single sprites and make the backgrounds.

  python tools/prepare_assets.py   ->  public/assets/{sprite folders, bg}, src/sprites.json (sizes)
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT.parent / 'yeni_oyun_gorselleri'
OLD = ROOT.parent / 'dream-house' / 'public' / 'assets'
OUT = ROOT / 'public' / 'assets'
MAXH = 640

# sheet -> (folder, names in reading order, columns)
SHEETS = {
    'alya-duygular': ('alya', ['happy', 'sad', 'angry', 'tired', 'hungry', 'thirsty', 'scared', 'hot', 'cold'], 3),
    'teacher-duygular': ('teacher', ['happy', 'sad', 'angry', 'tired', 'hungry', 'thirsty', 'scared', 'hot', 'cold'], 3),
    'zamir-i-you': ('alya', ['i', 'you', 'idle'], 3),
    'hayvanlar': ('animal', ['elephant', 'rat', 'lizard', 'frog', 'spider', 'duck', 'dog'], 4),
    'hayvan-pozlar': ('pose', ['lizard', 'lizard-peek', 'rat-sit', 'rat-crouch', 'frog-sit', 'frog-peek', 'spider', 'spider-hang'], 4),
    'esya-yer': ('obj', ['handbag', 'backpack', 'pencil-case', 'book', 'table', 'bag'], 3),
}
SINGLES = {'zamir-he': 'he', 'zamir-she': 'she', 'zamir-it': 'it', 'zamir-we': 'we', 'zamir-you-cogul': 'you-all', 'zamir-they': 'they'}
BGS = ['harita', 'kutuphane', 'tiyatro', 'oyun-parki', 'hayvan-parki', 'sirk']
sizes = {}


def rgba(name):
    for ext in ('webp', 'png', 'jpg'):
        p = SRC / f'{name}.{ext}'
        if p.exists():
            return Image.open(p).convert('RGBA')
    raise FileNotFoundError(name)


def save(img, folder, name):
    img = img.crop(img.getbbox())
    if img.height > MAXH:
        img = img.resize((round(img.width * MAXH / img.height), MAXH), Image.LANCZOS)
    (OUT / folder).mkdir(parents=True, exist_ok=True)
    img.save(OUT / folder / f'{name}.webp', quality=88, method=6)
    sizes.setdefault(folder, {})[name] = [img.width, img.height]


def cut(sheet, folder, names, cols):
    im = rgba(sheet)
    a = np.array(im)[:, :, 3] > 24
    # join tears, sweat drops and the spider's thread with their owner
    lab, n = ndimage.label(a)
    areas = ndimage.sum(a, lab, range(1, n + 1))
    big = sorted(range(n), key=lambda i: -areas[i])[: len(names)]
    if len(big) < len(names) or areas[big[-1]] < 0.2 * areas[big[0]] / 3:
        raise SystemExit(f'{sheet}: found {n} pieces, the {len(names)} biggest do not look like whole pictures')
    objs = ndimage.find_objects(lab)
    # small pieces (tears, sweat drops, the spider's thread) go to the nearest big picture
    owner = {i: i for i in big}
    for i in range(n):
        if i in owner:
            continue
        sy, sx = objs[i]
        cy, cx = (sy.start + sy.stop) / 2, (sx.start + sx.stop) / 2
        def dist(j):
            by, bx = objs[j]
            dy = max(by.start - cy, 0, cy - by.stop)
            dx = max(bx.start - cx, 0, cx - bx.stop)
            return dy * dy + dx * dx
        owner[i] = min(big, key=dist)
    group = np.zeros_like(lab)
    for i, o in owner.items():
        group[lab == i + 1] = o + 1
    boxes = []
    for o in big:
        ys, xs = np.nonzero(group == o + 1)
        boxes.append(((slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)), o))
    # reading order: rows by centre y, then x
    boxes.sort(key=lambda b: (b[0][0].start + b[0][0].stop) / 2)
    rows = [boxes[k:k + cols] for k in range(0, len(boxes), cols)]
    order = [b for r in rows for b in sorted(r, key=lambda b: b[0][1].start)]
    lab = group
    arr = np.array(im)
    for (sl, i), name in zip(order, names):
        piece = arr[sl].copy()
        piece[..., 3] = np.where(lab[sl] == i + 1, piece[..., 3], 0)
        save(Image.fromarray(piece), folder, name)


def main():
    for sheet, (folder, names, cols) in SHEETS.items():
        cut(sheet, folder, names, cols)
    for sheet, name in SINGLES.items():
        save(rgba(sheet), 'scene', name)
    # the kitten, the teacher's talking pose and the volleyball kids come from Dream House
    # (renamed where the new sheets already have that name, e.g. the new "happy" feelings)
    old = {'cat/sit': 'cat/sit', 'cat/sleep': 'cat/sleep', 'cat/crouch': 'cat/crouch', 'cat/walk': 'cat/walk', 'cat/jump': 'cat/jump', 'teacher/talk': 'teacher/talk', 'teacher/happy': 'teacher/clap', 'teacher/point': 'teacher/point', 'alya/wave': 'alya/wave', 'alya/happy': 'alya/jump', 'alya/think': 'alya/think', 'obj/clock': 'obj/clock', 'obj/board': 'obj/board', 'obj/kite': 'obj/kite', 'obj/tablet': 'obj/tablet', 'obj/box': 'obj/box'}
    for src, dst in old.items():
        save(Image.open(OLD / f'{src}.webp').convert('RGBA'), *dst.split('/'))
    (OUT / 'bg').mkdir(parents=True, exist_ok=True)
    for b in BGS:
        for o, size in (('yatay', (1600, 900)), ('dikey', (900, 1600))):
            im = rgba(f'{b}-{o}').convert('RGB')
            im = im.resize(size, Image.LANCZOS)
            im.save(OUT / 'bg' / f'{b}-{o}.webp', quality=84, method=6)
    (ROOT / 'src' / 'sprites.json').write_text(json.dumps(sizes, indent=1))
    print('sprites', sum(len(v) for v in sizes.values()))


if __name__ == '__main__':
    main()
