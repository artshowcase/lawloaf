/* ===== power: hard-won fame, what people call you, press conferences, an unstoppable streak, every country's map, data centres, your own coin ===== */

/* ---------- fame is slow to win, slower the higher you are ---------- */
const FAME_TIERS = [
  [100, 'Michael Jackson famous'],
  [70, 'Famous worldwide'],
  [30, 'Famous across the country'],
  [1, 'Famous in your city'],
  [0, 'Nobody knows you'],
];
const fameTier = (f = S.fame || 0) => FAME_TIERS.find(t => f >= t[0])[1];
const hardFx = fx;
fx = function (e, mult) {
  if (e && e.fame > 0) e = { ...e, fame: Math.max(0.1, Math.round(e.fame * 0.6 * (1 - (S.fame || 0) / 110) * 10) / 10) };
  return hardFx(e, mult);
};

/* ---------- names people give you, from what you actually did ---------- */
const PW_NAMES = [
  [() => (S.flags.kills || 0) > 0, 'the Butcher'],
  [() => X().rugged, 'the Rug Puller'],
  [() => S.flags.emperor, 'the Emperor'],
  [() => S.pres, 'the President'],
  [() => (S.flags.ward || 0) >= 100, 'the Man Who Owns the Prison'],
  [() => X().gang?.fame >= 30, 'the Gang Boss'],
  [() => landsOwned().length > 0, 'the Island Owner'],
  [() => builtOf('data') >= 1, 'the Machine Baron'],
  [() => X().coin, 'the Coin King'],
  [() => S.m <= -50, 'the Villain'],
  [() => netWorth() >= 1e9, 'the Tycoon'],
  [() => S.m >= 50, 'the People’s Favourite'],
  [() => S.flags.served, 'the Ex-Convict'],
];
const titles = () => PW_NAMES.filter(n => n[0]()).map(n => n[1]);
const nickname = () => titles()[0] || 'that one from ' + S.loc;

/* ---------- press conference ---------- */
const PRESSER = {
  brag: ['Brag about yourself', { fame: 8, pub: -3 }, 'You list your wins. Slowly.'],
  sorry: ['Apologise', { pub: 7, fame: 2, m: 3 }, 'You lower your head. Cameras love it.'],
  promise: ['Promise something big', { pub: 5, fame: 5 }, 'The headline writes itself.'],
  deny: ['Deny everything', { fame: 3, und: -5 }, '“Fake. All of it.”'],
  attack: ['Attack your enemies', { fame: 10, pub: -6, m: -4 }, 'You name names. The room gasps.'],
};
ACT.pwPress = () => {
  if ((S.fame || 0) < 1) return toast('No reporter will come yet. Get known in your city first');
  sheet(
    `<h2>🎙️ Press conference</h2><p class="sm">“Here is ${esc(nickname())},” a reporter says as you walk in.</p>${Object.entries(
      PRESSER,
    )
      .map(([k, p]) => btn('pwSay', k, p[0], '1 AP · once a year'))
      .join('')}${btn('closeSheet', '', 'Leave')}`,
  );
};
ACT.pwSay = k => {
  const p = PRESSER[k];
  if (!p || X().pressed === age()) return toast('You already spoke this year');
  if (S.ap < 1) return toast('No AP left this year');
  S.ap--;
  X().pressed = age();
  const got = chips(fx(p[1])),
    head = `${S.name}, ${nickname()}: ${p[0].toLowerCase()} at press conference`;
  S.news.unshift({ t: S.t, h: head, k: p[1].pub < 0 ? 'bad' : 'good' });
  logAdd(head + '.');
  save();
  render();
  sheet(
    `<h2>🎙️ ${esc(p[2])}</h2><p class="sm">“${esc(nickname())}!” they shout over each other.</p>${got}${btn('closeSheet', '', 'Done')}`,
  );
};

/* ---------- for a while nobody on earth can stop you ---------- */
const unstoppable = () => (X().unstop || 0) > age();
const mighty = () => (S.fame || 0) >= 70 && (netWorth() >= 1e9 || !!S.pres);
const powJail = jail;
jail = mo => (unstoppable() ? '<div>Nobody dares to lock you up.</div>' : powJail(mo));
const powCharge = charge;
charge = mo => (unstoppable() ? '<div>The charge is dropped before it is typed.</div>' : powCharge(mo));
for (const k of ['hearing', 'charged', 'arrest_you', 'probeBeat', 'indict']) {
  const was = CQ[k];
  if (was) CQ[k] = it => (unstoppable() ? null : was(it));
}
YEAR_HOOKS.unshift(a => {
  if (!unstoppable() && mighty() && a >= (X().unstopNext || 0)) {
    X().unstop = a + 5;
    X().unstopNext = a + 15;
    logAdd('Nobody on earth can stop you for the next 5 years.', 'g');
    toast('You are unstoppable for 5 years');
  }
});

/* ---------- every country has a map you can build on ---------- */
const ISLES = new Set(
  'Japan|Philippines|Indonesia|United Kingdom|Ireland|Iceland|Madagascar|Sri Lanka|New Zealand|Cuba|Jamaica|Bahamas|Barbados|Malta|Cyprus|Singapore|Mauritius|Seychelles|Maldives|Comoros|Cabo Verde|Fiji|Kiribati|Marshall Islands|Micronesia|Nauru|Palau|Samoa|Tonga|Tuvalu|Vanuatu|Saint Kitts and Nevis|Saint Lucia|Saint Vincent|Dominica|Grenada|Trinidad and Tobago|Antigua and Barbuda|São Tomé and Príncipe|Timor-Leste|Bahrain|Dominican Republic|Haiti'.split(
    '|',
  ),
);
/* id: icon, name, price, yearly income, public opinion, fame */
const BUILD = {
  house: ['🏠', 'Houses', 2e5, 1.6e4, 1, 0],
  mall: ['🏬', 'Mall', 5e6, 5e5, 2, 1],
  factory: ['🏭', 'Factory', 2e7, 2.4e6, -2, 0],
  data: ['🖥️', 'Data center', 2e8, 3e7, -9, 2],
  casino: ['🎰', 'Casino', 5e7, 7e6, -4, 3],
  park: ['🌳', 'Public park', 1e6, 0, 8, 2],
  stadium: ['🏟️', 'Stadium', 3e8, 2e7, 7, 8],
  statue: ['🗽', 'Statue of you', 1e7, 0, -5, 10],
};
const land = () => (X().land = X().land || {});
const myLands = () => (X().owned = X().owned || {});
const landsOwned = () => Object.keys(X().owned || {});
const builtOf = t => Object.values(X().land || {}).reduce((s, g) => s + Object.values(g).filter(v => v === t).length, 0);
const priceIn = (n, t) => Math.round((BUILD[t][2] * econ(n) * (myLands()[n] ? 0.5 : 1)) / 100) * 100;
const countryPrice = n => Math.round(C(n).pop * C(n).pc * 3e9);
const PLOTS = 20;
let pwAt = '';
function mapSheet(n = pwAt || S.loc, note = '') {
  pwAt = n;
  const g = land()[n] || {},
    mine = myLands()[n];
  sheet(`<h2>🗺️ ${esc(n)}${mine ? ' · yours' : ''}</h2>${note}
  <select id="pwCountry" aria-label="Choose a country" style="width:100%">${WORLD.map(c => `<option ${c.n === n ? 'selected' : ''}>${esc(c.n)}</option>`).join('')}</select>${btn('pwGo', '', 'Open that map')}
  <p class="sm mut">Central district. Tap an empty plot to build.</p>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">${Array.from({ length: PLOTS }, (_, i) => `<button class="btn" style="margin:0;min-height:56px;font-size:24px;text-align:center" data-a="pwPlot" data-p="${i}" aria-label="Plot ${i + 1}: ${g[i] ? BUILD[g[i]][1] : 'empty'}">${g[i] ? BUILD[g[i]][0] : '＋'}</button>`).join('')}</div>
  ${ISLES.has(n) && !mine ? btn('pwBuy', '', 'Buy the whole island', money(countryPrice(n))) : ''}${mine && X().coin && X().coin.land !== n ? btn('pwCurrency', '', 'Make your coin its money') : ''}${btn('closeSheet', '', 'Close')}`);
}
ACT.pwMap = () => mapSheet(S.loc);
ACT.pwGo = () => mapSheet($('#pwCountry').value);
ACT.pwPlot = i => {
  const t = land()[pwAt]?.[i];
  if (t) return mapSheet(pwAt, `<p>${BUILD[t][0]} ${BUILD[t][1]}: earns ${money(BUILD[t][3] * econ(pwAt))} a year.</p>`);
  sheet(
    `<h2>Build in ${esc(pwAt)}</h2>${Object.entries(BUILD)
      .map(([k, b]) =>
        btn(
          'pwBuild',
          i + '|' + k,
          b[0] + ' ' + b[1],
          money(priceIn(pwAt, k)) +
            (b[3] ? ' · earns ' + money(b[3] * econ(pwAt)) + '/yr' : '') +
            (b[4] < 0 ? ' · people hate it' : ''),
        ),
      )
      .join('')}${btn('pwBack', '', 'Back')}`,
  );
};
ACT.pwBack = () => mapSheet(pwAt);
ACT.pwBuild = v => {
  const [i, t] = String(v).split('|'),
    b = BUILD[t];
  if (!b || age() < 18 || land()[pwAt]?.[i]) return;
  if (!pay(priceIn(pwAt, t))) return;
  (land()[pwAt] = land()[pwAt] || {})[i] = t;
  /* on your own island nobody gets a say */
  fx({ pub: myLands()[pwAt] ? Math.max(0, b[4]) : b[4], fame: b[5] });
  logAdd('You built: ' + b[1] + ' in ' + pwAt + '.', 'g');
  save();
  render();
  mapSheet(pwAt);
};
ACT.pwBuy = () => {
  if (!ISLES.has(pwAt) || myLands()[pwAt] || age() < 18) return;
  if (!pay(countryPrice(pwAt))) return;
  myLands()[pwAt] = 1;
  fx({ fame: 40, und: 10 });
  S.news.unshift({ t: S.t, h: S.name + ' buys the whole of ' + pwAt, k: 'good' });
  save();
  render();
  mapSheet(pwAt, '<p class="good">The whole island is yours. Building here is half price.</p>');
};
YEAR_HOOKS.unshift(() => {
  let sum = 0;
  for (const [n, g] of Object.entries(X().land || {}))
    for (const t of Object.values(g)) sum += BUILD[t][3] * econ(n) * (myLands()[n] ? 1.5 : 1);
  if (sum) {
    S.cash += Math.round(sum);
    logAdd('Your buildings earned ' + money(sum) + '.', 'g');
  }
  if (NPCE.auto && builtOf('data') && chance(0.15)) queueScene(protestScene());
});
function protestScene() {
  return {
    icon: '📢',
    title: 'Protest at your data center',
    body: `<p>Crowds at the gate: power bills, water, noise. One sign reads “Go home, ${esc(nickname())}.”</p>`,
    choices: [
      {
        t: 'Pay for their bills',
        sub: money(cost(2e6)),
        off: S.cash < cost(2e6),
        do: () => (pay(cost(2e6)), fx({ pub: 6 }), 'The crowd thins out.'),
      },
      { t: 'Ignore them', do: () => (fx({ pub: -6, fame: 3 }), 'It is on every channel.') },
    ],
  };
}

/* ---------- your own money ---------- */
const coinWorth = () => (X().coin ? X().coin.bag * X().coin.px : 0);
function coinSheet(note = '') {
  const c = X().coin;
  if (!c)
    return sheet(
      `<h2>🪙 Make your own coin</h2>${note}<input id="pwName" maxlength="20" aria-label="Coin name" placeholder="Name your coin" style="width:100%">${btn('pwMint', '', 'Launch it', money(cost(1e6)))}${btn('closeSheet', '', 'Close')}`,
    );
  sheet(`<h2>🪙 ${esc(c.name)}</h2>${note}<div class="rowx"><span>Price</span><b>$${c.px.toPrecision(3)}</b></div><div class="rowx"><span>You hold</span><b>${Math.round(c.bag / 1e6)}M coins</b></div><div class="rowx"><span>Worth on paper</span><b>${money(coinWorth())}</b></div>${c.land ? `<p class="sm good">Official money of ${esc(c.land)}.</p>` : ''}
  ${btn('pwCoin', 'hype', 'Hype it', 'once a year · your fame lifts the price')}${btn('pwCoin', 'sell', 'Sell a tenth', 'the price drops a little')}${btn('pwCoin', 'rug', 'Pull the rug', 'sell everything, kill the coin: a crime', 'warn')}${btn('closeSheet', '', 'Close')}`);
}
ACT.pwCoinOpen = () => coinSheet();
ACT.pwMint = () => {
  const name = underName('pwName');
  if (X().coin || age() < 18) return;
  if (!name) return toast('Type a name for your coin');
  if (!pay(cost(1e6))) return;
  X().coin = { name, px: 0.002 * (1 + (S.fame || 0) / 20), bag: 5e8 };
  logAdd('You launched ' + name + '.', 'g');
  save();
  coinSheet();
};
ACT.pwCoin = k => {
  const c = X().coin;
  if (!c) return;
  if (k === 'hype') {
    if (c.hyped === age()) return toast('Once a year');
    c.hyped = age();
    c.px *= 1 + (S.fame || 0) / 100 + rnd() * 0.4;
  } else {
    const q = k === 'rug' ? c.bag : Math.ceil(c.bag / 10);
    if (q < 1) return;
    /* a rug sells into a collapsing market, so it fetches half */
    earn(Math.round(q * c.px * (k === 'rug' ? 0.5 : 1)));
    c.bag -= q;
    c.px *= 0.9;
  }
  if (k === 'rug') {
    delete X().coin;
    X().rugged = 1;
    fx({ pub: -25, m: -15, und: 15, fame: 10 });
    const m = charge(between(18, 48));
    save();
    render();
    return sheet(`<h2>The rug is gone</h2>${m}${btn('closeSheet', '', 'Close')}`);
  }
  save();
  render();
  coinSheet();
};
ACT.pwCurrency = () => {
  const c = X().coin;
  if (!c || !myLands()[pwAt]) return;
  c.land = pwAt;
  c.px *= 5;
  save();
  mapSheet(pwAt, '<p class="good">Everyone there now spends your coin.</p>');
};
YEAR_HOOKS.unshift(() => {
  const c = X().coin;
  if (c) c.px = Math.max(1e-6, c.px * Math.exp(gauss() * (c.land ? 0.15 : 0.6) + (S.fame || 0) / 600 - 0.04));
});

/* ---------- where it all lives ---------- */
const powLife = VIEW.life;
VIEW.life = el => {
  powLife(el);
  if (age() < 16) return;
  const t = titles();
  el.insertAdjacentHTML(
    'beforeend',
    `<div class="card"><h3>Fame and power</h3><div class="sm"><b>${fameTier()}</b>${t.length ? ' · they call you ' + esc(t.slice(0, 3).join(', ')) : ''}</div>${meter(S.fame || 0, 'Fame')}${unstoppable() ? `<p class="sm good">Unstoppable until age ${X().unstop}.</p>` : ''}${btn('pwPress', '', 'Hold a press conference')}${btn('pwMap', '', 'Country maps', 'build, data centres, buy islands')}${btn('pwCoinOpen', '', X().coin ? esc(X().coin.name) : 'Make your own coin')}</div>`,
  );
};
