/* ===== things your property can do: islands, using assets, an investor, warheads ===== */
const myStuff = () => X().inv || [];
const assetId = e => (e.id = e.id || S.uid++);
const catOf = e => (e.k === 's' ? AL[e.i][0] : e.k === 'h' ? 'Cars' : 'Art');
const isIsle = e => e.k === 's' && catOf(e) === 'Islands';

/* ---- islands ---- */
const SEAS = [
  [8, -150],
  [-18, -130],
  [25, -45],
  [-30, -15],
  [-20, 75],
  [12, 135],
  [35, -160],
  [-42, 100],
  [2, -25],
  [15, 62],
  [-8, 165],
  [42, -40],
];
const islePos = e => {
  const [lat, lon] = SEAS[assetId(e) % SEAS.length];
  return mapXY({ lat, lon });
};
/* [id, label, cost, yearly income, reputation effects, what happens] */
const BUILDS = [
  ['tower', 'Build a skyscraper', 8e6, 9e5, { biz: 6, fame: 4 }, 'A glass needle rises out of the palm trees.'],
  ['chip', 'Develop an AI chip lab', 25e6, 3.6e6, { biz: 10, I: 2 }, 'Engineers arrive with crates and very little sleep.'],
  ['resort', 'Open a luxury resort', 5e6, 7e5, { pub: 4, hap: 8 }, 'Honeymooners love it. So do the crabs.'],
  ['data', 'Run a data centre', 9e6, 11e5, { biz: 5 }, 'It hums all night. The fish complain.'],
  ['rocket', 'Build a rocket pad', 40e6, 4.5e6, { fame: 10, pol: 4 }, 'First launch: loud, bright, mostly upward.'],
  ['nature', 'Make a wildlife sanctuary', 2e6, 5e4, { pub: 10, m: 10 }, 'Turtles have officially accepted you.'],
  ['bank', 'Found a private offshore bank', 12e6, 2e6, { und: 12, m: -6 }, 'No windows. Excellent air conditioning.'],
  ['film', 'Build a film studio', 6e6, 8e5, { fame: 8 }, 'Three movies and one scandal in the first year.'],
  ['bunker', 'Dig a doomsday bunker', 3e6, 0, { H: 4, S: 4 }, 'Eight years of canned peaches. You feel very safe.'],
  ['park', 'Open a theme park', 15e6, 2.2e6, { pub: 6, fame: 5 }, 'The mascot is you. It is slightly frightening.'],
  ['solar', 'Cover it in solar farms', 4e6, 5e5, { pub: 5, biz: 3 }, 'The sun now pays you rent.'],
  [
    'nation',
    'Declare it your own country',
    50e6,
    1.5e6,
    { fame: 20, pol: -10 },
    'You have a flag, an anthem and one angry neighbour.',
  ],
];
function isleSheet(id, note) {
  const e = myStuff().find(o => o.id === +id);
  if (!e) return;
  const has = e.builds || [];
  sheet(
    `<h2>🏝️ ${esc(AL[e.i][1])}</h2>${note || ''}<p class="mut sm">Marked purple on your World map. ${has.length} project(s) · ${money(isleIncome(e))}/yr</p>${BUILDS.map(b => (has.includes(b[0]) ? `<div class="sm good">✔ ${b[1]}</div>` : btn('build', e.id + '|' + b[0], b[1], money(b[2]) + (b[3] ? ' · earns ' + money(b[3]) + '/yr' : '')))).join('')}${crewCard(e)}${btn('closeSheet', '', 'Close')}`,
  );
}
const isleIncome = e => (e.builds || []).reduce((s, id) => s + BUILDS.find(b => b[0] === id)[3], 0) + LABOUR_PAY(e);
ACT.isle = id => isleSheet(id);
ACT.build = v => {
  const [id, k] = v.split('|'),
    e = myStuff().find(o => o.id === +id),
    b = BUILDS.find(b => b[0] === k);
  if (!e || !b || (e.builds || []).includes(k) || !pay(b[2])) return;
  (e.builds = e.builds || []).push(k);
  e.v += Math.round(b[2] * 0.7);
  fx(b[4]);
  publish(S.name + ': ' + b[1].toLowerCase() + ' on a private island', 'home', 'neutral');
  save();
  render();
  isleSheet(id, `<p class="good">${b[5]}</p>`);
};
YEAR_HOOKS.push(() => {
  const inc = myStuff().reduce((s, e) => s + (e.builds || e.labour ? isleIncome(e) : 0), 0);
  if (inc) earn(inc);
});

/* ---- use what you own ---- */
/* [label, cost, effects, meet someone?, lines] */
const DRIVE = [
  [
    'Go for a drive',
    50,
    { hap: 7 },
    0,
    ['Windows down, bad singing, perfect.', 'You take the long way twice.', 'A dog in the next car approves of you.'],
  ],
  [
    'Give someone a lift',
    30,
    { pub: 2, m: 2 },
    1,
    ['They talk the whole way. You learn about their cousin.', 'You drop them off and they insist on swapping numbers.'],
  ],
  [
    'Street race at midnight',
    500,
    { und: 4, hap: 5 },
    0,
    ['You win by a bumper.', 'You lose, loudly.', 'Blue lights. You take a very calm side street.'],
  ],
  [
    'Road trip',
    600,
    { hap: 12, C: 1 },
    1,
    ['Three days, one flat tyre, a great story.', 'You find the best noodle stall on earth.'],
  ],
];
const HOME = [
  [
    'Throw a party',
    1500,
    { hap: 10, C: 1 },
    1,
    [
      'Somebody is asleep in your bathtub.',
      'The neighbours came to complain and stayed till four.',
      'A chandelier did not survive. Worth it.',
    ],
  ],
  [
    'Host a dinner for powerful people',
    8000,
    { pol: 4, biz: 3 },
    1,
    ['A minister admits something over dessert.', 'Two deals and one feud before the soup.'],
  ],
  [
    'Open it to tourists for a day',
    200,
    { pub: 4, fame: 2 },
    0,
    ['Forty strangers judge your curtains.', 'A child asks if you are the butler.'],
  ],
];
const USES = {
  Cars: DRIVE,
  Apartments: HOME,
  Houses: HOME,
  Mansions: HOME,
  Commercial: [['Host a conference', 5000, { biz: 5, fame: 2 }, 1, ['The coffee ran out and so did the patience.']]],
  Yachts: [
    ['Throw a yacht party', 20000, { hap: 14, fame: 4 }, 1, ['Someone very famous falls in the sea.']],
    ['Sail somewhere quiet', 3000, { H: 6, hap: 8 }, 0, ['No phone signal. Bliss.']],
  ],
  Jets: [
    ['Fly to close a deal', 30000, { biz: 8, pol: 2 }, 1, ['You sign at 30,000 feet.']],
    ['Fly friends to dinner abroad', 45000, { hap: 14, C: 2 }, 0, ['They will never stop talking about it.']],
  ],
  Skyscrapers: [['Hold a rooftop summit', 40000, { pol: 6, fame: 4 }, 1, ['Below you, the whole city looks like paperwork.']]],
  Museums: [['Put on a grand exhibition', 25000, { pub: 8, fame: 5 }, 1, ['Queues around the block.']]],
  Casinos: [['Host a high-roller night', 50000, { und: 5, biz: 4 }, 1, ['A prince loses a horse.']]],
  Nightclubs: [['Run a guest-list night', 8000, { fame: 4, hap: 8 }, 1, ['The bouncer turns away your own lawyer.']]],
  Tech: [['Launch a product', 100000, { biz: 10, fame: 4 }, 0, ['The demo crashes, then goes viral anyway.']]],
  Military: [['Run a private drill', 80000, { P: 3, und: 3 }, 0, ['Very loud. The neighbours reconsider everything.']]],
  Offshore: [['Move papers offshore', 25000, { und: 6, m: -4 }, 0, ['A lot of files take a sudden holiday.']]],
  Space: [['Broadcast from orbit', 500000, { fame: 18, pub: 6 }, 0, ['A billion people watch you float a pen.']]],
  Art: [['Show it off to guests', 500, { fame: 3, C: 1 }, 1, ['Nobody understands it. Everybody nods.']]],
};
const usesOf = e => USES[catOf(e)] || [];
function useSheet(id, note) {
  const e = myStuff().find(o => o.id === +id);
  if (!e) return;
  const x = X();
  x.used = x.used || {};
  const home = e.k === 's' && ['Houses', 'Mansions', 'Commercial'].includes(catOf(e));
  sheet(
    `<h2>${esc(itemName(e))}</h2>${note || ''}${usesOf(e)
      .map((u, i) => btn('use', id + '|' + i, u[0], x.used[id + '|' + i] === age() ? 'done this year' : money(u[1])))
      .join(
        '',
      )}${home && !e.museum ? btn('museum', id, 'Turn it into a museum', myStuff().some(o => o.k === 'a') ? 'your art goes on the walls' : 'you need at least one artwork') : ''}${e.museum ? '<div class="sm good">✔ Running as your museum</div>' : ''}${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.uses = id => useSheet(id);
ACT.use = v => {
  const [id, i] = v.split('|'),
    e = myStuff().find(o => o.id === +id),
    u = e && usesOf(e)[+i],
    x = X();
  if (!u || inside() || age() < 18) return;
  x.used = x.used || {};
  if (x.used[v] === age()) return toast('Once a year is plenty');
  if (e.rent === 1 && RE.includes(catOf(e))) return toast('Tenants live there. Stop renting first.');
  if (!pay(u[1])) return;
  x.used[v] = age();
  fx(u[2]);
  let met = '';
  if (u[3]) {
    const n = mkNpc({
      cn: S.loc,
      age: clamp(age() + between(-10, 15), 19, 80),
      cat: 'contact',
      role: 'Met through your ' + catOf(e).toLowerCase(),
      bond: between(12, 35),
      cls: chance(0.3) ? 'rich' : '',
    });
    met = `<p>You meet <b>${esc(n.name)}</b>.</p>`;
  }
  logAdd(u[0] + ': ' + itemName(e) + '.', 'g');
  save();
  render();
  hubRender();
  useSheet(id, `<p>${fresh('use_' + u[0], u[4])}</p>${met}`);
};
ACT.museum = id => {
  const e = myStuff().find(o => o.id === +id);
  if (!e || e.museum) return;
  if (!myStuff().some(o => o.k === 'a')) return toast('Buy art first (Assets, Black market)');
  e.museum = 1;
  e.rent = 0;
  fx({ pub: 8, fame: 6 });
  save();
  useSheet(id, '<p class="good">Ribbon cut. Tickets sold.</p>');
};
YEAR_HOOKS.push(() => {
  const art = myStuff()
    .filter(o => o.k === 'a')
    .reduce((s, o) => s + o.v, 0);
  if (myStuff().some(o => o.museum) && art) earn(art * 0.04);
});
/* someone asks for a ride now and then */
MONTH_HOOKS.push(() => {
  if (age() >= 18 && !inside() && chance(0.02) && myStuff().some(e => catOf(e) === 'Cars')) later('lift', 1, {});
});
CQ.lift = () => {
  const n = pick(liveNpcs().filter(n => n.age >= 6 && !n.pr));
  if (!n || !myStuff().some(e => catOf(e) === 'Cars')) return;
  return {
    icon: '🚗',
    title: 'Can you give me a ride?',
    body: bubbleHTML({ t: n.first + ' here. My bus gave up on life. Can you drive me?', en: '', lang: 'en' }),
    choices: [
      {
        t: 'Get in',
        do: () => (
          (n.bond += 8),
          fx({ hap: 3 }),
          bubbleHTML({ t: 'You are a legend. I owe you a tank of something.', en: '', lang: 'en' })
        ),
      },
      {
        t: 'Charge them fuel money',
        do: () => ((n.bond -= 3), (S.cash += 20), 'They pay ' + money(20) + ' and stare out of the window.'),
      },
      { t: 'Pretend you did not see the message', do: () => ((n.bond -= 6), 'Read at once. No reply. They noticed.') },
    ],
  };
};

/* ---- hired investor ---- */
const INVESTORS = [
  'Dana Whitlock',
  'Marcus Oyelaran',
  'Priya Raman',
  'Viktor Hale',
  'Sofia Lind',
  'Benny "The Sure Thing" Kane',
  'Grace Uchida',
  'Otto Ferris',
];
const invFirm = () => {
  const x = X();
  if (x.firmY !== age()) {
    x.firmY = age();
    x.cands = shuffle(INVESTORS)
      .slice(0, 3)
      .map(name => {
        const cred = between(15, 95);
        return {
          name,
          cred,
          fee: Math.round(2 + cred / 10),
          crook: chance((100 - cred) / 180) ? 1 : 0,
          yrs: between(1, 25),
          ret: 0,
        };
      });
  }
  return x.cands;
};
const CRED = c => (c >= 75 ? 'Strong record' : c >= 50 ? 'Decent record' : c >= 30 ? 'Patchy record' : 'Very thin record');
function investorCard() {
  const x = X(),
    h = x.hired;
  if (h)
    return `<div class="card"><h3>Your investor: ${esc(h.name)}</h3><div class="sm mut">${CRED(h.cred)} · ${DEALS[h.deal || 'share'](h)}</div>${(h.lock || 0) > age() ? `<p class="sm good">Marinating until you are ${h.lock}. No yearly reports.</p>` : ''}${marBox()}${btn('invLock', '', 'Marinate it', 'no payouts or reports until then')}<div class="rowx"><span>Managing</span><b>${money(h.pot)}</b></div><div class="rowx"><span>Profit paid to you</span><b class="good">${money(h.paid || 0)}</b></div>${h.note ? `<p class="sm">${esc(h.note)}</p>` : ''}${btn('invDeal', '', 'Switch the deal', h.deal === 'salary' ? 'to profit share' : 'to salary, you keep all profit')}${btn('invAdd', '10000', 'Add ' + money(10000))}${btn('invAdd', '1000000', 'Add ' + money(1e6))}${btn('invOut', '', 'Take it all back and part ways', money(h.pot))}</div>`;
  return `<div class="card"><h3>Hire an investor</h3><p class="sm mut">Judge the credibility before you hand over money. Some vanish with it.</p>${invFirm()
    .map(
      (c, i) =>
        `<div class="card"><b>${esc(c.name)}</b><div class="sm">${CRED(c.cred)} · credibility ${c.cred}/100 · ${c.yrs} years · fee ${c.fee}%</div>${btn('invHire', i + '|salary', 'Hire: you keep all profit', money(10000) + ' · salary 3% a year')}${btn('invHire', i + '|share', 'Hire: share the profit', money(10000) + ' · they take ' + (20 + c.fee) + '% of gains')}</div>`,
    )
    .join('')}</div>`;
}
const DEALS = {
  salary: () => 'you keep all profit, salary 3% a year',
  share: h => `they take ${20 + h.fee}% of each profit`,
};
ACT.invDeal = () => {
  const h = X().hired;
  if (!h) return;
  h.deal = h.deal === 'salary' ? 'share' : 'salary';
  hr();
};
ACT.invHire = v => {
  const [i, deal = 'share'] = String(v).split('|'),
    c = invFirm()[+i];
  if (!c || X().hired || age() < 18 || !pay(10000)) return;
  X().hired = Object.assign({ pot: 10000, in: 10000, deal, paid: 0 }, c);
  hr();
};
ACT.invAdd = v => {
  const h = X().hired;
  if (!h || !pay(+v)) return;
  h.in = (h.in ?? h.pot) + +v;
  h.pot += +v;
  hr();
};
ACT.invOut = () => {
  const h = X().hired;
  if (!h) return;
  earn(h.pot);
  delete X().hired;
  X().firmY = -1;
  hr();
};
YEAR_HOOKS.push(() => {
  const h = X().hired;
  if (!h) return;
  if (h.crook && chance(0.35)) {
    logAdd(h.name + ' vanished with ' + money(h.pot) + '.', 'b');
    toast(h.name + ' ran off with your money');
    addFoe(h.name, 'scammed you out of ' + money(h.pot));
    delete X().hired;
    return;
  }
  const r = clamp((h.cred - 35) / 300 + gauss() * (0.22 - h.cred / 600), -0.6, 0.9),
    gain = Math.round(h.pot * r),
    firm = pick(['Orion', 'Kita', 'Luma', 'Atlas', 'Zenith', 'Harbor']) + ' ' + pick(['Foods', 'Tech', 'Shipping', 'Energy']);
  h.in = h.in ?? h.pot;
  h.pot += gain;
  /* the salary is owed in good years and bad; a share only comes out of profit */
  const fee = Math.round(h.deal === 'salary' ? h.pot * 0.03 : (Math.max(0, h.pot - h.in) * (20 + h.fee)) / 100);
  h.pot -= fee;
  /* everything above what you put in is profit, and it lands in your cash */
  /* marinating money is left in and earns a little extra */
  const locked_ = (h.lock || 0) > age();
  if (locked_) h.pot += Math.round(h.pot * 0.03);
  const out = locked_ ? 0 : Math.max(0, h.pot - h.in);
  h.pot -= out;
  h.paid = (h.paid || 0) + out;
  S.cash += out;
  h.last = Math.round(r * 100);
  h.note = `${year()}: bought into ${firm}, ${gain >= 0 ? 'made ' + money(gain) : 'lost ' + money(-gain)}. Their cut ${money(fee)}, yours ${money(out)}.`;
  if (!locked_) logAdd(h.name + ' ' + h.note.slice(h.note.indexOf(':') + 2), gain >= 0 ? 'g' : 'b');
});

/* ---- warheads: a very bad idea, with three warnings ---- */
const NUKE = 5e8;
const arsenal = () => (X().arsenal = X().arsenal || { n: 0, warn: 0, to: '' });
const canArm = () =>
  age() >= 21 && !inside() && !exPres() && (S.pres || tl() >= 2 || myStuff().some(e => catOf(e) === 'Military'));
function armSheet(note) {
  const a = arsenal(),
    who = S.pres ? 'a rival government' : 'the president';
  sheet(
    `<h2>☢️ Arsenal</h2>${note || ''}<p class="sm mut">Warheads: ${a.n} · warnings sent: ${a.warn}/3</p>${canArm() ? btn('nukeBuy', '', 'Buy a warhead', money(NUKE) + ' · very illegal') : '<p class="mut">You need to be president, a billionaire or own a military base.</p>'}${a.n ? (a.warn < 3 ? btn('nukeWarn', '', 'Threaten ' + who, 'warning ' + (a.warn + 1) + ' of 3', 'warn') : btn('nukeDrop', '', 'Drop it', 'there is no coming back', 'warn') + btn('nukeCalm', '', 'Stand down')) : ''}${canStrike() ? btn('strike', '', '🎯 Strike room', 'missiles, nukes, antimatter') : ''}${mercBtns()}${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.arsenal = () => armSheet();
ACT.nukeBuy = () => {
  if (!canArm() || !pay(NUKE, true)) return;
  arsenal().n++;
  addHeat(20);
  fx({ und: 10, m: -10 });
  save();
  armSheet('<p>A crate, a manual and a man who never gives his name.</p>');
};
const THREATS = [
  ['Listen carefully. I have something you cannot argue with.', 'Is this a joke? Security, is this a joke?!'],
  [
    'That was your first warning. This is the second. Do not waste it.',
    'Please. Let us talk. What do you want? Money? A ministry?',
  ],
  ['Last warning. After this, there are no more words.', 'My God. You would actually do it. Evacuate. EVACUATE!'],
];
ACT.nukeWarn = () => {
  const a = arsenal();
  if (!a.n || a.warn >= 3) return;
  const t = THREATS[a.warn++];
  fx({ und: 6, pol: -8, fame: 6 });
  addHeat(12);
  if (a.warn === 3 && !S.pres) earn(2e8);
  publish('Unnamed figure issues warning ' + a.warn + ' to the government', 'world', 'bad');
  save();
  armSheet(
    bubbleHTML({ t: t[0], en: '', lang: 'en' }, 1) +
      bubbleHTML({ t: t[1], en: '', lang: 'en' }) +
      (a.warn === 3 && !S.pres ? '<p class="good">They quietly wire you hush money.</p>' : ''),
  );
};
ACT.nukeCalm = () => {
  arsenal().warn = 0;
  save();
  armSheet('<p>You stand down. Half the planet exhales without knowing why.</p>');
};
ACT.nukeDrop = () => {
  const a = arsenal();
  if (!a.n || a.warn < 3) return;
  a.n--;
  a.warn = 0;
  const place = pick(WORLD.filter(c => c.n !== S.loc)).n,
    dead = killPop(place, between(20000, 900000));
  S.flags.kills = (S.flags.kills || 0) + dead;
  fx({ m: -100, pub: -60, pol: -50, fame: 40, und: 30, hap: -30 });
  addHeat(100);
  publish('A warhead strikes ' + place + '. The world holds ' + S.name + ' responsible', 'world', 'bad');
  logAdd('You did the unforgivable. ' + dead.toLocaleString() + ' people are gone.', 'b');
  save();
  render();
  armSheet(`<p class="bad">Silence, then every screen on earth. ${dead.toLocaleString()} people. Your name is on all of it.</p>`);
  boom('n', 'Detonation over ' + place, [place, popNow(place) + dead, popNow(place)]);
};
askFirst('nukeDrop', () => 'Really drop it? This cannot be undone.');
askFirst('nukeBuy', () => 'Spend ' + money(NUKE) + ' on a warhead?');
askFirst('invOut', () => 'Take your money back and let the investor go?');
