# cuts the flat background out of the two hand drawings; usage: cut_hand.py open.jpg shut.jpg
import sys
import numpy as np
from PIL import Image
for name, path in zip(('open', 'shut'), sys.argv[1:3]):
    im = np.array(Image.open(path).convert('RGB')).astype(float)
    bg = np.median(im[:40, :40].reshape(-1, 3), axis=0)
    a = np.clip((np.linalg.norm(im - bg, axis=2) - 22) / 50, 0, 1)
    out = Image.fromarray(np.dstack([im, a * 255]).astype('uint8'), 'RGBA')
    out.resize((out.width // 2, out.height // 2), Image.LANCZOS).save(f'assets/hand_{name}.webp', quality=88)
