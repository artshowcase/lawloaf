/* ===== avatar: layered face, lazy hair css ===== */
const HC = [
  '#1a1412',
  '#3b2a20',
  '#6b4528',
  '#a0602a',
  '#d9b25f',
  '#e8d9a8',
  '#8a2f1d',
  '#9a9aa3',
  '#f2f2f2',
  '#3a5fcd',
  '#2d7a5f',
  '#b04a8c',
];
const HAIRIDS = Object.keys(HAIR),
  HAIRSEEN = {};
let _css = null;
function avCSS() {
  if (_css) return;
  _css = document.createElement('style');
  document.head.appendChild(_css);
  let c = '';
  AV.skin.forEach((d, i) => (c += `.sk${i}{background-image:url(${d})}`));
  ['eyes', 'brow', 'mouth'].forEach(k =>
    AV[k].forEach((d, i) => (c += `.${k}${i}{-webkit-mask-image:url(${d});mask-image:url(${d})}`)),
  );
  Object.entries(BEARD).forEach(([k, d]) => (c += `.bd_${k}{-webkit-mask-image:url(${d});mask-image:url(${d})}`));
  c += `.bb{-webkit-mask-size:contain;mask-size:contain;-webkit-mask-position:center;mask-position:center;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}.tt{-webkit-mask-size:100% 100%;mask-size:100% 100%}`;
  for (const [cls, d] of [
    ['bbb', AV.baby.b],
    ['bbf', AV.baby.f],
    ['bbl', AV.baby.l],
    ['ttf', AV.tot.f],
    ['ttl', AV.tot.l],
    ['ttc', AV.tot.c],
    ['ttt', AV.tot.t],
  ])
    c += `.${cls}{-webkit-mask-image:url(${d});mask-image:url(${d})}`;
  c += `.eyes7f{-webkit-mask-image:url(${AV.eyes7f});mask-image:url(${AV.eyes7f})}`;
  _css.textContent = c;
}
function hairCSS(id) {
  if (HAIRSEEN[id]) return;
  HAIRSEEN[id] = 1;
  const h = HAIR[id];
  if (!h) return;
  _css.textContent +=
    `.hf_${id}{-webkit-mask-image:url(${h.fill});mask-image:url(${h.fill})}.hl_${id}{-webkit-mask-image:url(${h.line});mask-image:url(${h.line})}` +
    (h.hi ? `.hh_${id}{-webkit-mask-image:url(${h.hi});mask-image:url(${h.hi})}` : '');
}
/* style 1 (eye bags) only shows on the stressed or angry; style 3 is retired */
const EYES = [0, 2, 4, 5, 6, 7, 8, 9];
const eyesOf = (o, k, a) => (a >= 13 && stressed(o) ? 1 : EYES.includes(k.e) ? k.e : 0);
const stressed = o => (o.mem ? moodOf(o) < -25 : o.hap < 30);
function lookRandom(g) {
  const pool = HAIRIDS.filter(i => HAIR[i].g == g || HAIR[i].g === 'b' || (g !== 'm' && g !== 'f'));
  const s_ = R(AV.skin.length);
  return {
    s: s_,
    e: pick(EYES),
    b: R(AV.brow.length),
    m: R(AV.mouth.length),
    h: g !== 'f' && chance(0.06) ? '' : pick(pool),
    c: s_ >= 3 ? pick([0, 0, 0, 1, 1, 2]) : pick([0, 0, 1, 1, 1, 2, 2, 3, 4, 6]),
  };
}
function hairLook(g) {
  const m = HAIRIDS.filter(i => HAIR[i].g === g || HAIR[i].g === 'b');
  return m;
}
/* a few more strands every year from 2 to 6, in the hair colour chosen at creation */
function totHair(a, col) {
  const n = [0, 0, 9, 20, 36, 56, 84][a] || 0;
  if (!n) return '';
  let d = '';
  for (let i = 0; i < n; i++) {
    /* golden-ratio spread, so earlier strands stay put as new ones arrive */
    const t = (i * 0.618 + 0.5) % 1,
      u = (i * 0.377) % 1,
      x = 210 + (t - 0.5) * 280,
      top = 4 + Math.pow(Math.abs(t - 0.5) * 2, 2.2) * 92,
      y = top + u * (14 + a * 9),
      len = 16 + a * 6 + ((i * 7) % 11),
      lean = (t - 0.5) * 34 + (i % 2 ? 9 : -9);
    d += `M${x.toFixed(0)} ${y.toFixed(0)}q${(lean * 0.2).toFixed(0)} ${(len * 0.2 - 12).toFixed(0)} ${lean.toFixed(0)} ${(len * 0.75).toFixed(0)}`;
  }
  return `<svg class="toth" viewBox="0 0 420 515" aria-hidden="true"><path d="${d}" fill="none" stroke="${col}" stroke-width="${4 + a * 0.5}" stroke-linecap="round"/></svg>`;
}
function avatarHTML(o, w) {
  avCSS();
  const a = o.t != null ? Math.floor(o.t / 12) : (o.age ?? 30),
    k = o.look || o.lk;
  if (!k) return `<div class="av" style="--s:${w}px"></div>`;
  const skc = AV.skc[k.s % AV.skc.length];
  if (a < 2)
    return `<div class="av" style="--s:${w}px"><i class="bb bbb" style="background:#bcd7ee"></i><i class="bb bbf" style="background:${skc}"></i><i class="bb bbl" style="background:#0b0b0b"></i></div>`;
  if (a <= 6) {
    /* ages 2-6: the crying face shows when unhappy or ill */
    const cry = stressed(o) || !!(o.flags && o.flags.ill) || (o.stats && o.stats.H < 30);
    return `<div class="av" style="--s:${w}px"><i class="tt ttf" style="background:${skc}"></i>${cry ? '<i class="tt ttt" style="background:#7cc0ff"></i>' : ''}<i class="tt ${cry ? 'ttc' : 'ttl'}" style="background:#0b0b0b"></i>${totHair(a, HC[k.c] || HC[0])}</div>`;
  }
  const col = a > 62 ? '#d6d6dc' : HC[k.c] || HC[0],
    ink = 'background:#0b0b0b';
  let hr = '';
  const g = o.g || o.gender,
    hid = hairOf(o, k, g),
    bd = beardOf(k, g, a);
  if (hid && HAIR[hid]) {
    hairCSS(hid);
    const h = HAIR[hid];
    hr = `<i class="hr" style="transform:translate(${h.ox || 0}%,${h.oy || 0}%) scale(${h.sc || 1})"><b class="hf_${hid}" style="background:${col}"></b>${h.hi ? `<b class="hh_${hid}" style="background:#fff;opacity:.35"></b>` : ''}<b class="hl_${hid}" style="background:#17110d;opacity:.9"></b></i>`;
  }
  return `<div class="av" style="--s:${w}px"><i class="sk${k.s}" style="background-size:100% 100%"></i><i class="eyes${eyesOf(o, k, a) === 7 && (o.g || o.gender) === 'f' ? '7f' : eyesOf(o, k, a)}" style="${ink};-webkit-mask-size:100% 100%;mask-size:100% 100%"></i><i class="brow${k.b}" style="${ink};-webkit-mask-size:100% 100%;mask-size:100% 100%"></i><i class="mouth${k.m}" style="background:#7a2e2e;-webkit-mask-size:100% 100%;mask-size:100% 100%"></i>${bd ? `<i class="bd_${bd}" style="background:${col};-webkit-mask-size:100% 100%;mask-size:100% 100%"></i>` : ''}${hr}</div>`;
}
