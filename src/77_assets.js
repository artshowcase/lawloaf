/* ===== Assets terminal: standard assets, hypercar dealership, black-market art, vault, net worth ===== */
/* catalog row: [category, name, atlas, index, basePrice(mid-income country), yield%/yr, appreciation%/yr] */
const A_CATS = [
  'Apartments',
  'Houses',
  'Mansions',
  'Commercial',
  'Tech',
  'Casinos',
  'Nightclubs',
  'Museums',
  'Offshore',
  'Cars',
  'Yachts',
  'Jets',
  'Islands',
  'Skyscrapers',
  'Military',
  'Space',
];
const AL = [];
(() => {
  const add = (c, names, idx, base, y, ap = 2, at = 'assets') =>
    names.forEach((n, i) => AL.push([c, n, at, idx[i], base[i], y, ap]));
  add(
    'Apartments',
    [
      'Brick walk-up',
      'Glass terrace tower',
      'Tuscan block',
      'Loft factory',
      'Seaside block',
      'Grand old block',
      'Townhouse row',
      'Timber-clad block',
      'Colour-balcony flats',
    ],
    [54, 55, 56, 57, 58, 59, 60, 61, 62],
    [90e3, 260e3, 210e3, 180e3, 230e3, 320e3, 280e3, 240e3, 150e3],
    7,
  );
  add('Houses', ['Brick cottage', 'Suburban house', 'Log cabin'], [0, 1, 2], [170e3, 230e3, 140e3], 5);
  add('Mansions', ['Courtyard villa', 'Modern pool villa', 'Country manor'], [3, 4, 5], [1.2e6, 2.6e6, 3.4e6], 4.5);
  add(
    'Commercial',
    [
      'Domed hall',
      'Grand hotel',
      'Old bank',
      'Cafe block',
      'Glass offices',
      'Corner mall',
      'Retail unit',
      'Office park',
      'Studio block',
    ],
    [15, 16, 17, 18, 19, 20, 21, 22, 23],
    [2.2e6, 3.5e6, 2.8e6, 600e3, 1.4e6, 1.1e6, 800e3, 1.9e6, 950e3],
    9,
  );
  add('Tech', ['Satellite campus', 'Telecom hub', 'Observatory lab'], [24, 25, 26], [9e6, 16e6, 25e6], 12);
  add('Military', ['Desert depot', 'Radar base', 'Fortified outpost'], [27, 28, 29], [30e6, 45e6, 60e6], 4);
  add('Casinos', ['Grand cinema-casino', 'Deco casino', 'Red-carpet casino'], [30, 31, 32], [20e6, 32e6, 45e6], 13);
  add('Yachts', ['Navy-blue yacht', 'Classic cruiser', 'Catamaran yacht'], [33, 34, 35], [3e6, 8e6, 20e6], 5, -1);
  add('Nightclubs', ['Neon club', 'Rooftop club', 'Pink lounge'], [39, 40, 41], [3e6, 5e6, 8e6], 12);
  add('Museums', ['Modern gallery', 'Glass pyramid museum', 'Concrete museum'], [42, 43, 44], [6e6, 10e6, 15e6], 5);
  add('Museums', ['Portrait exhibit', 'Crown exhibit', 'Pharaoh bust exhibit'], [36, 37, 38], [18e6, 30e6, 45e6], 5);
  add('Cars', ['Old sedan'], [80], [4e3], 0, -4);
  add('Jets', ['Business jet'], [81], [12e6], 6, 0);
  add('Offshore', ['Gold-bar case', 'Passports and cash', 'Silver cash case'], [45, 46, 47], [500e3, 2e6, 10e6], 4, 0);
  add('Cars', ['Blue sedan', 'Red hatchback', 'Yellow taxi'], [48, 49, 50], [12e3, 15e3, 9e3], 0, -4);
  add('Jets', ['Black jet', 'Light jet', 'Airliner'], [51, 52, 53], [6e6, 25e6, 70e6], 6, 0);
  add('Islands', ['Palm islet', 'Volcano island', 'Lighthouse isle'], [9, 10, 11], [4e6, 12e6, 25e6], 5);
  add('Skyscrapers', ['Curved glass tower', 'Gold-glass tower', 'Spire tower'], [6, 7, 8], [40e6, 65e6, 90e6], 8);
  add('Space', ['Orbital lab', 'Ring station', 'Hub station'], [12, 13, 14], [500e6, 1.2e9, 2.5e9], 6);
})();
const HYPER = [
  ['Blue Hyper-GT', 3.2e6],
  ['White Track Coupe', 3e6],
  ['Carbon Wing Coupe', 3.4e6],
  ['Yellow V12', 520e3],
  ['Red Hybrid Icon', 3.5e6],
  ['Orange Hybrid', 1.4e6],
  ['Green Roadster', 3.2e6],
  ['Silver Spyder', 1.1e6],
  ['Black Track Beast', 4.7e6],
];
const ART = [
  'Swirling Night Sky',
  'Girl with a Blue Turban',
  'The Silent Scream',
  'Cherub Madonna',
  'Pastoral Landscape',
  'Imperial Jewelled Egg',
  'Golden Pharaoh Mask',
  'Royal Crown',
  'The Blue Diamond',
  'The Holy Chalice',
  'Marble Venus',
  'The Thinker (bronze)',
  'Black-figure Amphora',
  'Jade Dragon',
  "Knight's Helm and Sword",
  'Great Wave Print',
  'Pop Portrait',
  'Cubist Portrait',
  'Melting Clocks',
  'Golden Embrace',
  'Illuminated Manuscript',
  'Sun Stone Calendar',
  'Blue-and-white Vase',
  'Katana and Helm',
  'Master Violin',
  'T. rex Skull',
  'Decipher Stone',
  'Amethyst Geode',
  'Gold Bullion Hoard',
  'Emperor Bust',
  'Water Lilies',
  'Farm Couple Portrait',
  'Carnival Mask',
  'Armillary Sphere',
  'Viking Horn',
  'Golden Sphere',
  'Emerald Necklace',
  'Terracotta Warrior',
  'Meteorite',
  'Pocket Watch and Compass',
  'Dutch Master Self-Portrait',
  'Amber Fossil',
  'Royal Chess Set',
  'Sceptre and Orb',
  'Man with Green Apple',
  'Winged Bull Relief',
  'Treasure Map',
  'Golden Stupa',
  'Mechanical Songbird',
  'Ballet Dancers',
];
const RARS = [
  ['Uncommon', 35, 250e3, 900e3, [6, 8], 5, 'r1'],
  ['Rare', 30, 1e6, 4.5e6, [9, 12], 10, 'r2'],
  ['Epic', 20, 5e6, 18e6, [13, 17], 18, 'r3'],
  ['Legendary', 11, 20e6, 65e6, [18, 24], 28, 'r4'],
  ['Mythic', 4, 75e6, 200e6, [25, 35], 40, 'r5'],
];
const artRar = i => {
  /* three fixed Mythic pieces, or "Own 3 Mythic pieces" cannot be earned */
  if (i % 17 === 5) return 4;
  let r = hrand('art' + i)() * 100,
    a = 0;
  for (let k = 0; k < 5; k++) {
    a += RARS[k][1];
    if (r < a) return k;
  }
  return 0;
};
const GMX = () => GM[C(S.loc).gdp];
const itemName = e => (e.k === 'h' ? HYPER[e.i][0] : e.k === 'a' ? ART[e.i] : AL[e.i][1]);
const itemSpr = (e, px) =>
  e.k === 'h' ? spr('assets', 82 + e.i, px) : e.k === 'a' ? spr('art', e.i, px) : spr('assets', AL[e.i][3], px);
const worthOf = a => (X().inv || []).filter(e => (a ? e.k === a : true)).reduce((s, e) => s + e.v, 0);
const netWorth = () => {
  const x = X();
  return Math.round(
    S.cash + (x.sav || 0) + (S.dirty || 0) + worthOf() + (typeof stockValue === 'function' ? stockValue() : 0) - (S.debt || 0),
  );
};
const incomeOf = e => (e.k === 's' ? ((e.v * (AL[e.i][5] + (e.zone ? 4 : 0))) / 100) * (e.rent === 0 ? 0 : 1) : 0);
YEAR_HOOKS.push(a => {
  const x = X();
  x.inv = x.inv || [];
  let inc = 0;
  for (const e of x.inv) {
    inc += incomeOf(e);
    if (e.k === 's') {
      const ap = AL[e.i][6];
      e.v = Math.round(e.v * (1 + (ap + gauss() * 2) / 100));
      S.cash -= Math.round(e.v * 0.004);
    } else if (e.k === 'h') e.v = Math.round(e.v * 1.06);
    else e.v = Math.round(e.v * (1 + (e.ap + gauss() * 3) / 100));
  }
  if (inc) earn(inc);
  x.dl = x.dl || { wait: 0 }; // exotic dealership: one or two listings at a time, then the slot closes for years
  if (x.dl.cur && --x.dl.cur.left <= 0) {
    x.dl.cur = null;
    x.dl.wait = between(2, 5);
  } else if (!x.dl.cur && --x.dl.wait <= 0) {
    const n = chance(0.5) ? 2 : 1,
      ids = [];
    while (ids.length < n) {
      const i = R(9);
      if (!ids.includes(i)) ids.push(i);
    }
    x.dl.cur = { ids, left: between(1, 2) };
  }
  x.art = [];
  if (a >= 18) {
    /* never ask for more pieces than are left, or this loops forever and freezes the game */
    const n = Math.min(between(2, 3), 50 - new Set(x.inv.filter(e => e.k === 'a').map(e => e.i)).size);
    while (x.art.length < n) {
      const i = R(50);
      if (!x.art.some(o => o.i === i) && !x.inv.some(e => e.k === 'a' && e.i === i)) {
        const r = artRar(i),
          T = RARS[r];
        x.art.push({ i, r, p: Math.round(T[2] + rnd() * (T[3] - T[2])) });
      }
    }
  }
});
const ownedCount = i => (X().inv || []).filter(e => e.k === 's' && e.i === i).length;
const RE = ['Apartments', 'Houses', 'Mansions'];
const AGRP = {
  Property: ['Apartments', 'Houses', 'Mansions', 'Commercial', 'Skyscrapers', 'Islands'],
  Vehicles: ['Cars', 'Exotic cars', 'Yachts', 'Jets', 'Space'],
  Business: ['Tech', 'Casinos', 'Nightclubs', 'Military', 'Offshore'],
  Luxury: ['Museums', 'Black market'],
  Owned: ['Vault'],
};
const CATI = {
  Apartments: 63,
  Houses: 64,
  Mansions: 65,
  Skyscrapers: 66,
  Islands: 67,
  Space: 68,
  Commercial: 69,
  Tech: 71,
  Military: 72,
  Casinos: 73,
  Cars: 74,
  Yachts: 75,
  Museums: 76,
  Nightclubs: 77,
  Offshore: 78,
  Vault: 79,
  Jets: 81,
};
HUBV.assets = () => {
  const x = X(),
    sub = HUB.sub || 'Apartments',
    cats = [...A_CATS, 'Exotic cars', 'Black market', 'Vault'];
  const head = `<div class="card"><div class="rowx"><span>Net worth</span><b>${money(netWorth())}</b></div><div class="rowx"><span>Yearly yield</span><b>${money((x.inv || []).reduce((s, e) => s + incomeOf(e), 0))}</b></div><div class="rowx"><span>Items</span><b>${(x.inv || []).length}</b></div>${wealthTier() !== '—' ? `<div class="sm warn">${wealthTier()}</div>` : ''}</div><div class="pills">${Object.keys(
    AGRP,
  )
    .map(g => `<button class="${AGRP[g].includes(sub) ? 'on' : ''}" data-a="hubSub" data-p="${AGRP[g][0]}">${g}</button>`)
    .join(
      '',
    )}</div>${sub === 'Vault' ? '' : `<div class="grid">${(Object.values(AGRP).find(l => l.includes(sub)) || []).map(c => `<button class="tile ${sub === c ? 'on' : ''}" data-a="hubSub" data-p="${c}">${CATI[c] != null ? spr('assets', CATI[c], 24) + '<br>' : ''}${c}</button>`).join('')}</div>`}`;
  if (sub === 'Vault') return head + vaultHTML();
  if (sub === 'Exotic cars') {
    const dl = (x.dl || {}).cur;
    return (
      head +
      (dl
        ? `<div class="sm mut">Allocation open for ${dl.left} more year(s).</div><div class="grid2">${dl.ids.map(i => `<div class="itm">${spr('assets', 82 + i, 110)}<b>${HYPER[i][0]}</b><span>${money(HYPER[i][1])} · +6%/yr · no income</span>${btn('buyHyper', i + '', 'Buy')}</div>`).join('')}</div>`
        : `<div class="card mut">Allocation closed. Next drop in about ${(x.dl || { wait: 3 }).wait} year(s).</div>`)
    );
  }
  if (sub === 'Black market') {
    const A = x.art || [];
    return (
      head +
      armsHTML() +
      `<div class="sm mut">Dirty cash is spent first. Every piece is one of a kind. ${A.length ? '' : 'Nothing on offer this year.'}</div><div class="grid2">${A.map((o, k) => `<div class="itm">${spr('art', o.i, 110)}<b>${ART[o.i]}</b><span class="rar ${RARS[o.r][6]}">${RARS[o.r][0]}</span><span>${money(o.p)}</span>${btn('buyArt', k + '', 'Buy')}</div>`).join('')}</div>`
    );
  }
  const rows = AL.map((a, i) => [a, i])
    .filter(([a, i]) => a[0] === sub && (!HUB.afford || priceOf(i) <= S.cash + (S.dirty || 0)))
    .sort((x, y) => priceOf(x[1]) - priceOf(y[1]));
  return (
    head +
    btn('asAfford', '', HUB.afford ? 'Showing what you can afford · show all' : 'Show only what I can afford') +
    `<div class="grid2">${rows
      .map(([a, i]) => {
        const p =
          Math.round((a[4] * (a[0] === 'Space' || a[0] === 'Skyscrapers' || a[0] === 'Military' ? 1 : GMX())) / 1e3) * 1e3 ||
          a[4];
        return `<div class="itm">${spr('assets', a[3], 110)}<b>${a[1]}</b><span>${money(p)}${a[5] ? ` · ${a[5]}%/yr` : ''}</span><span class="mut">Owned ${ownedCount(i)}</span>${RE.includes(a[0]) ? btn('prop', i + '', 'Buy / haggle') : btn('buyAsset', i + '', 'Buy')}</div>`;
      })
      .join('')}</div>`
  );
};
const priceOf = i => {
  const a = AL[i];
  return Math.round((a[4] * (['Space', 'Skyscrapers', 'Military'].includes(a[0]) ? 1 : GMX())) / 1e3) * 1e3 || a[4];
};
const addInv = e => {
  (X().inv = X().inv || []).push(e);
};
ACT.buyAsset = i => {
  i = +i;
  const p = priceOf(i);
  if (!pay(p, true)) return;
  addInv({ k: 's', i, paid: p, v: p, yr: year() });
  if (S.dirty < 0) S.dirty = 0;
  hr();
  toast('Bought ' + AL[i][1]);
};
ACT.buyHyper = i => {
  i = +i;
  const p = HYPER[i][1];
  if (!pay(p, true)) return;
  addInv({ k: 'h', i, paid: p, v: p, yr: year() });
  X().dl.cur = null;
  X().dl.wait = between(2, 5);
  hr();
  toast('Hypercar delivered');
};
ACT.buyArt = k => {
  const o = X().art[+k];
  if (!o || !pay(o.p, true)) return;
  const T = RARS[o.r];
  addInv({ k: 'a', i: o.i, r: o.r, paid: o.p, v: o.p, yr: year(), ap: (T[4][0] + T[4][1]) / 2 });
  bump('black', o.p);
  S.flags.dirtyEver = 1;
  if (!chain().art.includes(o.i)) chain().art.push(o.i);
  X().art.splice(+k, 1);
  fx({ und: Math.round(T[5] / 8), m: -1 });
  later('artheat', between(6, 24), { r: o.r }, 0.5 + o.r * 0.1);
  hr();
  toast('Acquired. Keep it quiet.');
};
CQ.artheat = it => {
  const T = RARS[it.pl.r];
  return {
    icon: '🕵️',
    title: 'Questions about a painting',
    body: `<p>A detective has noticed a ${T[0].toLowerCase()} piece that never appeared in any sale record.</p>`,
    choices: [
      {
        t: 'Show papers (forged)',
        sub: money(T[5] * 2000),
        off: S.cash < T[5] * 2000,
        big: 1,
        do: () => {
          S.cash -= T[5] * 2000;
          fx({ und: 1 });
          return 'The papers hold. For now.';
        },
      },
      {
        t: 'Deny everything',
        big: 1,
        do: () =>
          chance(0.5)
            ? (fx({ m: -2 }), 'They have no proof.')
            : (fx({ pub: -8, und: 2 }), (S.dirty = Math.round(S.dirty || 0)), 'They find the file. It makes the news.'),
      },
    ],
  };
};
/* real estate: haggle on charm, looks and the local language; a failed haggle reopens the offer, never silently buys */
const hagOdds = () => {
  const lg = C(S.loc).lang[0],
    fl = lg === 'en' ? 60 : S.lang[lg] || 0;
  return clamp(0.2 + (S.looks - 50) / 250 + (S.stats.C - 50) / 200 + fl / 400, 0.05, 0.8);
};
ACT.prop = i => {
  i = +i;
  const a = priceOf(i),
    od = hagOdds(),
    n = X().hag && X().hag[i];
  sheet(
    `<h2>${AL[i][1]} · ${esc(S.loc)}</h2><div style="text-align:center">${spr('assets', AL[i][3], 120)}</div><p>${n ? 'The seller will not go lower than' : 'Asking'} ${money(n || a)}. ${n ? '' : 'Haggle odds depend on charm, looks and your local language.'}</p>${inspectHTML(i)}${btn('buyProp', i + '', 'Pay ' + money(n || a))}${n ? '' : btn('haggle', i + '', 'Haggle', Math.round(od * 100) + '% to win a discount')}`,
  );
};
ACT.buyProp = i => {
  i = +i;
  const x = X(),
    a = (x.hag && x.hag[i]) || priceOf(i);
  if (!pay(a, true)) return;
  addInv({ k: 's', i, paid: a, v: a, yr: year(), cond: condOf(i) });
  if (x.hag) delete x.hag[i];
  closeSheet();
  hr();
  toast('Bought ' + AL[i][1]);
};
ACT.haggle = i => {
  i = +i;
  const x = X(),
    a = priceOf(i);
  x.hag = x.hag || {};
  if (chance(hagOdds())) {
    x.hag[i] = Math.round((a * (0.82 + rnd() * 0.1)) / 1e3) * 1e3;
    toast('Discount won');
  } else {
    x.hag[i] = Math.round((a * 1.05) / 1e3) * 1e3;
    toast('The seller digs in: asking is now higher');
  }
  ACT.prop(i);
};
function vaultHTML() {
  const inv = X().inv || [];
  if (!inv.length) return '<div class="card mut">Nothing owned yet.</div>';
  const rows = inv
    .map((e, i) => [e, i])
    .sort((a, b) => b[0].v - a[0].v)
    .map(
      ([e, i]) =>
        `<div class="rowx own"><span>${itemSpr(e, 56)}</span><span style="flex:1;margin-left:8px"><b>${esc(itemName(e))}</b><br><small class="mut">${e.yr} · paid ${money(e.paid)} · now <span class="${e.v >= e.paid ? 'good' : 'bad'}">${money(e.v)} (${e.v >= e.paid ? '+' : '-'}${money(Math.abs(e.v - e.paid))})</span>${e.k === 's' && incomeOf(e) ? ' · ' + money(incomeOf(e)) + '/yr' : ''}${e.k === 'a' ? ` · ${RARS[e.r][0]}` : ''}</small></span>${e.k === 'a' ? btn('fence', i + '', 'Fence') : btn('sellInv', i + '', 'Sell')}${isIsle(e) ? btn('isle', assetId(e), 'Island plans') : usesOf(e).length ? btn('uses', assetId(e), 'Use') : ''}${e.k === 's' && RE.includes(AL[e.i][0]) ? btn('rentToggle', i + '', e.rent === 0 ? 'Rent out' : 'Stop rent') : ''}${workBtns(e, i)}</div>`,
    )
    .join('');
  const nw = [
    ['Clean cash', S.cash],
    ['Dirty cash', S.dirty || 0],
    ['Investments', typeof stockValue === 'function' ? stockValue() : 0],
    ['Property and vehicles', worthOf('s')],
    ['Exotic cars', worthOf('h')],
    ['Art', worthOf('a')],
  ];
  return `<div class="card"><h3>Net worth breakdown</h3>${nw.map(([k, v]) => `<div class="rowx"><span>${k}</span><b>${money(v)}</b></div>`).join('')}${S.debt > 0 ? `<div class="rowx"><span>Debt</span><b class="bad">-${money(S.debt)}</b></div>` : ''}</div><div class="card">${rows}</div>`;
}
ACT.sellInv = i => {
  const e = X().inv[+i];
  if (!e) return;
  earn(e.v * 0.92);
  X().inv.splice(+i, 1);
  hr();
  toast('Sold for ' + money(e.v * 0.92));
};
ACT.fence = i => {
  const e = X().inv[+i];
  if (!e || e.k !== 'a') return;
  S.dirty = (S.dirty || 0) + Math.round(e.v * 0.85);
  X().inv.splice(+i, 1);
  fx({ und: RARS[e.r][5] / 8, m: -2 });
  hr();
  toast('Fenced for ' + money(e.v * 0.85) + ' in dirty cash');
};
ACT.rentToggle = i => {
  const e = X().inv[+i];
  if (e.tenant) return toast('Someone you know lives there. Ask for the keys back first.');
  e.rent = e.rent === 0 ? 1 : 0;
  hr();
};

ACT.asAfford = () => {
  HUB.afford = !HUB.afford;
  hubRender();
};
