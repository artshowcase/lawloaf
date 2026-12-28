/* ===== news: a world that keeps moving, read to you by reporters ===== */
const L = s => s.split('\n');
const PRESS = {
  who: [
    'Parliament in {c}',
    'The government of {c}',
    'Police in {c}',
    'Farmers in {c}',
    'Students in {c}',
    'Nurses in {c}',
    'The central bank of {c}',
    'A court in {c}',
    'Dock workers in {c}',
    'The army of {c}',
    'Scientists in {c}',
    'Voters in {c}',
    'Taxi drivers in {c}',
    'The mayor of the capital of {c}',
    'Teachers in {c}',
  ],
  mkt: L(`{co} shares jump {n}% after a surprise profit
{co} sinks {n}% as its boss quits
Oil swings {n}% on tanker trouble
Gold climbs {n}% while nervous money hides
{co} recalls a product, stock drops {n}%
Regulators open a file on {co}; down {n}%
{co} announces a buyback, up {n}%
Coin traders wake up {n}% poorer
Rate rumour moves the index {n}%
{co} lands a government contract, up {n}%
Shipping costs leap {n}% overnight
{co} merger talk sends it {n}% higher`),
  co: ['Nova Labs', 'Apex Foods', 'Orbit Air', 'Helio Power', 'Quanta Bio', 'Vertex Pay', 'Lumo Cloud', 'Terra Mining'],
  rep: ['Amal Diaz', 'Kofi Brandt', 'Mei Tanaka', 'Lucia Moreau', 'Ravi Okafor', 'Nadia Petrova', 'Tomas Reyes', 'Ingrid Sato'],
};
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
function worldStory(at) {
  const c = at || pick(WORLD).n;
  const did = say(null, 'N_DID');
  return fill(fresh('n_who', PRESS.who), { c }) + ' ' + did[0].toLowerCase() + did.slice(1);
}
function marketStory() {
  return fill(fresh('n_mkt', PRESS.mkt), { co: pick(PRESS.co), n: between(2, 28) });
}
function publish(h, sec, k) {
  S.news.unshift({ t: S.t, h, sec, k: k || 'neutral', x: say(null, 'N_COL'), r: R(PRESS.rep.length) });
  if (S.news.length > 90) S.news.length = 90;
}
MONTH_HOOKS.push(() => {
  if (age() < 6) return;
  if (S.pres || chance(0.6)) publish(worldStory(), 'world');
  if (chance(0.35)) publish(marketStory(), 'market');
  if (chance(0.2)) publish(worldStory(S.loc), 'home');
});
const NEWSTABS = [
  ['home', 'Home'],
  ['world', 'World'],
  ['market', 'Markets'],
];
let TVCH = 'home';
function tvSheet() {
  if (!S.news.some(n => n.sec === 'world')) for (let i = 0; i < 4; i++) publish(worldStory(), 'world');
  if (!S.news.some(n => n.sec === 'market')) for (let i = 0; i < 3; i++) publish(marketStory(), 'market');
  if (!S.news.some(n => (n.sec || 'home') === 'home')) for (let i = 0; i < 3; i++) publish(worldStory(S.loc), 'home');
  const items = S.news.filter(n => (n.sec || 'home') === TVCH).slice(0, 8),
    anchor = PRESS.rep[(S.t + TVCH.length) % PRESS.rep.length];
  const card = (n, i) => {
    const h = String(n.h).replace('{S}', S.name),
      who = PRESS.rep[n.r ?? i % PRESS.rep.length];
    return `<div class="card story"><b>${n.k === 'bad' ? '🔴 ' : n.k === 'good' ? '🟢 ' : ''}${esc(h)}</b><div class="sm">🎤 <i>${esc(who)}:</i> “${esc((n.x ||= say(null, 'N_COL')))}”</div><div class="sm mut">${MON[((n.t % 12) + 12) % 12]} ${S.y0 + Math.floor(n.t / 12)}</div></div>`;
  };
  sheet(
    `<h2>📺 News</h2><p>🎙️ <b>${esc(anchor)}</b>: “${esc(say(null, 'N_ANCH', { zone: TVCH === 'world' ? 'around the world' : TVCH === 'market' ? 'in your money' : 'close to home' }))}”</p>${pillsRow(NEWSTABS, TVCH, 'tvCh')}<div class="tv">${items.map(card).join('') || '<div class="mut">A quiet night.</div>'}</div>${S.ap > 0 ? btn('tvPay', '', 'Pay for friendly coverage', money(3000) + ' · 1 AP') : ''}${btn('closeSheet', '', 'Turn off TV')}`,
  );
}
ACT.tv = () => tvSheet();
ACT.tvCh = c => {
  TVCH = c;
  tvSheet();
};
ACT.tvPay = () => {
  if (S.cash < 3000 || S.ap < 1) return toast('Need ' + money(3000) + ' and 1 AP');
  S.cash -= 3000;
  S.ap--;
  fx({ pub: 4 });
  S.news.unshift({ t: S.t, h: S.name + ' praised in glowing profile', k: 'good' });
  toast('Coverage bought');
  tvSheet();
};
