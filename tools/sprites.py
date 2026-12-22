"""Slice the supplied sprite sheets into packed atlases (one image per category, CSS background-position at runtime)."""
import json, numpy as np
from PIL import Image
import scipy.ndimage as ndi
S = 'assets/src/'

def runs(mask, gap):
    """[(a,b)] bands of True separated by >=gap False"""
    idx = np.nonzero(mask)[0]; out = []
    if not len(idx): return out
    a = p = idx[0]
    for i in idx[1:]:
        if i - p > gap: out.append((a, p + 1)); a = i
        p = i
    out.append((a, p + 1)); return out

def cells(im, rgap, cgap, thr=238, minpx=6):
    a = np.array(im.convert('RGB')); nw = a.min(2) < thr
    out = []
    for r0, r1 in runs(nw.sum(1) > minpx, rgap):
        band = nw[r0:r1]
        for c0, c1 in runs(band.sum(0) > 1, cgap):
            out.append((c0, r0, c1, r1))
    return out

def clean(im, box, pad=2):
    """crop + remove the connected white background + keep only the main sprite (drops neighbour fragments)"""
    x0, y0, x1, y1 = box
    c = im.crop((max(0, x0 - pad), max(0, y0 - pad), x1 + pad, y1 + pad)).convert('RGB'); a = np.array(c).astype(float)
    bg = a.min(2) >= 236
    lab, n = ndi.label(bg); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgc = np.isin(lab, list(edge))
    fg = ~bgc
    # enclosed flat-white floor patches (inside rope loops etc.): flat = almost no variation, so shaded white objects survive
    l3, n3 = ndi.label(a.min(2) >= 242)
    for i in range(1, n3 + 1):
        m = l3 == i
        if m.sum() > 300 and a[m].std() < 3.5: fg &= ~m
    # fill tiny holes, keep the biggest blob plus anything close to it (satellite panels, ropes)
    l2, n2 = ndi.label(ndi.binary_dilation(fg, iterations=6))
    if n2 > 1:
        sz = ndi.sum(fg, l2, range(1, n2 + 1)); keep = int(np.argmax(sz)) + 1; fg &= (l2 == keep)
    al = ndi.gaussian_filter(fg.astype(float), 0.9)
    al = np.clip((al - 0.3) / 0.5, 0, 1)
    rgba = np.dstack([a, al * 255]).astype(np.uint8)
    im2 = Image.fromarray(rgba, 'RGBA'); bb = im2.getbbox()
    return im2.crop(bb) if bb else im2

def tile(im, box):
    x0, y0, x1, y1 = box; c = im.crop((x0, y0, x1, y1)).convert('RGB'); a = np.array(c).astype(float)
    bg = a.min(2) >= 246; lab, n = ndi.label(bg)
    corner = set(lab[[0, 0, -1, -1], [0, -1, 0, -1]]) - {0}
    m = np.isin(lab, list(corner)); al = 1 - ndi.gaussian_filter(m.astype(float), 0.8)
    return Image.fromarray(np.dstack([a, np.clip(al * 1.15, 0, 1) * 255]).astype(np.uint8), 'RGBA')

def pack(sprs, cell, cols, path, tight=True):
    rows = -(-len(sprs) // cols); at = Image.new('RGBA', (cols * cell, rows * cell), (0, 0, 0, 0))
    for i, s in enumerate(sprs):
        w, h = s.size; k = min((cell - 8) / w, (cell - 8) / h); s2 = s.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
        at.paste(s2, ((i % cols) * cell + (cell - s2.size[0]) // 2, (i // cols) * cell + cell - 4 - s2.size[1]), s2)
    at.save(path, optimize=True); return rows

man = {}
def grid(name, rgap, cgap, **kw):
    im = Image.open(S + name + '.jpg'); return im, cells(im, rgap, cgap, **kw)

# iso assets: 54-sheet, apartments, misc, cars ------------------------------------------------
sp = []; src = []
for nm, rg, cg in [('assets54', 6, 6), ('apts', 6, 6), ('misc', 6, 6), ('cars', 6, 6)]:
    im, cs = grid(nm, rg, cg, thr=225); print(nm, len(cs)); src.append((nm, len(cs)))
    sp += [clean(im, b) for b in cs]
man['assets'] = {'cell': 160, 'cols': 10, 'rows': pack(sp, 160, 10, 'assets/atlas_assets.png'), 'n': len(sp), 'src': src}
# art ------------------------------------------------------------------------------------------
sp = []
for nm in ('art1', 'art2'):
    im, cs = grid(nm, 6, 6, thr=225); print(nm, len(cs)); sp += [clean(im, b) for b in cs]
man['art'] = {'cell': 160, 'cols': 10, 'rows': pack(sp, 160, 10, 'assets/atlas_art.png'), 'n': len(sp)}
# pets: 25 rounded tiles per sheet -------------------------------------------------------------
for nm in ('dogs', 'cats', 'wildA', 'wildB', 'wildC', 'tigers'):
    im, cs = grid(nm, 14, 14, thr=244); print(nm, len(cs))
    t = [tile(im, b).resize((112, 112), Image.LANCZOS) for b in cs]
    man[nm] = {'cell': 112, 'cols': 5, 'rows': pack(t, 112, 5, f'assets/atlas_{nm}.png'), 'n': len(t)}
json.dump(man, open('assets/atlas.json', 'w'))
