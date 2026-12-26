/* ===== world: countries, profiles, map ===== */
const CMAP = {};
WORLD.forEach((c, i) => {
  c.i = i;
  CMAP[c.n] = c;
});
const C = n => CMAP[n] || CMAP['United States'];
const GOV = {
  R: 'Republic',
  M: 'Monarchy',
  F: 'Federal republic',
  J: 'Military junta',
  O: 'One-party state',
  T: 'Theocracy',
  P: 'Parliamentary democracy',
};
const GDPT = ['', 'Low income', 'Lower-middle', 'Middle', 'High income', 'Superpower economy'],
  MILT = ['', 'Token forces', 'Small army', 'Regional force', 'Strong military', 'Global military'];
/* stable per-country traits derived from its real table row + its name, so two games agree */
function profile(n) {
  const c = C(n);
  if (c.pf) return c.pf;
  const r = hrand('pf' + n);
  c.pf = {
    pop: Math.round(['', 20, 60, 200, 600, 1500][c.gdp] * (0.2 + r() * 1.8)) / 10,
    drugsLegal: c.gdp >= 4 && r() < 0.25,
    gambling: r() < 0.7,
    weapons: c.n === 'United States' || r() < 0.35,
    bribe: c.corr,
    press: clamp(100 - c.corr + (c.gov === 'O' || c.gov === 'J' || c.gov === 'T' ? -35 : 5) + Math.round(r() * 10)),
    rights: clamp(100 - c.corr * 0.6 - (c.gov === 'O' || c.gov === 'T' || c.gov === 'J' ? 30 : 0) + r() * 10),
    crimeRate: clamp(20 + c.corr * 0.5 + r() * 25 - c.gdp * 4),
    stab: clamp(75 - c.corr * 0.4 - (c.gov === 'J' ? 25 : 0) + r() * 15),
    courts: c.gov === 'M' || c.gov === 'R' || c.gov === 'F' || c.gov === 'P' ? 'independent' : 'controlled',
    term: c.gov === 'O' || c.gov === 'J' ? 0 : c.gov === 'M' ? 0 : 4,
    lim: c.gov === 'O' || c.gov === 'J' ? 0 : c.n === 'United States' ? 2 : r() < 0.5 ? 2 : 0,
  };
  return c.pf;
}
const GOVLABEL = c => GOV[c.gov] || 'Republic';
/* map: Natural Earth outlines (assets/shapes.json); countries too small for them are dots */
const mapXY = c => [((c.lon + 180) / 360) * 1000, ((90 - c.lat) / 180) * 520 * 1.05 - 10];
const MAPVIEWS = [
  ['rel', 'Relations'],
  ['gdp', 'Wealth'],
  ['mil', 'Military'],
  ['corr', 'Corruption'],
  ['press', 'Press'],
];
const MAPREG = {
  World: [0, 0, 1000],
  Africa: [400, 150, 260],
  Asia: [560, 90, 340],
  Europe: [440, 70, 200],
  Americas: [30, 60, 420],
  Oceania: [780, 250, 230],
};
let MAPVB = { x: 0, y: 0, w: 1000, h: 520 },
  MAPSEL = null,
  MAPVIEW = 'rel',
  MAPQ = '';
const mapVal = (c, v) => (v === 'gdp' ? c.gdp * 20 : v === 'mil' ? c.mil * 20 : v === 'corr' ? c.corr : profile(c.n).press);
/* one hue, lightness by value, so the scale reads without telling colours apart */
const mapFill = c =>
  MAPVIEW === 'rel'
    ? RELC[relOf(c.n)]
    : `color-mix(in srgb,${MAPVIEW === 'corr' ? 'var(--bad)' : 'var(--acc2)'} ${Math.round(12 + mapVal(c, MAPVIEW) * 0.88)}%,var(--card))`;
function mapMarks() {
  const w = W_(),
    m = {};
  const add = (n, i, t) => {
    if (CMAP[n]) (m[n] = m[n] || []).push([i, t]);
  };
  add(S.loc, '📍', 'you are here');
  if (w.war) add(w.war.n, '⚔️', 'war');
  for (const n of Object.values(S.ppl))
    if (n.alive && n.cn !== S.loc && (isKin(n) || n.cat === 'friend')) add(n.cn, '👤', n.first);
  for (const e of worldNews('world'))
    if (/Protests|floods|border/.test(e.h)) {
      const c = WORLD.find(c => e.h.includes(c.n));
      if (c) add(c.n, /floods/.test(e.h) ? '🌊' : '✊', e.h);
    }
  return m;
}
function mapSVG(sel) {
  const el = (c, d, on) => {
    const a = `fill="${mapFill(c)}" class="cty${on ? ' on' : ''}" data-a="mapPick" data-p="${esc(c.n)}"`;
    const t = `<title>${esc(c.n)}</title>`;
    if (d) return `<path d="${d}" ${a}>${t}</path>`;
    const [x, y] = mapXY(c);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" ${a}>${t}</circle>`;
  };
  const shapes = WORLD.filter(c => SHAPES.c[c.n])
      .map(c => el(c, SHAPES.c[c.n], c.n === sel))
      .join(''),
    dots = WORLD.filter(c => !SHAPES.c[c.n])
      .map(c => el(c, null, c.n === sel))
      .join('');
  const marks = Object.entries(mapMarks())
    .map(([n, l]) => {
      const [x, y] = mapXY(C(n));
      return `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" class="mk"><title>${esc(n + ': ' + l.map(v => v[1]).join(', '))}</title>${l[0][0]}</text>`;
    })
    .join('');
  const names = WORLD.map(c => {
    const [x, y] = mapXY(c);
    return `<text x="${x.toFixed(0)}" y="${(y + 3).toFixed(0)}" class="nm${c.n === sel || c.n === S.loc ? ' on' : ''}${c.gdp > 3 || c.mil > 3 ? ' big' : ''}">${esc(c.n)}</text>`;
  }).join('');
  return `<svg class="map" id="mapsvg" viewBox="0 0 1000 520" role="img" aria-label="World map">${SHAPES.o ? `<path d="${SHAPES.o}" fill="var(--line)"/>` : ''}${shapes}${dots}${names}${marks}${(
    X().inv || []
  )
    .filter(isIsle)
    .map(e => {
      const [x, y] = islePos(e);
      return `<g class="isle" data-a="isle" data-p="${assetId(e)}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="11" fill="#8e44ec" stroke="#fff" stroke-width="1.5"/><text x="${x.toFixed(0)}" y="${(y - 15).toFixed(0)}" text-anchor="middle" fill="#8e44ec" style="font-size:15px;font-weight:700">${esc(AL[e.i][1])} (yours)</text></g>`;
    })
    .join('')}</svg>`;
}
const mapLegend = () =>
  MAPVIEW === 'rel'
    ? legendHTML()
    : `<div class="row sm mut mapkey"><span>Low</span><i style="background:linear-gradient(90deg,var(--card),var(${MAPVIEW === 'corr' ? '--bad' : '--acc2'}))"></i><span>High</span></div>`;
function mapHTML() {
  return `<div class="pills">${MAPVIEWS.map(([k, l]) => `<button class="${MAPVIEW === k ? 'on' : ''}" data-a="mapView" data-p="${k}">${l}</button>`).join('')}</div>
  <div class="mapbox">${mapSVG(MAPSEL)}<div class="mapzoom"><button data-a="mapZoom" data-p=".7" aria-label="Zoom in">+</button><button data-a="mapZoom" data-p="1.4" aria-label="Zoom out">−</button><button data-a="mapHome" aria-label="My country">◎</button></div></div>${mapLegend()}
  <div class="pills">${Object.keys(MAPREG)
    .map(k => `<button data-a="mapReg" data-p="${k}">${k}</button>`)
    .join('')}</div>
  <input class="field" id="mapQ" placeholder="Find a country" aria-label="Find a country" list="mapList" value="${esc(MAPQ)}"><datalist id="mapList">${WORLD.map(c => `<option value="${esc(c.n)}">`).join('')}</datalist>
  <div class="sm mut c">Drag or pinch to explore. Tap a country.</div>`;
}
function mapSet() {
  const sv = $('#mapsvg');
  if (!sv) return;
  sv.setAttribute('viewBox', `${MAPVB.x} ${MAPVB.y} ${MAPVB.w} ${MAPVB.h}`);
  sv.classList.toggle('z1', MAPVB.w < 500);
  sv.classList.toggle('z2', MAPVB.w < 260);
  sv.style.setProperty('--u', MAPVB.w / 1000);
}
function mapAim(x, y, w) {
  MAPVB = { x: x - w / 2, y: y - w * 0.26, w, h: w * 0.52 };
  mapSet();
}
function mapGo(n) {
  if (!CMAP[n]) return;
  MAPSEL = n;
  MAPQ = '';
  const [x, y] = mapXY(CMAP[n]);
  mapAim(x, y, 220);
  render();
  countrySheet(n);
}
ACT.mapView = v => {
  MAPVIEW = v;
  render();
};
ACT.mapZoom = f => zoom(+f);
ACT.mapHome = () => {
  const [x, y] = mapXY(C(S.loc));
  mapAim(x, y, 220);
};
ACT.mapReg = k => {
  const [x, y, w] = MAPREG[k];
  MAPVB = { x, y, w, h: w * 0.52 };
  mapSet();
};
function mapBind() {
  const sv = $('#mapsvg');
  if (!sv) return;
  mapSet();
  const q = $('#mapQ');
  q.addEventListener('change', () => {
    const v = q.value.trim().toLowerCase(),
      c = WORLD.find(c => c.n.toLowerCase() === v) || WORLD.find(c => v && c.n.toLowerCase().startsWith(v));
    c ? mapGo(c.n) : v && toast('No country by that name');
  });
  let pts = new Map(),
    moved = 0;
  sv.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, e);
    if (pts.size === 1) moved = 0;
  });
  sv.addEventListener('pointermove', e => {
    const o = pts.get(e.pointerId);
    if (!o) return;
    if (pts.size === 1) {
      const k = MAPVB.w / sv.clientWidth,
        dx = (e.clientX - o.clientX) * k,
        dy = (e.clientY - o.clientY) * k;
      moved += Math.abs(e.clientX - o.clientX) + Math.abs(e.clientY - o.clientY);
      MAPVB.x = clamp(MAPVB.x - dx, -200, 1200 - MAPVB.w);
      MAPVB.y = clamp(MAPVB.y - dy, -100, 620 - MAPVB.h);
      mapSet();
      pts.set(e.pointerId, e);
    } else {
      const d = () => {
          const [a, b] = [...pts.values()];
          return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        },
        d0 = d();
      pts.set(e.pointerId, e);
      zoom(d0 / (d() || 1));
      moved += 20;
    }
  });
  const up = e => pts.delete(e.pointerId);
  sv.addEventListener('pointerup', up);
  sv.addEventListener('pointercancel', up);
  sv.addEventListener('pointerleave', up);
  sv.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      zoom(e.deltaY > 0 ? 1.15 : 0.87);
    },
    { passive: false },
  );
  sv.addEventListener(
    'click',
    e => {
      if (moved > 8) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
    true,
  );
}
function zoom(f) {
  const w = clamp(MAPVB.w * f, 120, 1000);
  mapAim(MAPVB.x + MAPVB.w / 2, MAPVB.y + MAPVB.h / 2, w);
}
ACT.mapPick = n => {
  MAPSEL = n;
  countrySheet(n);
};
function countrySheet(n) {
  const c = C(n),
    p = profile(n);
  sheet(`<h2>${flag(c.iso)} ${esc(c.n)}</h2><div class="mut sm">${esc(c.r)} · ${GOVLABEL(c)} · ${c.lang.map(l => (LANGS[l] || { name: l }).name || l).join(', ')}</div>
  <p>👥 Population ${popTag(c.n)}</p>
  <div class="card mt">${meter(100 - c.corr, 'Clean government')}${meter(p.press, 'Press freedom')}${meter(p.rights, 'Civil rights')}${meter(100 - p.crimeRate, 'Safety')}${meter(p.stab, 'Stability')}
  <div class="sm mut">${GDPT[c.gdp]} · ${MILT[c.mil]} · Courts ${p.courts} · ${p.drugsLegal ? 'Drug laws relaxed' : 'Drugs illegal'} · ${p.weapons ? 'Guns widely legal' : 'Guns restricted'}</div></div>
  ${S.country === n ? '<div class="chip">Your country</div>' : ''}
  ${n !== S.loc && (S.pres || age() >= 18) && !erased()[n] ? btn('leader', n, '📞 Call their leader', NATURES[leaderOf(n).nature], 'pri') : ''}
  ${dipButtons(n)}${warCard(n)}${n !== S.loc && canStrike() && !erased()[n] ? btn('strike', n, '🎯 Strike room', 'missiles and bombs', 'warn') : ''}${visitButtons(n)}
  ${n !== S.loc && S.at !== n && age() >= 18 ? btn('travel', n, '✈️ Travel here', 'Costs ' + money(travelCost(n))) : ''}`);
}
const travelCost = n => Math.round(300 + Math.hypot(C(n).lat - C(S.loc).lat, C(n).lon - C(S.loc).lon) * 14);
