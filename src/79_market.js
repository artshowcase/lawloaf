/* ===== Market: 33 assets, monthly price steps (also with the hub closed), candlesticks regenerated from seeded RNG, orders, margin, IPOs, scams ===== */
const MKA = [
  ['TEC', 'Pixelwave', 'stock', 'tech', 0.12, 0.38, 1.3, 142, 0],
  ['CHP', 'Siliconix', 'stock', 'tech', 0.13, 0.45, 1.5, 88, 0],
  ['AIX', 'Neurolink AI', 'stock', 'tech', 0.16, 0.55, 1.7, 210, 0],
  ['WAR', 'Ironclad Arms', 'stock', 'def', 0.08, 0.26, 0.8, 67, 0.02],
  ['SKY', 'Skyforge Aerospace', 'stock', 'def', 0.09, 0.28, 0.9, 120, 0.015],
  ['PHR', 'Lumen Pharma', 'stock', 'pharma', 0.09, 0.3, 0.7, 95, 0.012],
  ['BIO', 'Helix Biotech', 'stock', 'pharma', 0.12, 0.5, 1, 54, 0],
  ['NRG', 'Northgate Energy', 'stock', 'energy', 0.08, 0.3, 0.9, 76, 0.035],
  ['SUN', 'Solaris Power', 'stock', 'energy', 0.1, 0.4, 1.1, 41, 0.01],
  ['MED', 'Meridian Media', 'stock', 'media', 0.08, 0.32, 1, 63, 0.01],
  ['STR', 'Streamline', 'stock', 'media', 0.1, 0.42, 1.2, 175, 0],
  ['BNK', 'Meridian Bank', 'stock', 'fin', 0.07, 0.22, 1.1, 58, 0.03],
  ['FOD', 'Harvest Foods', 'stock', 'cons', 0.05, 0.14, 0.6, 49, 0.03],
  ['AUT', 'Voltcar', 'stock', 'auto', 0.11, 0.48, 1.4, 230, 0],
  ['TEL', 'TeleNova', 'stock', 'tel', 0.05, 0.18, 0.6, 36, 0.05],
  ['UST', 'US Treasury 10Y', 'bond', 'bond', 0.04, 0.05, -0.1, 100, 0.04],
  ['BND', 'German Bund', 'bond', 'bond', 0.03, 0.045, -0.1, 100, 0.025],
  ['JGB', 'Japan Govt Bond', 'bond', 'bond', 0.015, 0.04, -0.1, 100, 0.01],
  ['BRZ', 'Brazil Govt Bond', 'bond', 'bond', 0.09, 0.14, 0.3, 100, 0.09],
  ['KEN', 'Kenya Govt Bond', 'bond', 'bond', 0.1, 0.16, 0.3, 100, 0.1],
  ['CRP', 'Corporate Bond Fund', 'bond', 'bond', 0.055, 0.07, 0.2, 100, 0.055],
  ['BTC', 'Bitcoin', 'coin', 'crypto', 0.25, 0.85, 1.2, 43000, 0],
  ['ETH', 'Ethereum', 'coin', 'crypto', 0.22, 0.95, 1.3, 2400, 0],
  ['DOGE', 'Dogecoin', 'coin', 'crypto', 0.1, 1.3, 1.1, 0.12, 0],
  ['GVL', 'Gavelcoin', 'coin', 'crypto', 0.2, 1.1, 1.2, 3.4, 0],
  ['GLD', 'Gold', 'cmd', 'cmd', 0.04, 0.15, -0.1, 2050, 0],
  ['SLV', 'Silver', 'cmd', 'cmd', 0.04, 0.28, 0.2, 24, 0],
  ['OIL', 'Crude Oil', 'cmd', 'energy', 0.03, 0.35, 0.5, 78, 0],
  ['WLD', 'World Index ETF', 'etf', 'mkt', 0.07, 0.16, 1, 100, 0.015],
  ['TCH', 'Tech ETF', 'etf', 'tech', 0.1, 0.28, 1.15, 100, 0.005],
  ['DIV', 'Dividend ETF', 'etf', 'mkt', 0.06, 0.12, 0.7, 100, 0.035],
  ['EUR', 'USD/EUR', 'fx', 'fx', 0, 0.07, 0, 0.92, 0],
  ['JPY', 'USD/JPY', 'fx', 'fx', 0, 0.09, 0, 148, 0],
];
const MKN = {
  tech: [
    [0.05, 'AI breakthrough lifts tech'],
    [-0.04, 'Chip shortage squeezes makers'],
  ],
  def: [
    [0.05, 'Border tension lifts arms makers'],
    [-0.04, 'Peace talks cool defense stocks'],
  ],
  pharma: [
    [0.07, 'Drug trial succeeds'],
    [-0.07, 'Drug trial fails'],
  ],
  energy: [
    [0.06, 'Oil output cut announced'],
    [-0.05, 'Oil glut weighs on energy'],
  ],
  crypto: [
    [-0.14, 'Exchange hack rattles crypto'],
    [0.16, 'Crypto rally on new buyers'],
  ],
  cmd: [
    [0.06, 'Gold rush on safe-haven demand'],
    [-0.04, 'Commodities slip on strong dollar'],
  ],
  media: [
    [0.04, 'Streaming boom'],
    [-0.03, 'Ad market softens'],
  ],
  fin: [
    [0.04, 'Rate rise helps banks'],
    [-0.05, 'Bank stress worries investors'],
  ],
};
const MK = () => {
  const f = S.flags;
  if (f.mk) return f.mk;
  const r = hrand(S.id + 'mk'),
    g = () => (r() + r() + r() - 1.5) * 2,
    m = {
      n: 0,
      px: {},
      mf: 0,
      reg: 'bull',
      rl: 10,
      acct: 0,
      hold: {},
      ord: [],
      hist: [],
      eq: [],
      rp: 0,
      news: [],
      ipo: [],
      coins: [],
      pe: [],
      dyn: [],
      lev: 1,
      tip: null,
      frc: {},
    };
  for (const a of MKA) {
    let p = a[7] * (0.75 + r() * 0.5);
    const c = [];
    for (let i = 0; i < 60; i++) {
      p = Math.max(a[7] * 0.05, p * Math.exp((a[4] - 0.5 * a[5] * a[5]) / 12 + (a[5] / 3.46) * g()));
      c.push(+p.toFixed(a[7] < 1 ? 4 : 2));
    }
    const k = a[7] / c[59];
    m.px[a[0]] = c.map(v => +(v * k).toFixed(a[7] < 1 ? 4 : 2));
  }
  f.mk = m;
  return m;
};
const mkList = () => MKA.concat(MK().dyn);
const mkA = s => mkList().find(a => a[0] === s);
const pxOf = s => {
  const c = MK().px[s];
  return c ? c[c.length - 1] : 0;
};
const fmtP = p =>
  p >= 1000
    ? p.toLocaleString(undefined, { maximumFractionDigits: 0 })
    : p >= 10
      ? p.toFixed(2)
      : p.toFixed(4).replace(/0+$/, '').replace(/\.$/, '.00');
const chg = (s, n) => {
  const c = MK().px[s],
    a = c[c.length - 1],
    b = c[Math.max(0, c.length - 1 - n)];
  return b ? ((a - b) / b) * 100 : 0;
};
const stockValue = () => {
  const m = S.flags.mk;
  if (!m) return 0;
  let v = m.acct;
  for (const s in m.hold) v += m.hold[s].q * pxOf(s);
  return Math.round(v) + (m.pe || []).reduce((t, p) => t + p.amt, 0);
};
const holdVal = () => {
  const m = MK();
  let v = 0;
  for (const s in m.hold) v += m.hold[s].q * pxOf(s);
  return v;
};
const openPL = () => {
  const m = MK();
  let v = 0;
  for (const s in m.hold) {
    const h = m.hold[s];
    v += (pxOf(s) - h.avg) * h.q;
  }
  return v;
};
function mkShock(sec, pct, head) {
  const m = MK();
  m.frc['sec:' + sec] = (m.frc['sec:' + sec] || 0) + pct;
  if (head) m.news.unshift({ t: S.t, h: head });
  if (m.news.length > 8) m.news.length = 8;
}
const mkLog = txt => {
  const m = MK();
  m.hist.unshift({ t: S.t, x: txt });
  if (m.hist.length > 40) m.hist.length = 40;
};
/* intra-period path for candles: seeded Brownian bridge so a chart looks the same every time it is drawn */
function candles(s, rng) {
  const c = MK().px[s],
    a = mkA(s),
    sg = a[5];
  let out = [];
  const n = c.length,
    wick = (o, cl, seed, vol) => {
      const r = hrand(s + seed),
        h = Math.max(o, cl) * (1 + r() * vol),
        l = Math.min(o, cl) * (1 - r() * vol);
      return { o, c: cl, h, l };
    };
  if (rng === '1M') {
    const o = c[n - 2],
      cl = c[n - 1],
      r = hrand(s + 'd' + n);
    let p = o,
      pts = [];
    for (let i = 1; i <= 20; i++) {
      const tgt = o + ((cl - o) * i) / 20,
        noise = (((r() + r() + r() - 1.5) * 2 * sg) / Math.sqrt(252)) * o * 1.2;
      const q = i === 20 ? cl : Math.max(o * 0.3, tgt + (noise * Math.sqrt(20 - i)) / 3);
      out.push({ o: p, c: q, h: Math.max(p, q) * (1 + (r() * sg) / 40), l: Math.min(p, q) * (1 - (r() * sg) / 40) });
      p = q;
    }
  } else {
    const k = rng === '1Y' ? 12 : 60;
    for (let i = Math.max(1, n - k); i < n; i++) out.push(wick(c[i - 1], c[i], 'm' + i, sg / 6));
  }
  return out;
}
function chartSVG(s, rng) {
  const cs = candles(s, rng),
    W = 340,
    H = 190,
    pl = 6,
    pr = 44,
    pt = 8,
    pb = 14,
    hi = Math.max(...cs.map(x => x.h)),
    lo = Math.min(...cs.map(x => x.l)),
    sp = hi - lo || 1,
    y = v => pt + (H - pt - pb) * (1 - (v - lo) / sp),
    cw = (W - pl - pr) / cs.length,
    last = cs[cs.length - 1].c;
  const grid = [0, 1, 2, 3, 4]
    .map(i => {
      const v = lo + (sp * i) / 4;
      return `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="#2a2f36" stroke-width="1"/><text x="${W - pr + 4}" y="${y(v) + 3}" fill="#8b929c" font-size="9">${fmtP(v)}</text>`;
    })
    .join('');
  const bars = cs
    .map((x, i) => {
      const up = x.c >= x.o,
        col = up ? '#26a69a' : '#ef5350',
        cx = pl + cw * (i + 0.5),
        bw = Math.max(1.5, cw * 0.62);
      return `<line x1="${cx}" x2="${cx}" y1="${y(x.h)}" y2="${y(x.l)}" stroke="${col}"/><rect x="${cx - bw / 2}" y="${y(Math.max(x.o, x.c))}" width="${bw}" height="${Math.max(1, Math.abs(y(x.o) - y(x.c)))}" fill="${col}"/>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(mkA(s)[1])} candlestick chart" style="width:100%;background:#0b0e11;border-radius:10px"><text x="8" y="12" fill="#8b929c" font-size="9">${esc(mkA(s)[1])} / USD · live · LawLife · ${rng}</text>${grid}${bars}<line x1="${pl}" x2="${W - pr}" y1="${y(last)}" y2="${y(last)}" stroke="#26a69a" stroke-dasharray="2 3"/><rect x="${W - pr}" y="${y(last) - 7}" width="${pr}" height="14" fill="#26a69a"/><text x="${W - pr + 3}" y="${y(last) + 3}" fill="#fff" font-size="9" font-weight="700">${fmtP(last)}</text></svg>`;
}
/* ---- monthly step ---- */
MONTH_HOOKS.push(() => {
  if (!S || age() < 16) return;
  const m = MK(),
    r = rnd;
  m.n++;
  if (--m.rl <= 0) {
    const o = rnd();
    m.reg = o < 0.45 ? 'bull' : o < 0.7 ? 'flat' : o < 0.9 ? 'bear' : 'crash';
    m.rl = between(4, 18);
  }
  const mu = { bull: 0.012, flat: 0.002, bear: -0.012, crash: -0.05 }[m.reg],
    mf = mu + gauss() * 0.018;
  m.mf = mf;
  const sf = {};
  if (chance(0.5)) {
    const k = pick(Object.keys(MKN)),
      [p, h] = pick(MKN[k]);
    sf[k] = p;
    m.news.unshift({ t: S.t, h });
    if (m.news.length > 8) m.news.length = 8;
  }
  if (S.pres && typeof W_ === 'function' && W_().war) sf.def = (sf.def || 0) + 0.03;
  for (const k in m.frc)
    if (k.startsWith('sec:')) {
      sf[k.slice(4)] = (sf[k.slice(4)] || 0) + m.frc[k];
      delete m.frc[k];
    }
  const newH = {};
  for (const a of mkList()) {
    const c = m.px[a[0]],
      p0 = c[c.length - 1];
    let ret =
      (a[4] - 0.5 * a[5] * a[5]) / 12 + a[6] * mf + (sf[a[3]] || 0) * (a[2] === 'coin' ? 1 : 0.8) + (a[5] / 3.46) * gauss() * 0.8;
    if (a[2] === 'bond' || a[2] === 'fx')
      ret =
        a[2] === 'fx'
          ? (a[5] / 3.46) * gauss()
          : (a[4] / 12) * 0.2 + (a[5] / 3.46) * gauss() - (p0 / 100) * 0 + ((100 - p0) / 100) * 0.04;
    if (a[7] === undefined) continue;
    if (a[9] === 'rug' && m.n >= a[10]) {
      ret = -0.97;
      a[9] = 'dead';
    }
    if (m.frc[a[0]]) {
      ret += m.frc[a[0]];
      delete m.frc[a[0]];
    }
    if (a[2] === 'stock' && chance(0.003)) {
      ret = 0.35;
      m.news.unshift({ t: S.t, h: a[1] + ' receives a takeover bid' });
    }
    const p1 = Math.max(a[7] * 0.01, p0 * (1 + Math.max(-0.9, ret)));
    c.push(+p1.toFixed(p1 < 1 ? 4 : 2));
    if (c.length > 72) c.shift();
    newH[a[0]] = p1;
    const h = m.hold[a[0]];
    if (h && a[8] && h.q > 0) m.acct += (h.q * p1 * a[8]) / 12;
  }
  if (m.acct < 0) m.acct *= 1 + 0.08 / 12;
  for (const s in m.hold) if (m.hold[s].q < 0) m.acct -= (Math.abs(m.hold[s].q) * pxOf(s) * 0.03) / 12;
  // orders fill against the month's range
  m.ord = m.ord.filter(o => {
    const c = candles(o.s, '1Y').pop(),
      hit = o.t === 'limit' ? (o.side === 'buy' ? c.l <= o.px : c.h >= o.px) : o.side === 'buy' ? c.h >= o.px : c.l <= o.px;
    if (!hit) return true;
    tradeAt(o.s, o.side, o.amt, o.px, 'order');
    return false;
  });
  const eq = Math.round(m.acct + holdVal());
  m.eq.push(eq);
  if (m.eq.length > 120) m.eq.shift();
  const expo = Object.keys(m.hold).reduce((t, s) => t + Math.abs(m.hold[s].q * pxOf(s)), 0); // margin call
  if (expo > 0 && eq < expo * 0.25 && m.lev > 1) {
    for (const s in m.hold) {
      m.acct += m.hold[s].q * pxOf(s);
      delete m.hold[s];
    }
    mkLog('Margin call: all positions liquidated');
    m.news.unshift({ t: S.t, h: 'Your broker liquidated your positions' });
    toast('Margin call: positions liquidated');
  }
  for (const p of m.pe)
    if (S.t >= p.due && !p.done) {
      p.done = 1;
      const v = Math.round(p.amt0 * p.mult);
      earn(v);
      logAdd(
        p.name + (p.mult > 0 ? ' exited: your stake returned ' + money(v) : ' folded. The stake is gone.'),
        p.mult > 0 ? 'g' : 'b',
      );
      p.amt = 0;
    }
  m.pe = m.pe.filter(p => !p.done);
  if (m.tip && S.t - m.tip.t0 >= 3) {
    const tp = m.tip;
    m.tip = null;
    m.frc[tp.s] = tp.hit ? (tp.dir > 0 ? 0.25 : -0.25) : tp.dir > 0 ? -0.1 : 0.1;
    const h = m.hold[tp.s];
    if (h && h.q * tp.dir > 0 && chance(0.45)) later('sec', 2, {}, 1);
  }
});
function tradeAt(s, side, amt, px, src) {
  const m = MK(),
    a = mkA(s);
  let q = amt / px;
  q = Math.floor(q * 1e4) / 1e4;
  if (q <= 0) return false;
  const h = m.hold[s] || (m.hold[s] = { q: 0, avg: px });
  if (side === 'buy' || side === 'cover') {
    m.acct -= q * px;
    const nq = h.q + q;
    if (h.q < 0) {
      m.rp += (h.avg - px) * Math.min(q, -h.q);
    }
    if (nq > 0) h.avg = h.q >= 0 ? (h.avg * h.q + px * q) / nq : px;
    h.q = nq;
  } else {
    if (side === 'sell' && h.q > 0) {
      q = Math.min(q, h.q);
      m.rp += (px - h.avg) * q;
    }
    m.acct += q * px;
    const nq = h.q - q;
    if (side === 'short' && nq < 0) h.avg = h.q <= 0 ? (h.avg * -h.q + px * q) / -nq : px;
    h.q = nq;
  }
  if (Math.abs(h.q) < 1e-6) delete m.hold[s];
  mkLog(`${side} ${q} ${s} @ ${fmtP(px)}${src === 'order' ? ' (order)' : ''}`);
  return true;
}
const mkEq = () => {
  const m = MK();
  return m.acct + holdVal();
};
const mkExpo = () => {
  const m = MK();
  return Object.keys(m.hold).reduce((t, s) => t + Math.abs(m.hold[s].q * pxOf(s)), 0);
};
ACT.mkDep = v => {
  const m = MK();
  let n = v === 'all' || v === '' ? S.cash : +v;
  n = Math.min(Math.round(n), S.cash);
  if (n <= 0) return toast('Nothing to deposit');
  S.cash -= n;
  m.acct += n;
  mkLog('Deposit ' + money(n));
  hr();
};
ACT.mkWd = () => {
  const m = MK();
  const n = Math.floor(Math.min(m.acct, m.acct - mkExpo() * 0.3));
  if (n <= 0) return toast('Nothing free to withdraw');
  m.acct -= n;
  earn(n);
  hr();
};
ACT.mkAll = () => {
  const m = MK();
  for (const s in m.hold) tradeAt(s, m.hold[s].q > 0 ? 'sell' : 'cover', Math.abs(m.hold[s].q * pxOf(s)), pxOf(s));
  const n = Math.max(0, Math.floor(m.acct));
  m.acct -= n;
  m.ord = [];
  earn(n);
  toast(money(n) + ' is now in your wallet');
  hr();
};
ACT.mkDepD = () => {
  const m = MK(),
    n = S.dirty || 0;
  if (n <= 0) return toast('No dirty cash');
  if (chance(0.2)) {
    S.dirty = 0;
    fx({ und: -2, pub: -6, fame: 3 });
    hr();
    return toast('Your broker froze it and reported you');
  }
  S.dirty = 0;
  m.acct += n;
  fx({ und: 1 });
  mkLog('Dirty deposit ' + money(n));
  hr();
};
ACT.mkSel = s => {
  MK().sel = s;
  HUB.view = 1;
  hubRender();
  $('#hubRoot').scrollTop = 0;
};
ACT.mkRng = r => {
  HUB.rng = r;
  hubRender();
};
const amtIn = () => {
  const e = $('#mkAmt');
  return e ? Math.max(0, +e.value || 0) : 0;
};
ACT.mkTrade = side => {
  const m = MK(),
    s = m.sel || 'TEC',
    amt = amtIn() || 0,
    p = pxOf(s),
    h = m.hold[s];
  if (side === 'sell' || side === 'cover') {
    const q = h ? Math.abs(h.q) : 0;
    if (!q || (side === 'sell') !== h.q > 0) return toast('No such position');
    const v = amt ? Math.min(amt, q * p) : q * p;
    tradeAt(s, side, v, p);
    return hr();
  }
  if (amt <= 0) return toast('Enter an amount');
  if (side === 'short' && m.lev < 2) return toast('Shorting needs the margin account (Portfolio tab)');
  if (m.lev === 1) {
    if (side === 'buy' && amt > m.acct) return toast('Not enough cash in the account');
  } else if (mkExpo() + amt > Math.max(0, mkEq()) * m.lev) return toast('Beyond your margin limit');
  tradeAt(s, side, amt, p);
  hr();
};
ACT.mkOrder = q => {
  const [t, side] = q.split(':'),
    m = MK(),
    s = m.sel || 'TEC',
    px = +($('#mkPx') || {}).value,
    amt = amtIn();
  if (!px || !amt) return toast('Enter amount and trigger price');
  m.ord.push({ s, side, t, px, amt });
  toast('Order placed');
  hr();
};
ACT.mkCancel = i => {
  MK().ord.splice(+i, 1);
  hr();
};
ACT.mkLev = () => {
  const m = MK();
  m.lev = m.lev > 1 ? 1 : 3;
  hr();
};
const sumCard = () => {
  const m = MK(),
    pl = openPL();
  return `<div class="card"><div class="rowx"><span>Clean cash</span><b>${money(S.cash)}</b></div><div class="rowx"><span>Dirty cash</span><b>${money(S.dirty || 0)}</b></div><div class="rowx"><span>Investment account</span><b>${money(m.acct)}</b></div><div class="rowx"><span>Shares and coins</span><b>${money(holdVal())}</b></div><div class="rowx"><span>Open profit or loss</span><b class="${pl >= 0 ? 'good' : 'bad'}">${money(pl)}</b></div></div>`;
};
HUBV.market = () => {
  const m = MK(),
    sub = HUB.sub || 'trade',
    s = m.sel || (m.sel = 'WAR'),
    rg = HUB.rng || '1Y';
  const tabs = pillsRow(
    [
      ['trade', 'Trade'],
      ['port', 'Portfolio'],
      ['prices', 'Prices'],
      ['hist', 'History'],
      ['more', 'Private & IPO'],
    ],
    sub,
    'hubSub',
  );
  if (sub === 'port') {
    const h = Object.keys(m.hold);
    return (
      tabs +
      sumCard() +
      btn('mkAll', '', '💵 Sell everything and cash out', money(mkEq()) + ' in the account', 'pri') +
      investorCard() +
      `<div class="card"><h3>Account value</h3>${spark(m.eq)}<div class="rowx"><span>Realized profit</span><b class="${m.rp >= 0 ? 'good' : 'bad'}">${money(m.rp)}</b></div><div class="rowx"><span>Yearly interest on cash</span><b>${money(Math.max(0, m.acct) * 0.02)}</b></div><div class="rowx"><span>Margin account</span>${btn('mkLev', '', m.lev > 1 ? 'On (up to 3x). Turn off' : 'Off. Turn on (3x)')}</div></div><div class="card"><h3>Holdings</h3>${
        h
          .map(k => {
            const x = m.hold[k],
              pl = (pxOf(k) - x.avg) * x.q;
            return `<div class="rowx"><span><b>${k}</b> ${x.q < 0 ? 'short ' : ''}${+x.q.toFixed(3)}<br><small class="${pl >= 0 ? 'good' : 'bad'}">${money(pl)}</small></span><span>${btn('mkSelT', k, 'Open')}</span></div>`;
          })
          .join('') || '<div class="mut sm">Nothing held.</div>'
      }</div>`
    );
  }
  if (sub === 'prices')
    return (
      tabs +
      `<div class="card">${mkList()
        .map(a => {
          const d = chg(a[0], 1);
          return `<div class="rowx"><span><b>${a[0]}</b> <small class="mut">${esc(a[1])}</small></span><span>${fmtP(pxOf(a[0]))} <small class="${d >= 0 ? 'good' : 'bad'}">${d >= 0 ? '+' : ''}${d.toFixed(1)}%</small> ${btn('mkSelT', a[0], 'Trade')}</span></div>`;
        })
        .join('')}</div>`
    );
  if (sub === 'hist')
    return (
      tabs +
      `<div class="card">${m.hist.map(h => `<div class="rowx"><span>${esc(h.x)}</span><small class="mut">${dateOf(h.t)}</small></div>`).join('') || '<div class="mut sm">No trades yet.</div>'}</div><div class="card"><h3>Market news</h3>${m.news.map(n => `<p class="sm">${esc(n.h)}</p>`).join('') || '<div class="mut sm">Quiet.</div>'}</div>`
    );
  if (sub === 'more') return tabs + moreHTML();
  const a = mkA(s),
    p = pxOf(s),
    d = chg(s, 1),
    h = m.hold[s];
  if (!HUB.view) return tabs + mkListHTML();
  return (
    tabs +
    `<details class="card"><summary>Cash ${money(S.cash)} · account ${money(m.acct)} · P/L ${money(openPL())}</summary>${sumCard()}</details>` +
    `<div class="card">${btn('mkBack', '', '← All assets')}<h3 style="margin:6px 0">${esc(a[1])} <span class="${d >= 0 ? 'good' : 'bad'}">${fmtP(p)} ${d >= 0 ? '+' : ''}${d.toFixed(1)}%</span></h3>${chartSVG(s, rg)}<div class="pills">${['1M', '1Y', '5Y'].map(r => `<button class="${rg === r ? 'on' : ''}" data-a="mkRng" data-p="${r}">${r}</button>`).join('')}</div>
  ${h ? `<div class="sm">You hold ${+h.q.toFixed(4)} ${s} · avg ${fmtP(h.avg)}</div>` : ''}
  <label class="sm mut" for="mkAmt">Amount in dollars (blank sells or covers everything)</label><input id="mkAmt" type="number" inputmode="decimal" min="0" placeholder="e.g. 1000" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;font:inherit;margin:4px 0">
  <div class="pills">${[100, 1e3, 1e4, 1e5, 1e6].map(v => `<button data-a="mkDep" data-p="${v}">+${money(v)}</button>`).join('')}<button data-a="mkDep" data-p="all">Deposit all</button><button data-a="mkWd">Withdraw</button>${S.dirty > 0 ? '<button data-a="mkDepD">Deposit dirty</button>' : ''}</div>
  <div class="row" style="gap:6px">${btn('mkTrade', 'buy', 'Buy', '', 'pri')}${btn('mkTrade', 'sell', 'Sell')}</div>${btn('mkFav', s, (m.fav || {})[s] ? '★ Favorite' : '☆ Add to favorites')}<details ${HUB.adv ? 'open' : ''}><summary class="sm">Advanced: short, limit and stop orders</summary><div class="row" style="gap:6px">${btn('mkTrade', 'short', 'Short')}${btn('mkTrade', 'cover', 'Cover')}</div>
  <label class="sm mut" for="mkPx">Trigger price for limit or stop orders</label><input id="mkPx" type="number" inputmode="decimal" placeholder="${fmtP(p)}" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;font:inherit;margin:4px 0"><div class="row" style="gap:6px;flex-wrap:wrap">${btn('mkOrder', 'limit:buy', 'Limit buy')}${btn('mkOrder', 'limit:sell', 'Limit sell')}${btn('mkOrder', 'stop:sell', 'Stop loss')}${btn('mkOrder', 'stop:buy', 'Stop buy')}</div>
  ${m.ord.length ? `<h3 class="mt">Open orders</h3>${m.ord.map((o, i) => `<div class="rowx"><span>${o.t} ${o.side} ${o.s} ${money(o.amt)} @ ${fmtP(o.px)}</span>${btn('mkCancel', i + '', 'Cancel')}</div>`).join('')}` : ''}</details></div>`
  );
};
ACT.mkSelT = s => {
  MK().sel = s;
  HUB.sub = 'trade';
  HUB.view = 1;
  hubRender();
  $('#hubRoot').scrollTop = 0;
};
const dateOf = t => year() - Math.floor((S.t - t) / 12);
const spark = a => {
  if (!a.length) return '<div class="mut sm">History builds each month.</div>';
  const lo = Math.min(...a),
    hi = Math.max(...a),
    sp = hi - lo || 1;
  return `<svg viewBox="0 0 300 60" style="width:100%"><polyline fill="none" stroke="var(--acc2)" stroke-width="2" points="${a.map((v, i) => `${(i / Math.max(1, a.length - 1)) * 300},${56 - ((v - lo) / sp) * 52}`).join(' ')}"/></svg>`;
};
/* ---- tips, pump and dump, IPOs, rug-pull coins, startups ---- */
YEAR_HOOKS.push(a => {
  if (a < 14) return;
  const m = MK();
  m.ipo = [];
  m.coins = [];
  m.su = [];
  const r = rnd,
    nm = ['Nova', 'Apex', 'Orbit', 'Helio', 'Quanta', 'Vertex', 'Lumo', 'Terra', 'Pulse', 'Cinder'],
    sx = ['Labs', 'Systems', 'Foods', 'Robotics', 'Bio', 'Pay', 'Air', 'Cloud'];
  for (let i = 0; i < 2; i++) {
    const n = pick(nm) + ' ' + pick(sx);
    m.ipo.push({
      sym: n.slice(0, 3).toUpperCase() + R(90),
      name: n,
      px: +(10 + R(60)).toFixed(2),
      mult: +(0.55 + rnd() * 1.3).toFixed(2),
      sec: pick(['tech', 'pharma', 'energy', 'media']),
    });
  }
  for (let i = 0; i < 2; i++) {
    const n = pick(['Moon', 'Safe', 'Rocket', 'Gem', 'Pepe', 'Elon', 'Diamond']) + pick(['Coin', 'Inu', 'Swap', 'Token']);
    m.coins.push({ sym: n.slice(0, 4).toUpperCase() + R(9), name: n, px: +(0.01 + rnd() * 0.5).toFixed(3), rug: chance(0.7) });
  }
  for (let i = 0; i < 3; i++) m.su.push({ name: pick(nm) + ' ' + pick(sx), min: 25000 + R(4) * 25000 });
});
function moreHTML() {
  const m = MK();
  return `<div class="card"><h3>IPOs this year</h3><div class="sm mut">You only see the offer price. The first-year move depends on what the company really is.</div>${m.ipo.map((o, i) => `<div class="rowx"><span><b>${esc(o.name)}</b> <small class="mut">${o.sec}</small><br>${money(o.px)}/share</span>${btn('ipoBuy', i + '', 'Buy $5,000')}</div>`).join('') || '<div class="mut sm">None yet.</div>'}</div>
 <div class="card"><h3>New coin listings</h3><div class="sm mut">Anyone can list a coin. Some developers vanish with the money.</div>${m.coins.map((o, i) => `<div class="rowx"><span><b>${esc(o.name)}</b><br>${o.px}</span>${btn('coinBuy', i + '', 'Buy $1,000')}</div>`).join('') || '<div class="mut sm">None yet.</div>'}</div>
 <div class="card"><h3>Private equity and startups</h3><div class="sm mut">Locked for 3 to 7 years. Most fail; a few return huge multiples.</div>${(m.su || []).map((o, i) => `<div class="rowx"><span><b>${esc(o.name)}</b><br>min ${money(o.min)}</span>${btn('suBuy', i + '', 'Invest')}</div>`).join('') || '<div class="mut sm">None yet.</div>'}${m.pe.map(p => `<div class="rowx"><span>${esc(p.name)}</span><small class="mut">due ${dateOf(p.due)}</small></div>`).join('')}</div>
 <div class="card"><h3>Tips and schemes</h3>${btn('buyTip', '', 'Buy an insider tip', money(2000))}${m.tip ? `<div class="sm warn">A tip is working through the market.</div>` : ''}${btn('pump', '', 'Pump a coin you hold', '1 AP · illegal')}<div class="sm mut mt">Trading on a tip or pumping a coin is securities fraud if someone notices.</div></div>`;
}
ACT.ipoBuy = i => {
  const m = MK(),
    o = m.ipo[+i];
  if (!o || !pay(5000)) return;
  const a = [o.sym, o.name, 'stock', o.sec, 0.1, 0.6, 1.3, o.px, 0];
  m.px[o.sym] = Array(24)
    .fill(0)
    .map((_, k) => +(o.px * (0.9 + (0.1 * k) / 23)).toFixed(2));
  m.dyn.push(a);
  m.frc[o.sym] = o.mult - 1;
  m.hold[o.sym] = { q: 5000 / o.px, avg: o.px };
  m.ipo.splice(+i, 1);
  mkLog('IPO allocation ' + o.sym);
  hr();
};
ACT.coinBuy = i => {
  const m = MK(),
    o = m.coins[+i];
  if (!o || !pay(1000)) return;
  const a = [o.sym, o.name, 'coin', 'crypto', 0.3, 1.6, 1.2, o.px, 0, o.rug ? 'rug' : '', m.n + between(2, 10)];
  m.px[o.sym] = Array(24).fill(o.px);
  m.dyn.push(a);
  m.hold[o.sym] = { q: 1000 / o.px, avg: o.px };
  m.coins.splice(+i, 1);
  mkLog('Bought new coin ' + o.sym);
  hr();
};
ACT.suBuy = i => {
  const m = MK(),
    o = (m.su || [])[+i];
  if (!o || !pay(o.min)) return;
  const r = rnd(),
    mult = r < 0.6 ? 0 : r < 0.85 ? 2 : r < 0.95 ? 5 : r < 0.99 ? 20 : 100;
  m.pe.push({ name: o.name, amt: o.min, amt0: o.min, due: S.t + 12 * between(3, 7), mult });
  m.su.splice(+i, 1);
  hr();
  toast('Invested');
};
ACT.buyTip = () => {
  const m = MK();
  if (m.tip) return toast('A tip is already in play');
  if (!pay(2000)) return;
  const s = pick(MKA.filter(a => a[2] === 'stock'))[0];
  m.tip = { s, dir: chance(0.5) ? 1 : -1, t0: S.t, hit: chance(0.7) };
  hr();
  logAdd('Your contact whispers: ' + (m.tip.dir > 0 ? 'buy ' : 'short ') + s + '. Do not tell anyone.', 'g');
};
ACT.pump = () => {
  const m = MK(),
    c = Object.keys(m.hold).filter(k => mkA(k)[2] === 'coin' && m.hold[k].q > 0 && m.hold[k].q * pxOf(k) >= 2000);
  if (!c.length || S.ap < 1) return toast('Needs 1 AP and a coin position of $2,000 or more');
  const s = c[0];
  S.ap--;
  m.frc[s] = (m.frc[s] || 0) + 0.4 + rnd() * 0.5;
  m.pumped = { s, t: S.t };
  later('dump', 3, { s }, 1);
  fx({ m: -4, und: 2, fame: 2 });
  hr();
  toast('You start hyping ' + s);
};
CQ.dump = it => {
  const m = MK();
  m.frc[it.pl.s] = -0.6;
  m.news.unshift({ t: S.t, h: mkA(it.pl.s)[1] + ' collapses after a pump' });
  if (chance(0.4)) later('sec', 2, {}, 1);
};
CQ.sec = () => ({
  icon: '🧾',
  title: 'Securities investigation',
  body: '<p>Regulators want to know why you traded just before the move.</p>',
  choices: [
    {
      t: 'Cooperate and settle',
      sub: money(15000),
      off: S.cash < 15000,
      big: 1,
      do: () => {
        pay(15000);
        fx({ pub: -4, fame: 3 });
        return 'You pay the fine. It makes the business pages.';
      },
    },
    {
      t: 'Fight it with lawyers',
      big: 1,
      do: () =>
        chance(0.4 + S.stats.I / 250)
          ? (fx({ pub: 2 }), 'The case collapses for lack of evidence.')
          : (fx({ pub: -12, m: -2, fame: 5 }), (S.cash = Math.max(0, S.cash - 30000)), 'You lose and pay heavily.'),
    },
  ],
});

const MKF = [
  ['all', 'All'],
  ['own', 'Owned'],
  ['fav', 'Favorites'],
  ['stock', 'Stocks'],
  ['bond', 'Bonds'],
  ['coin', 'Crypto'],
  ['cmd', 'Commodities'],
  ['etf', 'ETFs'],
  ['fx', 'Currencies'],
];
const spark12 = s => {
  const c = MK().px[s].slice(-12),
    lo = Math.min(...c),
    sp = Math.max(...c) - lo || 1;
  return `<svg width="48" height="20" viewBox="0 0 48 20" aria-hidden="true"><polyline fill="none" stroke="${c[c.length - 1] >= c[0] ? '#26a69a' : '#ef5350'}" stroke-width="1.5" points="${c.map((v, i) => ((i * 48) / (c.length - 1)).toFixed(1) + ',' + (18 - (16 * (v - lo)) / sp).toFixed(1)).join(' ')}"/></svg>`;
};
function mkListHTML() {
  const m = MK(),
    f = HUB.f || 'all',
    o = HUB.sort || 'name',
    q = (HUB.q || '').toLowerCase();
  const l = mkList().filter(a => f === 'all' || (f === 'own' ? m.hold[a[0]] : f === 'fav' ? (m.fav || {})[a[0]] : a[2] === f));
  if (o === 'price') l.sort((a, b) => pxOf(b[0]) - pxOf(a[0]));
  else if (o === 'chg') l.sort((a, b) => chg(b[0], 1) - chg(a[0], 1));
  else l.sort((a, b) => a[1].localeCompare(b[1]));
  return `<input class="field" id="mkQ" type="search" placeholder="Search name or symbol" aria-label="Search assets" value="${esc(HUB.q || '')}">${pillsRow(MKF, f, 'mkF')}${pillsRow(
    [
      ['name', 'A to Z'],
      ['price', 'Price'],
      ['chg', 'Change'],
    ],
    o,
    'mkSort',
  )}<div class="card">${
    l
      .map(a => {
        const d = chg(a[0], 1),
          k = (a[0] + ' ' + a[1]).toLowerCase();
        return `<button class="btn mkrow" data-a="mkSel" data-p="${a[0]}" data-q="${esc(k)}" style="display:${k.includes(q) ? 'flex' : 'none'};justify-content:space-between;align-items:center;gap:8px"><span style="flex:1"><b>${esc(a[1])}</b><small>${a[0]}</small></span>${spark12(a[0])}<span style="text-align:right">${fmtP(pxOf(a[0]))}<small class="${d >= 0 ? 'good' : 'bad'}">${d >= 0 ? '+' : ''}${d.toFixed(1)}%</small></span></button>`;
      })
      .join('') || '<div class="mut sm">Nothing here yet.</div>'
  }</div>`;
}
document.addEventListener('input', e => {
  if (e.target.id !== 'mkQ' || !HUB) return;
  HUB.q = e.target.value;
  const q = HUB.q.toLowerCase();
  document.querySelectorAll('.mkrow').forEach(b => (b.style.display = b.dataset.q.includes(q) ? 'flex' : 'none'));
});
ACT.mkF = v => {
  HUB.f = v;
  hubRender();
};
ACT.mkSort = v => {
  HUB.sort = v;
  hubRender();
};
ACT.mkBack = () => {
  HUB.view = 0;
  hubRender();
};
ACT.mkFav = s => {
  const m = MK();
  m.fav = m.fav || {};
  m.fav[s] = !m.fav[s];
  hr();
};
