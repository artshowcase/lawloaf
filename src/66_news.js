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
  did: L(`walks out after an all-night session
announces an emergency budget
bans a popular app overnight
opens a record-breaking rail line
resigns in protest
blocks the main highway with tractors
wins a landmark case against a mining giant
denies everything, then admits half
declares a national day off
reports a sharp fall in crime
loses millions of records in a hack
signs a surprise peace deal
demands new elections
unveils a plan to tax empty mansions
rescues hundreds from floods
votes to raise the retirement age
seizes a smuggler's fleet
discovers a huge lithium deposit
ends a month-long strike
orders an audit of every minister
cuts power for three days to save fuel
apologises on live television
approves the first city run partly by AI
arrests its own former chief
refuses to pay a foreign debt
celebrates a shock sporting upset
shuts schools over a heatwave
launches a satellite built by teenagers
sues a neighbour over a river
finds gold under a car park`),
  color: L(`Crowds are still growing tonight.
Markets barely blinked.
The opposition calls it theatre.
Residents say they saw it coming.
No one has claimed responsibility.
Officials promise details "very soon".
Neighbouring states are watching closely.
The hashtag is already everywhere.
An inquiry has been promised.
Shops nearby have pulled their shutters.
One witness called it "the strangest Tuesday of my life".
Foreign embassies have issued advice.`),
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
  return fill(fresh('n_who', PRESS.who), { c }) + ' ' + fresh('n_did', PRESS.did);
}
function marketStory() {
  return fill(fresh('n_mkt', PRESS.mkt), { co: pick(PRESS.co), n: between(2, 28) });
}
function publish(h, sec, k) {
  S.news.unshift({ t: S.t, h, sec, k: k || 'neutral', x: fresh('n_col', PRESS.color), r: R(PRESS.rep.length) });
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
    return `<div class="card story"><b>${n.k === 'bad' ? '🔴 ' : n.k === 'good' ? '🟢 ' : ''}${esc(h)}</b><div class="sm">🎤 <i>${esc(who)}:</i> “${esc(n.x || 'We are following this one closely.')}”</div><div class="sm mut">${MON[((n.t % 12) + 12) % 12]} ${S.y0 + Math.floor(n.t / 12)}</div></div>`;
  };
  sheet(
    `<h2>📺 News</h2><p>🎙️ <b>${esc(anchor)}</b>: “Good evening. Here is what is moving ${TVCH === 'world' ? 'around the world' : TVCH === 'market' ? 'your money' : 'close to home'}.”</p>${pillsRow(NEWSTABS, TVCH, 'tvCh')}<div class="tv">${items.map(card).join('') || '<div class="mut">A quiet night.</div>'}</div>${S.ap > 0 ? btn('tvPay', '', 'Pay for friendly coverage', money(3000) + ' · 1 AP') : ''}${btn('closeSheet', '', 'Turn off TV')}`,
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
