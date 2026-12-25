/* ===== conquered countries: your rules, their tribute; black market arms; your own soldiers ===== */
const realms = () => (S.realm = S.realm || {});
const isHomeland = n => n === S.loc || n === S.country;
const held = () => (S.occ || []).filter((n, i, l) => l.indexOf(n) === i && relOf(n) === 'you');
const realm = n => (realms()[n] = realms()[n] || { un: 30, rules: [], laws: [], last: {} });
/* id, label, kind (on = standing rule, once = one-off a year), monthly income factor, unrest, effects, what happens */
const DECREES = [
  ['tax', 'Levy a conquest tax', 'on', 0.5, 9, { m: -3 }, 'Collectors go door to door.'],
  ['mine', 'Strip the mines and oil', 'on', 0.8, 8, { m: -4 }, 'Convoys leave full every night.'],
  [
    'labour',
    'Draft forced labour',
    'on',
    1,
    22,
    { m: -30, pub: -20, pol: -8 },
    'Work gangs are marched to your projects. The world calls it what it is.',
  ],
  ['law', 'Impose martial law', 'on', -0.1, -18, { m: -8, pub: -4 }, 'Curfew at nine. Very quiet streets.'],
  ['roads', 'Build roads and schools', 'on', -0.2, -14, { m: 8, pub: 6 }, 'People wave at the engineers, cautiously.'],
  ['gov', 'Install a loyal governor', 'on', 0.15, -6, { pol: 3 }, 'Your cousin of a cousin moves into the palace.'],
  ['press', 'Shut down their newspapers', 'on', 0, -5, { m: -10 }, 'Silence is easy to print.'],
  ['anthem', 'Make them sing your anthem', 'on', 0, 6, { fame: 4 }, 'They sing it flat on purpose.'],
  ['base', 'Build a military base', 'once', 0, 5, {}, 'Fences, radar and 20,000 more soldiers for you.'],
  ['draft', 'Conscript their young adults', 'once', 0, 14, { m: -12 }, '30,000 reluctant soldiers report.'],
  [
    'treasure',
    'Carry off their national treasure',
    'once',
    0,
    12,
    { m: -10, fame: 3 },
    'The crates are heavy and the curator is crying.',
  ],
  ['parade', 'Hold a victory parade', 'once', 0, 4, { pub: 6, app: 4 }, 'Confetti, tanks, and one very confused goat.'],
  ['pardon', 'Pardon prisoners and cut taxes', 'once', 0, -20, { m: 6 }, 'For one evening they almost like you.'],
  ['rename', 'Rename the country', 'once', 0, 10, { fame: 6 }, 'The maps are being reprinted as we speak.'],
];
const tribute = n => {
  const r = realm(n),
    f = 1 + r.rules.reduce((s, id) => s + (DECREES.find(d => d[0] === id) || [0, 0, 0, 0])[3], 0);
  const hot = S.world && S.world.irr && S.world.irr[n] > S.t ? 0.35 : 1;
  return Math.max(0, Math.round((C(n).gdp + 1) * 6000 * f * hot * (1 - r.un / 150)));
};
const rname = n => realm(n).name || n;
function realmsSheet(note) {
  const l = held();
  sheet(
    `<h2>👑 Your empire</h2>${note || ''}<p class="sm mut">${l.length} territory(ies) · ${money(l.reduce((s, n) => s + tribute(n), 0))} tribute a month</p>${l.map(n => btn('realm', n, flag(C(n).iso) + ' ' + esc(rname(n)), 'tribute ' + money(tribute(n)) + ' · unrest ' + Math.round(realm(n).un))).join('') || '<p class="mut">You hold no conquered land. Declare war from the World map and occupy the loser.</p>'}${btn('closeSheet', '', 'Close')}`,
  );
}
function realmSheet(n, note) {
  if (!held().includes(n)) return realmsSheet(note);
  const r = realm(n);
  sheet(
    `<h2>${flag(C(n).iso)} ${esc(rname(n))}</h2>${note || ''}${meter(r.un, 'Unrest', r.un > 65 ? 'bad' : r.un > 40 ? 'warn' : 'good')}<p class="sm mut">Tribute ${money(tribute(n))} a month</p>${DECREES.map(d => btn('decree', n + '|' + d[0], (d[2] === 'on' && r.rules.includes(d[0]) ? '✔ ' : '') + d[1], d[2] === 'on' ? (r.rules.includes(d[0]) ? 'in force · tap to repeal' : 'standing rule') : r.last[d[0]] === year() ? 'done this year' : 'once a year', d[0] === 'labour' ? 'warn' : '')).join('')}<div class="card"><h3>Write your own law</h3><input class="field" id="ownLaw" maxlength="80" placeholder="Nobody may wear socks on Friday" aria-label="Your law">${btn('ownLaw', n, 'Proclaim it')}${r.laws.map(t => `<div class="sm">📜 ${esc(t)}</div>`).join('')}</div>${btn('freeRealm', n, 'Give them back their freedom')}${btn('realms', '', '← Empire')}`,
  );
}
ACT.realms = () => realmsSheet();
ACT.realm = n => realmSheet(n);
ACT.decree = v => {
  const [n, id] = v.split('|'),
    d = DECREES.find(d => d[0] === id);
  if (!d || !held().includes(n)) return;
  const r = realm(n),
    on = r.rules.includes(id);
  if (d[2] === 'on') {
    if (on) {
      r.rules = r.rules.filter(x => x !== id);
      r.un = clamp(r.un - d[4] / 2);
      save();
      return realmSheet(n, '<p>Repealed.</p>');
    }
    r.rules.push(id);
  } else {
    if (r.last[id] === year()) return toast('Once a year is plenty');
    r.last[id] = year();
    if (id === 'base') W_().army += 2;
    if (id === 'draft') W_().army += 3;
    if (id === 'treasure') earn((C(n).gdp + 1) * 250000);
    if (id === 'rename') r.name = 'New ' + S.name.split(' ')[0] + 'ia';
  }
  r.un = clamp(r.un + d[4]);
  fx(d[5]);
  publish(S.name + ': ' + d[1].toLowerCase() + ' in ' + n, 'world', d[5].m < 0 ? 'bad' : 'neutral');
  save();
  realmSheet(n, `<p>${d[6]}</p>`);
};
ACT.ownLaw = n => {
  const t = ($('#ownLaw')?.value || '').trim().slice(0, 80);
  if (!t || !held().includes(n)) return toast('Write the law first');
  const r = realm(n);
  r.laws.unshift(t);
  r.laws.length = Math.min(r.laws.length, 6);
  const mood = between(-6, 8);
  r.un = clamp(r.un + mood);
  publish('New law in ' + rname(n) + ': ' + t, 'world', 'neutral');
  save();
  realmSheet(
    n,
    `<p>${mood > 2 ? 'The people mutter and grumble.' : mood < -1 ? 'Oddly, people like it.' : 'It is obeyed, mostly.'}</p>`,
  );
};
ACT.freeRealm = n => {
  setRel(n, 'neutral');
  delete realms()[n];
  S.occ = (S.occ || []).filter(x => x !== n);
  fx({ m: 8, pub: 6, app: 2 });
  save();
  realmsSheet(`<p>${esc(n)} is free.</p>`);
};
MONTH_HOOKS.push(() => {
  for (const n of held()) {
    const r = realm(n),
      pay = tribute(n);
    if (S.pres) {
      S.pres.tr = treasury() + pay;
      S.pres.c.gdp = clamp(S.pres.c.gdp + 0.15);
    }
    S.cash += Math.round(pay * 0.2);
    r.un = clamp(r.un + (r.un < 25 ? 0.5 : -0.3));
    if (r.un >= 90 && !isHomeland(n) && !(S.pres?.app >= 60) && chance(0.15)) {
      setRel(n, 'hostile');
      S.occ = S.occ.filter(x => x !== n);
      delete realms()[n];
      publish(n + ' rises up and throws you out', 'world', 'bad');
      logAdd(n + ' rebelled and broke free.', 'b');
      fx({ app: -10, pol: -8 });
    }
  }
});

/* ---- black market arms and a private army ---- */
const ARMS = [
  ['rifles', 'Crates of rifles', 4e4, 4],
  ['drones', 'Attack drone swarm', 3e5, 12],
  ['armor', 'Armoured column', 2e6, 30],
  ['sam', 'Air defence batteries', 8e6, 55],
  ['gunship', 'Gunship squadron', 2.5e7, 90],
  ['sub', 'Second-hand submarine', 9e7, 160],
  ['missile', 'Long-range missiles', 2.5e8, 300],
];
const armsPower = () => ARMS.reduce((s, a) => s + ((W_().arms || {})[a[0]] || 0) * a[3], 0);
const armsHTML = () =>
  `<div class="card"><h3>Weapons</h3><div class="sm mut">Firepower added: ${armsPower()}. Dirty cash is spent first.</div>${ARMS.map(a => btn('buyArms', a[0], a[1] + ((W_().arms || {})[a[0]] ? ' ×' + W_().arms[a[0]] : ''), money(a[2]) + ' · +' + a[3] + ' strength')).join('')}</div>`;
ACT.buyArms = id => {
  const a = ARMS.find(a => a[0] === id);
  if (!a || age() < 18 || inside() || !pay(a[2], true)) return;
  const w = W_();
  w.arms = w.arms || {};
  w.arms[id] = (w.arms[id] || 0) + 1;
  addHeat(S.pres ? 2 : 6);
  fx({ und: 3, m: -2 });
  if (S.dirty < 0) S.dirty = 0;
  save();
  hr();
  toast('Delivered at night: ' + a[1].toLowerCase());
};
const MERC = 1e5;
ACT.merc = u => {
  u = +u || 1;
  if (age() < 18 || inside() || !pay(MERC * u)) return;
  W_().army += u;
  save();
  render();
  const t = ($('#sheetRoot h2') || {}).textContent || '';
  toast(u * 10 + 'K soldiers hired with your own money');
  if (t.includes('War')) W_().war ? warMenu() : warStart(t.replace('⚔️ War on ', ''));
  else if (t.includes('Arsenal')) armSheet();
};
const mercBtns = () =>
  btn('merc', '1', 'Hire 10K soldiers yourself', money(MERC) + ' of your own money') +
  btn('merc', '10', 'Hire 100K soldiers yourself', money(MERC * 10));
askFirst('freeRealm', n => 'Give ' + n + ' its freedom? You lose the tribute.');
askFirst('decree', v =>
  v.endsWith('|labour') && !realm(v.split('|')[0]).rules.includes('labour')
    ? 'Force people into unpaid labour? The world will turn on you.'
    : '',
);

/* ---- step down whenever you like ---- */
ACT.retirePres = () => {
  if (!S.pres) return;
  const years = Math.floor(S.pres.mo / 12);
  endTerm('You retired from the presidency after ' + years + ' year(s).');
  publish(S.name + ' retires from the presidency', 'home', 'neutral');
  fx({ pub: 6, hap: 8 });
  save();
  render();
};
askFirst('retirePres', () => 'Retire from the presidency? You keep your money, but not the office.');
