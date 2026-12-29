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
function studio(top) {
  const head = top ? String(top.h).replace('{S}', S.name) : 'A quiet night.';
  return `<div class="studio"><svg viewBox="0 0 360 220" role="img" aria-label="A news presenter beside the headline screen">
<defs><linearGradient id="stbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1b33"/><stop offset="1" stop-color="#27406b"/></linearGradient><linearGradient id="stsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a47c"/><stop offset="1" stop-color="#b97f58"/></linearGradient></defs>
<rect width="360" height="220" fill="url(#stbg)"/><circle cx="265" cy="80" r="92" fill="#ffffff" opacity=".06"/>
<rect x="10" y="20" width="172" height="118" rx="8" fill="#10254a" stroke="#7fb2ff" stroke-width="3"/><rect x="18" y="124" width="70" height="8" fill="#d63a3a"/>
<path d="M214 196c2-52 18-74 40-80l20 14 20-14c24 7 42 30 44 80z" fill="#20242e"/>
<path d="M258 116l16 34 16-34-8-6h-16z" fill="#f4f4f2"/><path d="M270 126h8l4 34-8 12-8-12z" fill="#9d2f2f"/>
<path d="M262 92h24v26l-12 10-12-10z" fill="#b07650"/>
<path d="M244 66c0-24 14-36 30-36s31 12 31 36c0 27-16 45-31 45s-30-18-30-45z" fill="url(#stsk)"/>
<path d="M242 68c-6-32 14-48 34-48 22 0 36 16 30 48-3-13-6-20-10-25-14 9-32 11-46 7-4 5-6 10-8 18z" fill="#1d1410"/>
<path d="M254 62q8-4 15 0M281 62q8-4 15 0" stroke="#2a1a12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<ellipse cx="262" cy="70" rx="4" ry="2.6" fill="#2a1a12"/><ellipse cx="288" cy="70" rx="4" ry="2.6" fill="#2a1a12"/>
<path d="M275 72l-3 14h7" stroke="#8d5a3b" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M264 95q11 5 22 0" stroke="#7c3a32" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M232 190c-18-6-34-22-40-48l-2-20c-1-7 8-8 10-2l4 13 2-22c1-7 10-6 10 1v22l4-10c3-6 11-3 9 4l-7 26c8 12 18 18 30 20z" fill="url(#stsk)"/>
<path d="M214 164l24 6 6 24-22-4c-6-7-9-16-8-26z" fill="#20242e"/>
<rect x="0" y="186" width="360" height="34" fill="#5a3a24"/><rect x="0" y="186" width="360" height="6" fill="#a9774b"/><rect x="128" y="198" width="104" height="16" rx="3" fill="#d63a3a"/><text x="180" y="210" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">LIVE NEWS</text>
<rect x="296" y="178" width="42" height="9" rx="1" fill="#f4f4f2" transform="rotate(-5 317 182)"/></svg><p>${esc(head)}</p></div>`;
}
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
    `<h2>📺 News</h2>${studio(items[0])}<p>🎙️ <b>${esc(anchor)}</b>: “${esc(say(null, 'N_ANCH', { zone: TVCH === 'world' ? 'around the world' : TVCH === 'market' ? 'in your money' : 'close to home' }))}”</p>${pillsRow(NEWSTABS, TVCH, 'tvCh')}<div class="tv">${items.map(card).join('') || '<div class="mut">A quiet night.</div>'}</div>${S.ap > 0 ? btn('tvPay', '', 'Pay for friendly coverage', money(3000) + ' · 1 AP') : ''}${btn('closeSheet', '', 'Turn off TV')}`,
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
