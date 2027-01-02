/* ===== start screen: the world is sketched over, scribbled out and torn apart into the game ===== */
function introShow() {
  const d = document.createElement('div');
  d.id = 'intro';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-label', 'Civilized');
  d.innerHTML = `<img src="${LOGO}" alt="A paper-cut globe"><h1>Civilized</h1><p>Build a life. Make choices. Live with what follows.</p><button>Tap to start</button>`;
  document.body.appendChild(d);
  let going = false;
  const done = () => d.remove();
  d.addEventListener('click', () => {
    /* a second tap skips */
    if (going) return done();
    going = true;
    if (reduced()) {
      d.classList.add('fade');
      return setTimeout(done, 300);
    }
    introBreak(d, done);
  });
  d.querySelector('button').focus();
}
/* pencil lines of the picture: dark where its colours change */
function introSketch(img, n) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, n, n);
  const src = x.getImageData(0, 0, n, n),
    out = x.createImageData(n, n),
    g = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) g[i] = src.data[i * 4] * 0.3 + src.data[i * 4 + 1] * 0.59 + src.data[i * 4 + 2] * 0.11;
  for (let y = 1; y < n - 1; y++)
    for (let k = 1; k < n - 1; k++) {
      const i = y * n + k,
        e = Math.min(1, (Math.abs(g[i + 1] - g[i - 1]) + Math.abs(g[i + n] - g[i - n])) / 55),
        grain = (Math.random() - 0.5) * 10;
      out.data.set([238 - e * 200 + grain, 232 - e * 196 + grain, 218 - e * 186 + grain, 255], i * 4);
    }
  x.putImageData(out, 0, 0);
  return c;
}
function introBreak(d, done) {
  const img = d.querySelector('img'),
    r = img.getBoundingClientRect(),
    W = innerWidth,
    H = innerHeight,
    dpr = Math.min(2, devicePixelRatio || 1),
    cv = document.createElement('canvas'),
    x = cv.getContext('2d'),
    size = r.width * 0.94,
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2,
    rnd2 = (a, b) => a + Math.random() * (b - a);
  cv.width = W * dpr;
  cv.height = H * dpr;
  const sketch = introSketch(img, 420),
    /* the card being destroyed: colour, then pencil, then scribbles */
    card = document.createElement('canvas'),
    k = card.getContext('2d');
  card.width = card.height = Math.round(size * dpr);
  const n = card.width,
    disc = () => {
      k.beginPath();
      k.arc(n / 2, n / 2, n / 2, 0, 7);
    };
  k.save();
  disc();
  k.clip();
  k.drawImage(img, (n - r.width * dpr) / 2, (n - r.height * dpr) / 2, r.width * dpr, r.height * dpr);
  k.restore();
  /* zigzag paths: one wide to uncover the sketch, a few sharp to cross it out */
  const sweep = [...Array(23)].map((_, i) => [
      (i % 2 ? 1.05 : -0.05) * n + rnd2(-0.04, 0.04) * n,
      (i / 22) * n * 1.15 - n * 0.07,
    ]),
    scratch = [
      [0.15, 0.2, 0.85, 0.8],
      [0.85, 0.18, 0.18, 0.82],
      [0.1, 0.5, 0.9, 0.45],
    ].map(([a, b, c, e]) =>
      [...Array(15)].map((_, i) => [
        (a + ((c - a) * i) / 14 + rnd2(-0.09, 0.09)) * n,
        (b + ((e - b) * i) / 14 + rnd2(-0.09, 0.09)) * n,
      ]),
    );
  const path = (ctx, pts, upto) => {
    const f = clamp(upto, 0, 1) * (pts.length - 1);
    ctx.beginPath();
    ctx.moveTo(...pts[0]);
    for (let i = 1; i <= Math.floor(f); i++) ctx.lineTo(...pts[i]);
    const a = pts[Math.floor(f)],
      b = pts[Math.ceil(f)],
      t = f % 1;
    ctx.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
  };
  /* torn pieces: a hub and two rings sharing jagged points, so they fit until they move */
  const N = 9,
    ring = (rad, off) =>
      [...Array(N)].map((_, i) => {
        const a = ((i + off) / N) * 6.283 + rnd2(-0.18, 0.18),
          q = rad * rnd2(0.85, 1.15);
        return [n / 2 + Math.cos(a) * q * n, n / 2 + Math.sin(a) * q * n];
      }),
    inner = ring(0.25, 0),
    outer = ring(0.64, 0.5),
    hub = [n / 2, n / 2],
    pieces = [];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    pieces.push([hub, inner[i], inner[j]], [inner[i], outer[i], inner[j]], [inner[j], outer[i], outer[j]]);
  }
  const fly = pieces.map(p => {
    const mx = (p[0][0] + p[1][0] + p[2][0]) / 3,
      my = (p[0][1] + p[1][1] + p[2][1]) / 3,
      a = Math.atan2(my - n / 2, mx - n / 2) + rnd2(-0.3, 0.3),
      v = rnd2(0.25, 0.7) * size;
    return { p, mx, my, vx: Math.cos(a) * v, vy: Math.sin(a) * v - size * 0.35, spin: rnd2(-4, 4) };
  });
  d.appendChild(cv);
  d.classList.add('go');
  let t0 = 0;
  const frame = now => {
    if (!d.isConnected) return;
    const t = (now - (t0 = t0 || now)) / 1000;
    if (t > 2.5) return done();
    if (t < 1.35) {
      /* pencil, then scribbles, painted onto the card */
      k.save();
      disc();
      k.clip();
      k.lineCap = k.lineJoin = 'round';
      const pat = k.createPattern(sketch, 'no-repeat');
      pat.setTransform(new DOMMatrix().scale(n / sketch.width));
      k.strokeStyle = pat;
      k.lineWidth = n * 0.13;
      path(k, sweep, t / 0.75);
      k.stroke();
      scratch.forEach((s, i) => {
        const u = (t - 0.75 - i * 0.16) / 0.24;
        if (u <= 0) return;
        k.strokeStyle = 'rgba(28,24,20,.8)';
        k.lineWidth = n * 0.009;
        path(k, s, u);
        k.stroke();
      });
      k.restore();
    }
    const torn = Math.max(0, t - 1.35);
    /* the backdrop lifts once it starts to come apart, showing the game behind */
    d.style.backgroundColor = `rgba(9,18,27,${1 - clamp((torn - 0.2) / 0.7, 0, 1)})`;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    const shake = t > 0.75 && !torn ? 3 : 0;
    for (const f of fly) {
      x.save();
      x.globalAlpha = 1 - clamp((torn - 0.6) / 0.5, 0, 1);
      x.translate(
        cx - size / 2 + f.mx / dpr + f.vx * torn + rnd2(-shake, shake),
        cy - size / 2 + f.my / dpr + f.vy * torn + size * 1.3 * torn * torn + rnd2(-shake, shake),
      );
      x.rotate(f.spin * torn);
      x.scale(1 / dpr, 1 / dpr);
      x.translate(-f.mx, -f.my);
      x.beginPath();
      f.p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q));
      x.closePath();
      x.save();
      x.clip();
      x.drawImage(card, 0, 0);
      x.restore();
      if (torn) {
        x.strokeStyle = '#eee8da';
        x.lineWidth = 1.5 * dpr;
        x.stroke();
      }
      x.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
