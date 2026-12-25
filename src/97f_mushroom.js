/* the mushroom cloud: soft smoke puffs on a canvas, rolling like a vortex ring. draw(t) is seconds since impact */
function mushroom(cv, kind, groundAt) {
  const dpr = 0.75 /* smoke is soft, so fewer pixels cost nothing visible and keep phones smooth */,
    W = (cv.width = innerWidth * dpr),
    H = (cv.height = innerHeight * dpr),
    g = cv.getContext('2d'),
    u = (Math.min(W, H * 0.55) / 360) * (kind === 'm' ? 0.55 : 1),
    gx = W / 2,
    gy = H * groundAt,
    R = Math.random,
    out = v => 1 - Math.exp(-Math.max(0, v)),
    ramp =
      kind === 'a'
        ? ['#1d1530', '#35205c', '#57299e', '#8b45e0', '#b98aff', '#e3ceff', '#ffffff']
        : ['#2b2422', '#4d2c20', '#8c3214', '#dc5316', '#ff9a2b', '#ffd873', '#fffbea'],
    rgb = ramp.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))),
    STEPS = 24,
    sprites = [];
  const sprite = (s, light) => {
    const key = s * 3 + light;
    if (sprites[key]) return sprites[key];
    const p = (s / (STEPS - 1)) * (rgb.length - 1),
      a = rgb[Math.floor(p)],
      b = rgb[Math.ceil(p)],
      lit = (1 - s / STEPS) * [-22, 8, 46][light],
      c = a.map((v, i) => Math.round(clamp(v + (b[i] - v) * (p % 1) + lit, 0, 255))),
      e = document.createElement('canvas'),
      q = e.getContext('2d');
    e.width = e.height = 64;
    /* a few off-centre blobs give each puff a lumpy, billowing edge */
    for (let i = 0; i < 7; i++) {
      const x = 32 + (i ? Math.cos(i * 1.05) * 13 : 0),
        y = 32 + (i ? Math.sin(i * 1.05) * 13 : 0),
        r = i ? 17 : 27,
        f = q.createRadialGradient(x - 4, y - 6, 1, x, y, r),
        top = c.map(v => Math.min(255, v + 24));
      f.addColorStop(0, `rgba(${top},.95)`);
      f.addColorStop(0.6, `rgba(${c},.8)`);
      f.addColorStop(1, `rgba(${c},0)`);
      q.fillStyle = f;
      q.fillRect(0, 0, 64, 64);
    }
    return (sprites[key] = e);
  };
  const many = (n, f) => Array.from({ length: n }, f),
    cap = many(330, () => ({ a: R() * 6.283, o: R() * 6.283, q: Math.sqrt(R()), s: 0.7 + R() * 0.7, n: R() })),
    stem = many(200, () => ({ a: R() * 6.283, k: R(), q: Math.sqrt(R()), s: 0.7 + R() * 0.6, n: R() })),
    base = many(170, () => ({ a: R() * 6.283, q: 0.2 + 0.8 * Math.sqrt(R()), y: R(), s: 0.6 + R() * 0.8, n: R() })),
    skirt = many(70, () => ({ a: R() * 6.283, o: R() * 6.283, s: 0.7 + R() * 0.6 })),
    sparks = many(70, () => ({ a: R() * 6.283, v: 90 + R() * 260, up: 60 + R() * 300, s: 1 + R() * 2.5 }));
  const glow = (x, y, r, color, alpha) => {
    if (alpha <= 0 || r <= 0) return;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, color);
    f.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = Math.min(1, alpha);
    g.fillStyle = f;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  return t => {
    g.clearRect(0, 0, W, H);
    if (t < 0) return;
    const rise = out(t / 1.9),
      top = 18 + 290 * rise,
      big = 92 * out(t / 1.7),
      tube = 46 * out(t / 0.25) + 16 * rise,
      roll = 3.4 * out(t / 2.6) + 0.22 * t,
      fire = kind === 'a' ? '#b07cff' : '#ff8a2a',
      puffs = [],
      put = (x, y, z, r, heat, light, alpha) => puffs.push([x, y, z, r, clamp(heat, 0, 1), light, alpha]);
    for (const p of cap) {
      const th = p.o - roll,
        r = tube * p.q,
        ring = big + r * Math.cos(th),
        a = p.a + t * 0.05,
        sn = Math.sin(th);
      put(
        Math.cos(a) * ring,
        top + r * sn * 0.85,
        Math.sin(a) * ring,
        tube * 0.46 * p.s,
        1.1 - t / 5.6 + (1 - p.q) * 0.34 - sn * 0.14 + (p.n - 0.5) * 0.22,
        sn > 0.35 ? 2 : sn < -0.4 ? 0 : 1,
        0.96,
      );
    }
    const grown = out(t / 0.9);
    for (const p of stem) {
      const k = (p.k + t * (0.16 + p.n * 0.1)) % 1,
        wide = (40 - 15 * Math.sin(Math.PI * k) + 38 * (1 - k) ** 5) * grown,
        a = p.a + t * 0.7;
      put(
        Math.cos(a) * wide * p.q,
        k * top * 0.95,
        Math.sin(a) * wide * p.q,
        22 * p.s * grown,
        1 - t / 5 + (1 - p.q) * 0.3 + (p.n - 0.6) * 0.2,
        Math.cos(a) < -0.3 ? 0 : 1,
        Math.min(1, t * 3) * (k < 0.06 ? k / 0.06 : 0.95),
      );
    }
    const spread = out(t / 1.8) + t * 0.025;
    for (const p of base) {
      const d = (26 + 190 * p.q) * spread;
      put(
        Math.cos(p.a) * d,
        4 + p.y * p.y * 36 * grown * (1.1 - p.q),
        Math.sin(p.a) * d,
        (11 + 17 * grown) * p.s,
        0.8 - t / 2.4 - p.q * 0.25 + p.n * 0.15,
        p.y > 0.6 ? 2 : 1,
        0.85,
      );
    }
    /* the collar of condensation that forms half way up */
    const collar = clamp((t - 1.3) / 1.2, 0, 1);
    for (const p of skirt) {
      const th = p.o + t,
        ring = 52 + 20 * out(t / 3) + 9 * Math.cos(th);
      if (collar) put(Math.cos(p.a) * ring, top * 0.6 + 9 * Math.sin(th), Math.sin(p.a) * ring, 12 * p.s, 0.1, 2, 0.34 * collar);
    }
    puffs.sort((a, b) => a[2] - b[2]);
    g.globalCompositeOperation = 'source-over';
    if (t < 1.4) {
      g.globalAlpha = 1 - t / 1.4;
      g.strokeStyle = '#fff';
      g.lineWidth = 6 * u * (1 - t / 1.4) + 1;
      g.beginPath();
      g.ellipse(gx, gy, t * 430 * u + 1, t * 130 * u + 1, 0, 0, 6.29);
      g.stroke();
    }
    g.globalCompositeOperation = 'lighter';
    glow(gx, gy - top * u, (130 + 200 * rise) * u, fire, 0.75 - t / 9);
    glow(gx, gy, 260 * u, fire, 0.8 - t / 6);
    g.globalCompositeOperation = 'source-over';
    for (const [x, y, z, r, heat, light, alpha] of puffs) {
      const s = r * u * 2;
      g.globalAlpha = alpha;
      g.drawImage(sprite(Math.round(heat * (STEPS - 1)), light), gx + x * u - s / 2, gy - (y - z * 0.2) * u - s / 2, s, s);
    }
    g.globalCompositeOperation = 'lighter';
    /* fire still burning inside the cap and lighting it from below */
    glow(gx, gy - (top - 22) * u, (big + 40) * u, fire, 0.55 - t / 11);
    if (t < 0.7) glow(gx, gy - top * u, 230 * u * out(t / 0.15), '#fff', 1 - t / 0.7);
    g.fillStyle = kind === 'a' ? '#e3ceff' : '#ffd873';
    if (t < 2.6)
      for (const p of sparks) {
        const d = p.v * t * 0.7,
          y = p.up * t - 110 * t * t;
        if (y < 0) continue;
        g.globalAlpha = 1 - t / 2.6;
        g.fillRect(gx + Math.cos(p.a) * d * u, gy - (y - Math.sin(p.a) * d * 0.2) * u, p.s * u, p.s * u);
      }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  };
}
