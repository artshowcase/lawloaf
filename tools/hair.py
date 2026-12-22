#!/usr/bin/env python3
"""Slice the two 5x5 hair grids into 50 sprites, strip the placeholder head, fit to the game's head.
Output: assets/hair.json  {id:{name,gender,sheet,gridIndex,ox,oy,sc,fill:dataURI,line:dataURI,hi:dataURI|null}}
Canvas: 504x618 = game avatar 420x515 plus 10% padding each side (hair that spills past the head stays visible)."""
import json, base64, io, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

A = 'assets/'
GW, GH = 420, 515
PADX, PADY = 42, 52
OW, OH = GW + 2 * PADX, GH + 2 * PADY
KY = 1.07  # sheet head is a little squatter than the game's tall head; stretch hair vertically from the chin
CHIN_Y, CX = 423, 210  # game face-interior chin tip

# real cell bounds found from ink gaps (not equal cells)
S1 = dict(file='image2.jpeg', cols=[(43,180),(222,401),(440,585),(640,783),(835,989)],
          rows=[(30,191),(227,389),(424,589),(621,784),(820,980)])
S2 = dict(file='image3.jpeg', cols=[(34,188),(235,378),(435,589),(646,779),(833,992)],
          rows=[(25,224),(224,428),(428,650),(619,812),(812,1000)])

# gender assignment (user's reading), gridIndex 0..24 row by row
NAMES1 = ["Short Spiky","Side Part","Messy Fringe","Slick Back","Short Crop","Wolf Cut","Twin Tails","Classic Bob","Long Straight","High Ponytail","Messy Bun","Wavy Shoulder","Twin Braids","Curtain Bangs","Shaggy Medium","Pixie Cut","Long Wavy","Half-Up Bun","Low Ponytail","Side Undercut","Crown Braid","Braided Bun","Hime Cut","Wild Spiky","Natural Curls"]
G1 = {1:'m',2:'m',3:'m',4:'m',5:'m',15:'m',20:'m',24:'m',7:'f',8:'f',9:'f',10:'f',11:'f',12:'f',13:'f',14:'f',16:'f',17:'f',18:'f',21:'f',23:'f',6:'b',19:'b',22:'b',25:'b'}
NAMES2 = {(1,1):("Pompadour Quiff",'m'),(1,2):("Top Knot Undercut",'m'),(2,3):("Short Locs Fade",'m'),(3,4):("Shaggy Mullet",'m'),(3,5):("Mohawk Spikes",'m'),(4,4):("Swept Short",'m'),(5,4):("Faux Hawk",'m'),
 (1,3):("Long High Ponytail",'f'),(1,5):("Asymmetric Bob",'f'),(2,1):("Ringlet Curls",'f'),(2,2):("Long Side Sweep",'f'),(2,4):("Cornrow Braids",'f'),(2,5):("Afro Puffs",'f'),(3,1):("Ribbon Double Buns",'f'),(3,2):("Low Chignon",'f'),(3,3):("Long Side Braid",'f'),(4,2):("Braided Updo",'f'),(5,1):("Braided Side Updo",'f'),(5,2):("Side Braid Layered",'f'),(5,5):("Ribbon Buns Short",'f'),
 (1,4):("Bowl Cut",'b'),(4,1):("Short Curly",'b'),(4,3):("Long Locs",'b'),(4,5):("Locs Half-Up",'b'),(5,3):("Layered Shag",'b')}


def _skull():
    a = json.load(open(A + 'av_old.json'))['skin'][3]
    return np.array(Image.open(io.BytesIO(base64.b64decode(a.split(',', 1)[1]))).convert('RGBA'))[..., 3] > 128
SKULL = _skull()


def load(f):
    return np.array(Image.open(A + f).convert('RGB')).astype(np.float32)


def cell(sheet, r, c, img):
    x0, x1 = sheet['cols'][c]; y0, y1 = sheet['rows'][r]
    if sheet is S2 and (r, c) == (3, 2): y0 = 646  # the braid above hangs into this cell
    # pad a little but never into a neighbour's ink: neighbours are separated by gaps, 6px pad is safe
    return img[max(0, y0 - 6):y1 + 6, max(0, x0 - 6):x1 + 6], (x0 - 6, y0 - 6)


def whiteness(rgb):
    return rgb.min(2) > 238


def find_face(rgb):
    """Enclosed white blob = face interior. Returns mask or None."""
    ink = ~whiteness(rgb)
    ink = ndi.binary_dilation(ink, iterations=1)  # close hairline gaps
    white = ~ink
    lab, n = ndi.label(white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    best, ba = None, 0
    h, w = white.shape
    for i in range(1, n + 1):
        if i in border: continue
        m = lab == i
        a = m.sum()
        ys, xs = np.nonzero(m)
        # face is big and near the horizontal centre
        if a > ba and abs(xs.mean() - w / 2) < w * 0.25:
            best, ba = m, a
    if best is None: return None
    return ndi.binary_dilation(best, iterations=1)


def width_profile(mask, chin_y, hs):
    out = []
    for h in hs:
        y = int(chin_y - h)
        if y < 0 or y >= mask.shape[0]: out.append(np.nan); continue
        xs = np.nonzero(mask[y])[0]
        out.append((xs.max() - xs.min()) if len(xs) else np.nan)
    return np.array(out, dtype=np.float32)


# game face interior (pink region enclosed by the jaw V), same definition as the sheet's white face blob
sk = np.array(Image.open(A + 'skin0.png').convert('RGBA')).astype(int)
_pink = ndi.binary_erosion((sk[..., 3] > 128) & (sk[..., :3].mean(2) >= 140), iterations=1)
_lab, _ = ndi.label(_pink)
game_sil = _lab == _lab[250, 210]
HS = np.arange(10, 120, 6)
game_prof = width_profile(game_sil, CHIN_Y, HS)


def fit_transform(face):
    """scale & offset sending the sheet face onto the game's face (chin tip + jaw width profile)."""
    ys, xs = np.nonzero(face)
    chin_y = ys.max()
    cx = xs[ys > chin_y - 6].mean()
    best = (1e9, 1.6)
    for s in np.arange(1.5, 4.2, 0.01):
        sp = width_profile(face, chin_y, (HS / s).astype(int))  # sheet widths at game heights
        e = np.nanmean(np.abs(sp * s - game_prof))
        if e < best[0]: best = (e, s)
    return best[1], cx, chin_y, best[0]


def classify(rgb_big):
    """In the game frame. Returns soft, nonwhite, thin-stroke mask, fill pixels, fill labels, n.
    Thick dark areas (locs, puffs) are fill, only thin dark lines are strokes."""
    mn = rgb_big.min(2)
    lum = rgb_big.mean(2)
    soft = np.clip((250 - mn) / 14.0, 0, 1)
    nonwhite = soft > 0.35
    dark = (lum < 150) & nonwhite
    thick = ndi.binary_opening(dark, structure=np.ones((5, 5)))
    thick = ndi.binary_dilation(thick, iterations=1) & dark
    stroke = dark & ~thick
    fillpix = nonwhite & ~ndi.binary_dilation(stroke, iterations=1)
    lab, n = ndi.label(fillpix)
    return soft, nonwhite, stroke, fillpix, lab, n


def head_zone(shape):
    """ears + neck/shoulders in the padded game frame. Regions mostly inside get deleted."""
    H, W = shape
    z = np.zeros((H, W), bool)
    def box(x0, y0, x1, y1): z[y0 + PADY:y1 + PADY, x0 + PADX:x1 + PADX] = True
    box(58, 205, 112, 330)     # left ear
    box(308, 205, 362, 330)    # right ear
    box(110, 412, 312, GH)     # neck + shoulders (below the jaw tip)
    return z


def process(cellrgb, idx, scale=None, ky=KY):
    face = find_face(cellrgb)
    if face is None: raise RuntimeError('no face ' + idx)
    s, cx, cy, err = fit_transform(face)
    if scale is not None and abs(s - scale) / scale > 0.03:
        s = scale
    sy = s * ky
    inv = (1 / s, 0, cx - (CX + PADX) / s, 0, 1 / sy, cy - (CHIN_Y + PADY) / sy)
    pil = Image.fromarray(cellrgb.astype(np.uint8))
    big = np.array(pil.transform((OW, OH), Image.AFFINE, inv, resample=Image.BICUBIC, fillcolor=(255, 255, 255))).astype(np.float32)
    soft, nonwhite, stroke, fillpix, lab, n = classify(big)
    zone = head_zone(soft.shape)
    area = ndi.sum(np.ones_like(lab), lab, index=np.arange(1, n + 1))
    inzone = ndi.sum(zone, lab, index=np.arange(1, n + 1))
    is_head = np.zeros(n + 1, bool)
    is_head[1:] = (inzone / np.maximum(area, 1)) > 0.5
    hair_fill = fillpix & ~is_head[lab]
    core = hair_fill & ~zone
    hair_stroke = stroke & ndi.binary_dilation(hair_fill, iterations=2)
    f_big = face_in_frame(face, inv, big.shape)
    base = hair_fill | (ndi.binary_dilation(hair_stroke, iterations=1) & nonwhite)
    base = ndi.binary_closing(base, iterations=3)
    w0 = base.sum(1) >= 50
    top0 = int(np.argmax(w0)) if w0.any() else None
    # scalp: rows across the skull dome between the hair's own left/right extents are hair
    _l, _n = ndi.label(base)
    main = (_l == (int(np.argmax(ndi.sum(base, _l, index=np.arange(1, _n + 1)))) + 1)) if _n else base
    for y in range(52 + PADY, 92 + PADY):
        xs = np.nonzero(main[y])[0]
        if len(xs) and xs.max() - xs.min() > 60: base[y, max(xs.min(), 84 + PADX):min(xs.max(), 336 + PADX) + 1] = True
    rows = np.nonzero(base.sum(1) > 40)[0]  # crown: cover the skull cap above the first hair rows (uses the game's own head shape)
    if len(rows):
        t = int(rows[0]) + 8 + CAPX.get(idx, 0); xs = np.nonzero(base[t])[0]
        cap = np.zeros(base.shape, bool); cap[PADY:PADY + GH, PADX:PADX + GW] = SKULL
        cap = ndi.binary_dilation(cap, iterations=4); cap[t:] = False
        cap[:, :xs.min()] = False; cap[:, xs.max() + 1:] = False
        base |= cap
    base = ndi.binary_erosion(base, iterations=1)  # drop the light anti-alias halo outside the outer line
    holes = ndi.binary_fill_holes(base) & ~base
    hl, hn = ndi.label(holes)
    if hn:
        hs = ndi.sum(holes, hl, index=np.arange(1, hn + 1))
        small = np.zeros(hn + 1, bool); small[1:] = hs < 500
        base |= small[hl]
    # face interior (below the dome) stays empty unless hair is really there
    lowface = f_big.copy(); lowface[:135 + PADY] = False
    base &= ~(lowface & ~ndi.binary_dilation(hair_stroke | hair_fill, iterations=1))
    # keep-out: nothing grows over the lower face, jaw outline or neck (those were the chin blobs and neck lines)
    K = np.zeros(base.shape, bool)
    K[285 + PADY:, :] = ndi.binary_dilation(f_big, iterations=1)[285 + PADY:, :]
    K[CHIN_Y - 8 + PADY:, 148 + PADX:272 + PADX] = True
    base &= ~K
    lab2, n2 = ndi.label(base)
    if n2:
        sizes = ndi.sum(base, lab2, index=np.arange(1, n2 + 1))
        big_i = int(np.argmax(sizes)) + 1
        dt = ndi.distance_transform_edt(lab2 != big_i)
        keep = np.zeros(n2 + 1, bool)
        for i in range(1, n2 + 1):
            if i == big_i: keep[i] = True; continue
            near = dt[lab2 == i].min() <= 14
            keep[i] = sizes[i - 1] >= 250 and (near or sizes[i - 1] >= sizes[big_i - 1] * 0.25)  # no floating crumbs
        base = keep[lab2]
    yy, xx = np.ogrid[-3:4, -3:4]; disk = (xx * xx + yy * yy) <= 9
    base = ndi.binary_opening(base, structure=disk)  # shave thin spurs and fringe
    lab3, n3 = ndi.label(base)
    if n3:
        sz = ndi.sum(base, lab3, index=np.arange(1, n3 + 1)); bi = int(np.argmax(sz)) + 1
        dt3 = ndi.distance_transform_edt(lab3 != bi)
        cy = ndi.center_of_mass(base, lab3, range(1, n3 + 1))
        # detached bits below the chin are neck-cut remnants, not hair
        base = np.isin(lab3, [i for i in range(1, n3 + 1) if i == bi or (sz[i - 1] >= 400 and dt3[lab3 == i].min() <= 14 and not (cy[i - 1][0] > CHIN_Y + PADY and sz[i - 1] < 4500))])
    # smooth, anti-aliased edge: blur then re-threshold with a soft ramp (no jagged pixels, no crumbs)
    # fill stops inside the outer ink line (erode), so no pale halo shows outside the outline on light hair
    g = ndi.gaussian_filter(ndi.binary_erosion(base, iterations=2).astype(np.float32), 2.0)
    fill_a = np.clip((g - 0.5) / 0.2, 0, 1)
    cap_a = np.clip((ndi.gaussian_filter(base.astype(np.float32), 1.2) - 0.45) / 0.2, 0, 1)
    lum = big.mean(2)
    med = float(np.median(lum[hair_fill])) if hair_fill.any() else 200.0
    rel = np.clip((med - lum - 14) / 70.0, 0, 1)
    inside = ndi.binary_dilation(base, iterations=1)
    line_a = np.clip(rel * inside * 1.25, 0, 1)
    line_a = np.where(hair_stroke | (rel > 0.25), line_a, 0)
    line_a = np.minimum(line_a, cap_a)
    line_a[K] = 0
    hi_a = None
    if med < 140:
        hi_a = np.clip((lum - med - 10) / 60.0, 0, 1) * (fill_a > 0.5)
    return fill_a, line_a, hi_a, (s, cx, cy, err, med, top0)


def process2(cellrgb, idx, scale):
    fa, la, ha, info = process(cellrgb, idx, scale, KY)
    t = info[5]
    target = 40 + PADY  # just above the skull dome (game y 48)
    if t is not None and t > target + 3:
        k = KY * min(1.25, (CHIN_Y + PADY - t) / (CHIN_Y + PADY - target))
        fa, la, ha, info = process(cellrgb, idx, scale, k)
    return fa, la, ha, info


def face_in_frame(face, inv, shape):
    pil = Image.fromarray((face * 255).astype(np.uint8))
    return np.array(pil.transform((shape[1], shape[0]), Image.AFFINE, inv, resample=Image.BILINEAR, fillcolor=0)) > 128


def png_alpha(a, color=0):
    """LA png: L constant, A = mask. Quantised alpha keeps files small."""
    a8 = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    im = Image.merge('LA', (Image.new('L', (a8.shape[1], a8.shape[0]), color), Image.fromarray(a8)))
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


def global_scale(sheets):
    ss = []
    for sheet, sid, img in sheets:
        for r in range(5):
            for c in range(5):
                cellrgb, _ = cell(sheet, r, c, img)
                f = find_face(cellrgb)
                if f is not None and f.sum() > 2000:
                    sc, _, _, e = fit_transform(f)
                    if e < 12: ss.append(sc)
    return float(np.median(ss))


CAPX = {'s28': 50, 's29': 40}  # cornrows: crown cap reaches further down
NOHI = {'s2_8', 's2_9', 's2_17', 's2_19'}  # braids/puffs/locs: the grey highlight reads as blotches


def main(preview=True, only=None):
    out = {}
    sheets = [(S1, 's1', load(S1['file'])), (S2, 's2', load(S2['file']))]
    prev = []
    SC = global_scale(sheets); print('global scale', SC)
    for sheet, sid, img in sheets:
        for r in range(5):
            for c in range(5):
                gi = r * 5 + c
                if sid == 's1':
                    nm = NAMES1[gi]; g = G1[gi + 1]
                else:
                    nm, g = NAMES2[(r + 1, c + 1)] if (r + 1, c + 1) in NAMES2 else (None, None)
                    if nm is None: raise SystemExit('unassigned sheet2 cell %d,%d' % (r + 1, c + 1))
                if only is not None and (sid, gi) not in only: continue
                cellrgb, _ = cell(sheet, r, c, img)
                try:
                    fa, la, ha, info = process2(cellrgb, f'{sid}{gi}', SC)
                except Exception as e:
                    print('FAIL', sid, gi, nm, e); continue
                hid = f'{sid}_{gi}'
                if hid in NOHI: ha = None
                out[hid] = dict(id=hid, name=nm, g=g, sheet=sid, gridIndex=gi, ox=0, oy=0, sc=1,
                                fill=png_alpha(fa), line=png_alpha(la), hi=png_alpha(ha, 255) if ha is not None else None)
                prev.append((hid, fa, la, ha))
                print(hid, nm, g, 'scale %.2f err %.1f med %.0f' % (info[0], info[3], info[4]))
    json.dump(out, open(A + 'hair.json', 'w'))
    if preview: contact(prev)
    return out


def contact(prev):
    """contact sheet: each sprite over the base head on checker / magenta / skin, 1x (504x618 scaled 0.5)."""
    skin = Image.open(A + 'skin0.png').convert('RGBA')
    bgs = []
    cw, chh = OW // 2, OH // 2
    def mk(kind):
        im = Image.new('RGBA', (OW, OH), (255, 255, 255, 255))
        if kind == 'check':
            a = np.indices((OH, OW)).sum(0) // 12 % 2
            arr = np.where(a[..., None] == 0, 205, 245).astype(np.uint8)
            im = Image.fromarray(np.dstack([arr, arr, arr, np.full((OH, OW), 255, np.uint8)]))
        elif kind == 'magenta': im = Image.new('RGBA', (OW, OH), (255, 0, 255, 255))
        elif kind == 'skin': im = Image.new('RGBA', (OW, OH), (60, 70, 100, 255))
        return im
    cols = 10
    rows_ = (len(prev) + cols - 1) // cols
    for kind in ('check', 'magenta', 'skin'):
        sheet = Image.new('RGB', (cols * cw, rows_ * chh), (30, 30, 30))
        for i, (hid, fa, la, ha) in enumerate(prev):
            im = mk(kind)
            im.alpha_composite(skin, (PADX, PADY))
            col = Image.new('RGBA', (OW, OH), (150, 110, 60, 255))
            m = Image.fromarray((fa * 255).astype(np.uint8)); im.paste(col, (0, 0), m)
            ink = Image.new('RGBA', (OW, OH), (20, 14, 10, 255))
            im.paste(ink, (0, 0), Image.fromarray((la * 255).astype(np.uint8)))
            im = im.convert('RGB').resize((cw, chh), Image.LANCZOS)
            sheet.paste(im, ((i % cols) * cw, (i // cols) * chh))
        sheet.save(f'/tmp/contact_{kind}.png')


if __name__ == '__main__':
    only = None
    if len(sys.argv) > 1:
        only = {tuple([a.split(':')[0], int(a.split(':')[1])]) for a in sys.argv[1:]}
    main(only=only)
