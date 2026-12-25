/* missiles and antimatter have their own animations; draw(t) is seconds since impact */
function strikeFx(cv, kind, groundAt) {
  const dpr = 0.75,
    W = (cv.width = innerWidth * dpr),
    H = (cv.height = innerHeight * dpr),
    g = cv.getContext('2d'),
    u = Math.min(W, H * 0.55) / 360,
    gx = W / 2,
    gy = H * groundAt,
    R = Math.random,
    TAU = Math.PI * 2,
    many = (n, f) => Array.from({ length: n }, f),
    bits = many(260, () => ({ a: R() * TAU, k: R(), v: 0.3 + R() * 0.7, s: 0.6 + R() * 1.6 }));
  const orb = (x, y, r, inner, outer, alpha) => {
    if (r <= 0 || alpha <= 0) return;
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, inner);
    f.addColorStop(1, outer);
    g.globalAlpha = Math.min(1, alpha);
    g.fillStyle = f;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  };
  const ring = (x, y, rx, ry, color, width, alpha) => {
    if (alpha <= 0 || rx <= 0) return;
    g.globalAlpha = Math.min(1, alpha);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.stroke();
  };
  const bolt = (x1, y1, x2, y2, color) => {
    g.globalAlpha = 0.9;
    g.strokeStyle = color;
    g.lineWidth = 1.5 * u;
    g.beginPath();
    g.moveTo(x1, y1);
    for (let i = 1; i < 8; i++)
      g.lineTo(x1 + ((x2 - x1) * i) / 8 + (R() - 0.5) * 18 * u, y1 + ((y2 - y1) * i) / 8 + (R() - 0.5) * 18 * u);
    g.lineTo(x2, y2);
    g.stroke();
  };

  /* ---- three missiles arc in one after another ---- */
  const FLIGHT = 2.2,
    shots = [
      { t: 0, from: [-0.1, 0.95], mid: [0.05, 0.02], to: [-6, 4] },
      { t: 0.5, from: [1.1, 0.8], mid: [0.95, 0.0], to: [34, -20] },
      { t: 1, from: [-0.1, 0.25], mid: [0.5, -0.12], to: [-30, -26] },
    ].map(s => ({
      t: s.t,
      p: [
        [s.from[0] * W, s.from[1] * H],
        [s.mid[0] * W, s.mid[1] * H],
        [gx + s.to[0] * u, gy + s.to[1] * u],
      ],
    }));
  const along = ([a, b, c], k) => [0, 1].map(i => (1 - k) ** 2 * a[i] + 2 * (1 - k) * k * b[i] + k * k * c[i]);
  const missile = (x, y, angle, t) => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(u * 1.25, u * 1.25);
    g.globalAlpha = 1;
    const shape = (color, ...pts) => {
      g.fillStyle = color;
      g.beginPath();
      pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.closePath();
      g.fill();
      g.stroke();
    };
    g.strokeStyle = '#2b211c';
    g.lineWidth = 1;
    const flame = 14 + Math.sin(t * 60) * 4;
    orb(-22, 0, 14, 'rgba(255,190,80,.9)', 'rgba(255,90,0,0)', 1);
    g.globalAlpha = 1;
    shape('#ffb02e', [-18, -4], [-18 - flame, 0], [-18, 4]);
    shape('#55606b', [-18, -5], [-22, -13], [-12, -13], [-6, -5]);
    shape('#55606b', [-18, 5], [-22, 13], [-12, 13], [-6, 5]);
    shape('#d7dde3', [-18, -5.5], [16, -5.5], [16, 5.5], [-18, 5.5]);
    shape('#d64541', [16, -5.5], [24, -3.5], [30, 0], [24, 3.5], [16, 5.5]);
    shape('#d64541', [4, -5.5], [9, -5.5], [9, 5.5], [4, 5.5]);
    g.restore();
  };
  const missiles = t => {
    for (const s of shots) {
      const e = t - s.t,
        k = (e + FLIGHT) / FLIGHT,
        [tx, ty] = s.p[2];
      /* the smoke trail hangs in the air for a while */
      for (let i = 0; i < 46; i++) {
        const j = i / 46;
        if (j > k) break;
        const age = e + FLIGHT - j * FLIGHT,
          [x, y] = along(s.p, Math.min(j, 1));
        if (age < 2.4) orb(x, y, (4 + age * 7) * u, 'rgba(225,225,230,.55)', 'rgba(225,225,230,0)', 1 - age / 2.4);
      }
      if (k > 0 && k < 1) {
        const [x, y] = along(s.p, k),
          [nx, ny] = along(s.p, Math.min(1, k + 0.01));
        missile(x, y, Math.atan2(ny - y, nx - x), t);
      }
      if (e < 0) continue;
      const grow = 1 - Math.exp(-e * 5);
      /* black smoke, then the fire inside it, then debris */
      for (let i = 0; i < 16; i++) {
        const b = bits[i + s.t * 40],
          rise = e * 26 * b.v;
        orb(
          tx + Math.cos(b.a) * 34 * grow * b.k * u,
          ty - (rise + Math.abs(Math.sin(b.a)) * 24 * grow) * u,
          (12 + e * 9) * b.v * u,
          'rgba(45,38,35,.85)',
          'rgba(45,38,35,0)',
          Math.min(1, e * 3) * (1.3 - e / 3.5),
        );
      }
      for (let i = 16; i < 28; i++) {
        const b = bits[i + s.t * 40];
        orb(
          tx + Math.cos(b.a) * 30 * grow * b.k * u,
          ty - (6 + Math.abs(Math.sin(b.a)) * 26 * grow * b.v + e * 14) * u,
          17 * b.v * grow * u,
          '#fff1a8',
          'rgba(230,70,10,0)',
          1.1 - e / 1.1,
        );
      }
      ring(tx, ty, e * 260 * u, e * 85 * u, '#ffe9c2', 3 * u, 1 - e / 0.8);
      g.fillStyle = '#ffb64a';
      for (let i = 40; i < 70; i++) {
        const b = bits[i],
          y = 150 * b.v * e * Math.abs(Math.sin(b.a)) + 60 * b.k * e - 130 * e * e;
        if (y < 0 || e > 1.8) continue;
        g.globalAlpha = 1 - e / 1.8;
        g.fillRect(tx + Math.cos(b.a) * 130 * b.v * e * u, ty - y * u, b.s * 1.6 * u, b.s * 1.6 * u);
      }
      orb(tx, ty, 120 * u, 'rgba(255,240,200,.95)', 'rgba(255,120,0,0)', 1 - e / 0.25);
    }
  };

  /* ---- antimatter folds the place into a black hole, then tears it open ---- */
  const HOLE = 2.4,
    BURST = 4.4;
  const antimatter = t => {
    if (t < BURST) {
      const k = clamp(t / HOLE, 0, 1),
        r = (8 + 55 * k * k) * u;
      orb(gx, gy, r * 4.5, 'rgba(150,80,255,.85)', 'rgba(60,0,140,0)', 0.3 + k);
      g.fillStyle = '#d9c2ff';
      for (const b of bits) {
        const f = (b.k + t * (0.4 + b.v) * (0.6 + k)) % 1,
          d = r + (1 - f) ** 2 * 320 * u,
          a = b.a + f * 5;
        g.globalAlpha = f;
        g.fillRect(gx + Math.cos(a) * d, gy + Math.sin(a) * d * 0.6, b.s * u * 1.5, b.s * u * 1.5);
      }
      for (let i = 0; i < 4; i++)
        ring(gx, gy, r * (1.35 + i * 0.3), r * (0.5 + i * 0.12), i % 2 ? '#fff' : '#b07cff', (4 - i) * u, 0.9 - i * 0.18);
      for (let i = 0; i < 5; i++) {
        const a = R() * TAU;
        bolt(gx + Math.cos(a) * r, gy + Math.sin(a) * r, gx + Math.cos(a) * r * 3.2, gy + Math.sin(a) * r * 3.2, '#cfa8ff');
      }
      orb(gx, gy, r * 1.15, '#000', 'rgba(0,0,0,.92)', 1);
      ring(gx, gy, r, r, '#e9dbff', 2 * u, 1);
      return;
    }
    const e = t - BURST,
      grow = 1 - Math.exp(-e / 1.4);
    /* the dome of energy swells past the edges and thins out */
    orb(gx, gy, (30 + 330 * grow) * u, 'rgba(255,255,255,.95)', 'rgba(110,40,220,.05)', 1 - e / 3.2);
    for (let i = 0; i < 5; i++) {
      const d = e - i * 0.35;
      if (d > 0) ring(gx, gy, d * 190 * u, d * 75 * u, i % 2 ? '#7be7ff' : '#c58bff', 5 * u, 1 - d / 2.2);
    }
    g.fillStyle = '#e6d5ff';
    for (const b of bits) {
      const d = 340 * b.v * (1 - Math.exp(-e / 1.1)) * u;
      g.globalAlpha = 1 - e / 4;
      if (e < 4) g.fillRect(gx + Math.cos(b.a) * d, gy + (Math.sin(b.a) * d * 0.7 - e * 20 * b.k * u), b.s * 2 * u, b.s * 2 * u);
    }
    if (e < 1.8) for (let i = 0; i < 6; i++) bolt(gx, gy - 20 * u, R() * W, gy - R() * 300 * u, '#f0e4ff');
    /* what is left: nothing, with a violet rim and ash lifting off it */
    const void_ = clamp((e - 0.6) / 2, 0, 1);
    orb(gx, gy, 90 * u * void_ + 1, '#000', 'rgba(0,0,0,.6)', void_);
    ring(gx, gy, 92 * u * void_, 92 * u * void_, '#8b45e0', 3 * u, void_ * (0.7 + 0.3 * Math.sin(e * 6)));
    g.fillStyle = '#a77be0';
    for (let i = 0; i < 90; i++) {
      const b = bits[i],
        f = (b.k + e * 0.18 * b.v) % 1;
      g.globalAlpha = void_ * (1 - f);
      g.fillRect(gx + (Math.cos(b.a) * 90 * b.k + Math.sin(e + i) * 6) * u, gy - f * 200 * u, b.s * u * 1.4, b.s * u * 1.4);
    }
  };
  return t => {
    g.clearRect(0, 0, W, H);
    if (kind === 'm') missiles(t);
    else if (t >= 0) antimatter(t);
    g.globalAlpha = 1;
  };
}
