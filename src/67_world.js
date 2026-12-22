/* ===== world news: a seeded simulation of the wider world (never saved) + Fame ===== */
const WEV = [
  ['{c} holds snap elections', 'neutral'],
  ['{c} hit by severe floods', 'bad'],
  ['{c} signs trade deal with {d}', 'good'],
  ['Markets in {c} rally on rate cut', 'good'],
  ['Protests grow in {c} over prices', 'bad'],
  ['{c} wins regional football title', 'good'],
  ['Scientists in {c} announce vaccine breakthrough', 'good'],
  ['{c} and {d} trade accusations over border', 'bad'],
  ['Corruption probe rocks {c} government', 'bad'],
  ['{c} hosts climate summit', 'neutral'],
  ['The currency of {c} slides', 'bad'],
  ['Tech giant opens campus in {c}', 'good'],
];
function worldNews(scope) {
  const out = [];
  for (let m = S.t; m > S.t - 30 && out.length < 8; m--) {
    const r = hrand(S.seed + 'wn' + m + scope),
      c = scope === 'my' ? S.loc : WORLD[Math.floor(r() * WORLD.length)].n;
    if (r() < (scope === 'my' ? 0.45 : 0.6)) {
      const e = WEV[Math.floor(r() * WEV.length)],
        d = WORLD[Math.floor(r() * WORLD.length)].n;
      out.push({ t: m, h: e[0].replace('{c}', c).replace('{d}', d), k: e[1] });
    }
  }
  return out;
}
const TVT = [
  ['world', '🌍 World'],
  ['my', '🏳️ My country'],
  ['local', '📍 Local'],
  ['you', '🧍 You'],
];
let TVTAB = 'world';
function tvSheet() {
  const nm = S.name;
  let items;
  if (TVTAB === 'world' || TVTAB === 'my') items = worldNews(TVTAB);
  else if (TVTAB === 'local') items = S.news.filter(n => !String(n.h).includes(nm)).slice(0, 8);
  else items = S.fame >= 10 ? S.news.filter(n => String(n.h).includes(nm)).slice(0, 8) : [];
  items = items.filter((n, i) => items.findIndex(m => m.h === n.h) === i).slice(0, 5);
  const bias =
    TVCH === 'state' && profile(S.loc).press < 50 ? '<div class="sm warn">This channel is state controlled.</div>' : '';
  sheet(`<h2>📺 News</h2><div class="pills">${TVT.map(t => `<button class="${TVTAB === t[0] ? 'on' : ''}" data-a="tvTab" data-p="${t[0]}">${t[1]}</button>`).join('')}</div><div class="row mt">${CH.map(c => `<button class="btn ${TVCH === c[0] ? 'pri' : ''}" data-a="tvCh" data-p="${c[0]}" style="text-align:center;font-size:12px">${c[1]}</button>`).join('')}</div>${bias}
  <div class="tv">${items.map(n => `<div style="margin:8px 0">${esc(spin(n, TVCH))}<div class="sm mut">${MON[n.t % 12]} ${S.y0 + Math.floor(n.t / 12)}</div></div>`).join('') || (TVTAB === 'you' ? `<div class="mut">Nobody is talking about you yet. Fame ${Math.round(S.fame)}/100: the press starts to notice around 10.</div>` : '<div class="mut">Nothing is on.</div>')}</div>
  ${S.ap > 0 ? btn('tvPay', '', 'Pay for friendly coverage', money(3000) + ' · 1 AP') : ''}${btn('closeSheet', '', 'Turn off TV')}`);
}
ACT.tv = () => tvSheet();
ACT.tvTab = t => {
  TVTAB = t;
  tvSheet();
};
ACT.tvCh = c => {
  TVCH = c;
  tvSheet();
};
/* fame: rises with office, wealth and scandal, fades without them */
YEAR_HOOKS.push(() => {
  const base = [0, 6, 16, 32][S.rank] || 0,
    w = [0, 6, 14, 22][tl()];
  S.fame = clamp((S.fame || 0) * 0.88 + base + w * 0.4 + (S.pres ? 25 : 0));
});
