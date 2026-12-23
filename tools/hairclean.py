#!/usr/bin/env python3
"""Shave the colour that spills past hair outlines in assets/hair.json.
Run once after tools/hair.py (running it again shaves further)."""
import base64, io, json
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

DEPTH = 9  # px of the 504-wide canvas; a gap in an outline can only be eaten this deep


def alpha(uri):
    return np.array(Image.open(io.BytesIO(base64.b64decode(uri.split(',', 1)[1]))).convert('RGBA'))


def clean(fill, line):
    """fill, line: alpha 0..255. Grow the outside into the fill, stopping at ink."""
    ink = line > 90
    solid = fill > 60
    out = ndi.binary_dilation(~solid, iterations=DEPTH, mask=~ink | ~solid)
    keep = solid & ~out
    # crumbs cut off by the shave
    lab, n = ndi.label(keep | ink)
    if n:
        size = ndi.sum(np.ones_like(lab), lab, np.arange(1, n + 1))
        keep &= np.concatenate(([False], size > 150))[lab]
    soft = ndi.gaussian_filter((keep | ink & solid).astype(np.float32), 0.7)
    return np.minimum(fill, (np.clip((soft - 0.25) / 0.5, 0, 1) * 255).astype(np.uint8))


def encode(rgba):
    b = io.BytesIO()
    Image.fromarray(rgba).save(b, 'WEBP', quality=90, alpha_quality=100, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


if __name__ == '__main__':
    hair = json.load(open('assets/hair.json'))
    for k, h in hair.items():
        fill, line = alpha(h['fill']), alpha(h['line'])
        new = clean(fill[..., 3], line[..., 3])
        lost = 1 - (new > 128).sum() / max(1, (fill[..., 3] > 128).sum())
        assert lost < 0.45, (k, h['name'], lost)  # a shave, never a haircut
        fill[..., 3] = new
        h['fill'] = encode(fill)
        if h.get('hi'):
            hi = alpha(h['hi'])
            hi[..., 3] = np.minimum(hi[..., 3], new)
            h['hi'] = encode(hi)
        print(k, h['name'], f'{lost:.0%}')
    json.dump(hair, open('assets/hair.json', 'w'))
