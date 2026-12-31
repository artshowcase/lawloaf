/* ===== your own company: pick a trade, develop its parts, launch products, raise money. State is X().co ===== */
/* part id: [name, drawing, five spec levels] */
const PART = {
  chip: ['Processor chip', 'chip', '12nm 4-core,7nm 6-core,5nm 8-core,3nm 10-core AI,2nm 16-core AI'],
  lcd: ['Display panel', 'screen', 'HD LCD 60Hz,Full HD LCD 90Hz,OLED 120Hz,LTPO OLED 144Hz,MicroLED 240Hz'],
  cell: ['Battery cell', 'battery', '3000mAh,4000mAh,5000mAh fast charge,6000mAh silicon,Solid state'],
  optic: ['Camera module', 'lens', '12MP single,48MP dual,50MP triple,200MP periscope,1-inch sensor cine'],
  os: ['Software', 'code', 'Basic firmware,App store,Smooth OS,On-device AI,Own ecosystem'],
  look: ['Industrial design', 'design', 'Plain case,Slim body,Metal and glass,Titanium frame,Award winner'],
  audio: ['Sound drivers', 'speaker', 'Stereo,Deep bass,Noise cancelling,Spatial audio,Studio grade'],
  motor: ['Motor', 'engine', 'Standard motor,Quiet motor,Brushless,High torque,Magnet direct drive'],
  engine: ['Powertrain', 'engine', '1.0L petrol,Turbo,Hybrid,Long-range electric,Tri-motor 1000hp'],
  chassis: ['Frame and body', 'frame', 'Steel,High-strength steel,Aluminium,Carbon fibre,Active aero carbon'],
  safety: ['Safety systems', 'glasses', 'Basic,Certified,Five star,Driver assist,Self-driving'],
  stone: ['Gemstones', 'gem', 'Quartz,Sapphire,Ruby and emerald,Flawless diamond,Royal collection'],
  metal: ['Precious metal', 'frame', 'Plated,Sterling silver,18k gold,Platinum,Signature alloy'],
  fabric: ['Materials', 'cloth', 'Polyester,Cotton,Full-grain leather,Cashmere and silk,Lab-grown luxury'],
  wood: ['Timber and foam', 'cloth', 'Chipboard,Pine,Oak,Walnut,Heirloom hardwood'],
  recipe: ['Recipe', 'flask', 'Generic,Tasty,Signature,Chef made,Cult favourite'],
  formula: ['Formula', 'flask', 'Basic,Tested,Patented,Breakthrough,World first'],
  story: ['Content', 'film', 'Rough cut,Solid,Gripping,Award bait,Masterpiece'],
  expert: ['Experts', 'appraise', 'Intern,Certified,Senior,World authority,Museum trusted'],
  plant: ['Factory', 'build', 'Rented shed,Small line,Automated line,Giga plant,Lights-out factory'],
  brand: ['Marketing', 'mega', 'Flyers,Social ads,TV spots,Celebrity face,Global icon'],
};
/* id, name, drawing, size (founding money in dollars), parts */
const IND = `phone|Phones|phone|2000000|chip,lcd,cell,optic,os,look
laptop|Laptops|laptop|2500000|chip,lcd,cell,os,look
tv|Televisions|tv|3000000|lcd,chip,audio,look
tablet|Tablets|tablet|2000000|chip,lcd,cell,os
console|Game consoles|console|4000000|chip,os,story,look
headset|Headphones|headphones|800000|audio,cell,look
speaker|Speakers|speaker|700000|audio,cell,look
camera|Cameras|camera|1800000|optic,chip,os,look
swatch|Smartwatches|watch|1200000|chip,lcd,cell,os,look
drone|Drones|drone|1500000|motor,cell,optic,os
robot|Robots|robot|5000000|chip,motor,os,chassis
chips|Chip foundry|chip|9000000|chip,plant
apps|Apps and software|app|300000|os,look,brand
vr|VR headsets|vr|3000000|chip,lcd,optic,os
router|Networking|router|900000|chip,os,look
sofa|Furniture|sofa|600000|wood,fabric,look
fridge|Refrigerators|fridge|2000000|motor,look,plant
washer|Washing machines|washer|2000000|motor,os,look
aircon|Air conditioners|aircon|1800000|motor,chip,look
lamp|Lighting|lamp|400000|look,metal,plant
cook|Cookware|pan|500000|metal,look,plant
bed|Mattresses|bed|600000|wood,fabric,brand
vacuum|Vacuum cleaners|vacuum|900000|motor,cell,look
paint|Paints|paint|700000|formula,plant,brand
car|Cars|car|12000000|engine,chassis,safety,os,look
moto|Motorcycles|moto|4000000|engine,chassis,look
bike|Bicycles|bike|500000|chassis,look,brand
plane|Aircraft|plane|40000000|engine,chassis,safety,os
boat|Boats and yachts|boat|6000000|engine,chassis,look
train|Trains|train|20000000|engine,chassis,safety
truck|Trucks|truck|10000000|engine,chassis,safety
rocket|Space rockets|rocket|50000000|engine,chassis,chip,safety
scoot|E-scooters|scooter|600000|motor,cell,look
jewel|Jewellery|jewel|1500000|stone,metal,look,brand
luxw|Luxury watches|luxwatch|3000000|metal,stone,look,brand
shoe|Sneakers|shoe|900000|fabric,look,brand
wear|Clothing|shirt|500000|fabric,look,brand
bags|Handbags|bag|800000|fabric,metal,look,brand
scent|Perfume|perfume|700000|formula,look,brand
beauty|Cosmetics|makeup|900000|formula,brand,look
eyes|Eyewear|glasses|700000|metal,look,brand
soda|Soft drinks|soda|1500000|recipe,plant,brand
cafe|Coffee chain|coffee|800000|recipe,look,brand
choc|Chocolate|choco|900000|recipe,plant,brand
diner|Restaurant chain|food|700000|recipe,look,brand
frozen|Frozen food|frozen|1500000|recipe,plant,brand
pharma|Medicine|medicine|15000000|formula,expert,plant
toys|Toys|toy|600000|look,story,brand
music|Musical instruments|guitar|600000|wood,metal,look
books|Publishing|book|300000|story,look,brand
apprs|Appraisal house|appraise|400000|expert,brand,os
games|Game studio|game|1200000|story,os,brand
films|Film studio|film|8000000|story,optic,brand
solar|Solar panels|solar|4000000|formula,plant,chip
batt|Battery maker|battery|6000000|cell,formula,plant
build|Construction|build|5000000|plant,safety,look
hotel|Hotels|hotel|8000000|expert,look,brand
airline|Airlines|plane|30000000|engine,safety,brand
water|Water systems|water|6000000|motor,plant,safety`
  .split('\n')
  .map(r => {
    const [id, name, art, size, parts] = r.split('|');
    return { id, name, art, size: +size, parts: parts.split(',') };
  });
const indOf = id => IND.find(i => i.id === id);
const coCost = i => cost(indOf(i).size);
const co = () => X().co;
const coOpen = () => age() >= 18 && !inside() && !S.ended && !shut();
/* engineers make research cheaper, up to half price */
const partCost = (c, k) =>
  cost(indOf(c.ind).size * 0.08 * (c.parts[k] + 1) ** 1.6 * (1 - 0.05 * Math.min(10, (c.staff || {}).eng || 0)));
/* older companies get the newer fields the first time they are opened */
function coFix(c) {
  c.staff = c.staff || { eng: 0, mkt: 0, ops: 0 };
  if (c.morale == null) c.morale = 70;
  c.area = c.area || 0;
  c.hist = c.hist || [];
  if (!c.rivals)
    c.rivals = ['Vantor', 'Kessai', 'Brightline'].map((n, k) => ({ n: n + ' ' + indOf(c.ind).name, q: 0.8 + k * 0.7 }));
  return c;
}
const coShare = c => c.inv.reduce((a, b) => a - b.share, 100 - (c.ipo || 0));
/* c.put is investor money: it can be spent on the business but never pocketed */
const coFree = c => Math.max(0, c.funds - (c.put || 0));
const coQual = c => indOf(c.ind).parts.reduce((a, k) => a + c.parts[k], 0) / indOf(c.ind).parts.length;
const bar = (on, a, p, label, sub, cls) =>
  `<button class="btn ${cls || ''}" data-a="${a}" data-p="${p}" ${on ? '' : 'disabled'}>${label}<small>${sub}</small></button>`;
const coNote = t => `<p class="card sm">${t}</p>`;

function coSheet(note = '') {
  if (!coOpen()) return;
  const c = co();
  if (!c) {
    sheet(
      `<h2>Start a company</h2>${note}<p class="sm mut">${IND.length} trades. You have ${money(S.cash)}.</p><div class="indgrid">${IND.map(i => `<button data-a="coPick" data-p="${i.id}">${cart(i.art, 62)}<b>${i.name}</b><small>${money(coCost(i.id))}</small></button>`).join('')}</div>`,
    );
    return;
  }
  coFix(c);
  const i = indOf(c.ind),
    q = coQual(c);
  sheet(`<div class="rowx">${cart(i.art, 72)}<span><h2 style="margin:0">${esc(c.name)}</h2><small class="mut">${i.name} · you own ${coShare(c)}%${c.ipo ? ' · public' : ''}</small></span></div>${note}${coEventHTML(c)}
  <div class="clocks"><span>Fund <b>${money(c.funds)}</b></span><span>Name <b>${Math.round(c.rep)}</b></span><span>Team <b>${coHeads(c)}</b></span></div>${meter(q * 20, 'Product quality', q > 3 ? 'good' : '')}
  ${btn('coInv', '', '💰 Find investors', c.inv.length + ' of 5 on board · friends with bond 50+')}${pillsRow(Object.entries(CO_TABS), coTab, 'coTab')}${coPage[coTab](c, i, q)}`);
}
ACT.company = () => coSheet();
ACT.coPick = id => {
  const i = indOf(id);
  if (!coOpen() || co() || !i) return;
  if (S.cash < coCost(id))
    return coSheet(
      coNote(
        `${i.name} needs ${money(coCost(id))} to start. Save more first, or pick a smaller trade. Investors join after you found the company.`,
      ),
    );
  S.cash -= coCost(id);
  const last = esc(S.name.split(' ').pop());
  X().co = {
    ind: id,
    name: last + ' ' + pick(['Works', 'Labs', '& Co', 'Group', 'Industries', 'Studio']),
    funds: Math.round(coCost(id) * 0.6),
    rep: 10,
    parts: Object.fromEntries(i.parts.map(k => [k, 0])),
    inv: [],
    sold: 0,
    gen: 0,
    log: [],
    roles: {},
  };
  coTab = 'team';
  logAdd('You founded ' + X().co.name + '.', 'g');
  save();
  coSheet(coNote('Founded. Now choose who takes each seat.'));
};
ACT.coDev = k => {
  const c = co();
  if (!c || !coOpen() || !(c.parts[k] < 5) || c.funds < partCost(c, k)) return;
  c.funds -= partCost(c, k);
  c.parts[k]++;
  const [n, a, spec] = PART[k];
  save();
  coSheet(`<div class="card newpart">${cart(a, 120, c.parts[k])}<b>${n}: ${spec.split(',')[c.parts[k] - 1]}</b></div>`);
};
/* what a run would cost, sell for and be wanted at, before luck */
function coQuote(c, tier, run) {
  const B = coCost(c.ind) / 1000,
    q = coQual(c),
    T = COTIERS[tier],
    fit = T.pull * clamp(1 + (q - T.need) * 0.25, 0.25, 1.25),
    rival = c.rivals.length ? c.rivals.reduce((a, r) => a + r.q, 0) / c.rivals.length : 0,
    units = RUNS[run][1],
    price = B * T.price * (0.6 + q * 0.25),
    demand =
      1000 *
      (0.15 + q * 0.15) *
      (1 + c.rep / 150) *
      (1 + 0.06 * c.staff.mkt) *
      (seated((c.roles || {}).ceo) && c.roles.ceo !== 'me' ? 1.05 : 1) *
      (1 + 0.25 * c.area) *
      (1.15 - 0.05 * c.rivals.length) *
      clamp(1 + (q - rival) * 0.15, 0.5, 1.5) *
      fit;
  return { units, price, demand, build: Math.round(units * B * (0.35 + q * 0.08) * (seated((c.roles || {}).acc) ? 0.97 : 1)) };
}
function coLaunch(luck = 0.65 + Math.random() * 0.8, tier = 1, run = 0) {
  const c = coFix(co()),
    q = coQual(c),
    o = coQuote(c, tier, run),
    sold = Math.min(o.units, Math.round(o.demand * luck * (0.8 + c.morale / 350))),
    /* leftovers go in a clearance sale at 30% */
    sales = Math.round(sold * o.price + (o.units - sold) * o.price * 0.3),
    profit = sales - o.build,
    investors = profit > 0 ? Math.round((profit * (100 - coShare(c))) / 100) : 0,
    score = clamp(Math.round(2 + q * 1.5 + (q - COTIERS[tier].need) * 0.5 + (luck - 1) * 2), 1, 10);
  c.funds += profit - investors;
  c.sold = age();
  c.gen++;
  c.last = profit;
  c.rep = clamp(c.rep + (score - 5) * 2 + (sold === o.units ? 3 : 0) - (sold < o.units / 2 ? 5 : 0));
  c.hist = [...c.hist, profit].slice(-6);
  c.log = [
    `${year()} · model ${c.gen} (${COTIERS[tier].n}): ${sold} of ${o.units} sold, ${score}/10, profit ${money(profit)}${investors ? ', investors took ' + money(investors) : ''}.`,
    ...c.log,
  ].slice(0, 8);
  return { sales, profit, investors, sold, units: o.units, score };
}
ACT.coLaunch = () => coPlanSheet();
ACT.coGo = () => {
  const c = co();
  if (!c || !coOpen() || c.sold === age() || !coQual(c) || S.ap < 1) return;
  const empty = Object.keys(SEATS).find(k => !seatOf(k));
  if (empty) return seatSheet(empty, coNote('Fill every seat before a launch.'));
  const [tier, run] = coPick_;
  if (run > coMaxRun(c) || c.funds < coQuote(c, tier, run).build) return toast('The fund cannot pay for that run');
  S.ap--;
  const r = coLaunch(undefined, tier, run),
    i = indOf(c.ind);
  if (r.profit > 0) fx({ hap: 5, fame: 2 });
  else fx({ hap: -5 });
  S.news.unshift({
    t: S.t,
    h: c.name + (r.sold === r.units ? ' launch sells out' : r.profit > 0 ? ' launch turns a profit' : ' launch flops'),
    k: r.profit > 0 ? 'good' : 'bad',
  });
  logAdd(c.log[0], r.profit > 0 ? 'g' : 'b');
  save();
  render();
  coSheet(
    `<div class="card newpart">${cart(i.art, 130)}<b>${esc(c.name)} model ${c.gen}</b><span class="stars">${r.score}/10</span><small>"${CRITIC[Math.min(4, Math.floor((r.score - 1) / 2))]}"</small><span>${r.sold} of ${r.units} sold · ${r.profit > 0 ? 'Profit ' + money(r.profit) : 'Loss ' + money(-r.profit)}</span></div>`,
  );
};
ACT.coPut = big => {
  const c = co(),
    v = cost(big ? 1000000 : 100000);
  if (!c || !coOpen() || S.cash < v) return;
  S.cash -= v;
  c.funds += v;
  save();
  coSheet();
};
ACT.coTake = () => {
  const c = co();
  if (!c || !coOpen() || coFree(c) <= 1000) return;
  /* investors already take their cut of every profit at launch */
  const half = Math.floor(coFree(c) / 2);
  c.funds -= half;
  S.cash += half;
  save();
  coSheet(coNote(`Dividend paid: ${money(half)}.`));
};
ACT.coClose = () => {
  const c = co();
  if (!c || !coOpen()) return;
  S.cash += coFree(c);
  logAdd('You closed ' + c.name + '.');
  delete X().co;
  save();
  render();
  closeSheet();
};
askFirst('coClose', () => 'Close the company for good?');

/* ---- investors: your friends, as far as the bond goes ---- */
const wealthOf = n => 1 + Math.floor(hrand(n.id + 'rich')() * 5);
const coPledge = n => cost(3000000 + (wealthOf(n) - 1) * 500000);
const coFriends = () => Object.values(S.ppl).filter(n => n.alive && n.age >= 18 && n.cat !== 'held' && n.cat !== 'slave');
function coInvSheet(note = '') {
  const c = co();
  if (!c) return coSheet();
  const list = coFriends()
    .filter(n => !c.inv.some(v => v.id === n.id))
    .sort((a, b) => b.bond - a.bond)
    .slice(0, 12);
  sheet(`<h2>Investors</h2>${note}<p class="sm mut">A friend with bond 50+ can put money in every year. Choose the deal: more money for 8% of profits, or half as much and every profit stays yours. Up to five. To get there: meet someone below, then spend time with them until the bond is 50.</p>
  ${c.inv.map(v => `<button class="btn" data-a="coDrop" data-p="${v.id}">${esc(v.name)}<small>${money(v.year)} a year for ${v.share}% · tap to pay back ${money(v.paid || v.year)} and buy them out</small></button>`).join('')}
  <h3 class="grp">Who could invest</h3>${list
    .map(n => {
      const ok = c.inv.length < 5 && n.bond >= 50;
      return `<div class="card"><b>${esc(n.name)}</b><div class="sm mut">${'★'.repeat(wealthOf(n))}${'☆'.repeat(5 - wealthOf(n))} potential · bond ${Math.round(n.bond)}${n.bond >= 50 ? '' : ' · not close enough yet'}</div>${ok ? btn('coAsk', n.id + '|cut', 'They take 8% of profit', money(coPledge(n)) + ' a year') + btn('coAsk', n.id + '|keep', 'You keep all profit', money(Math.round(coPledge(n) / 2)) + ' a year') : ''}</div>`;
    })
    .join('')}
  ${btn('coFind', '', 'Meet someone with money', '1 AP')}${btn('company', '', 'Back')}`);
}
ACT.coInv = () => coInvSheet();
ACT.coAsk = v_ => {
  const [id, deal] = String(v_).split('|'),
    c = co(),
    n = S.ppl[id],
    grudge = n && locked(n, 'block_invest');
  if (grudge) return refuseLocked(n, 'invest', grudge);
  if (!c || !coOpen() || !n || !n.alive || n.bond < 50 || c.inv.length >= 5 || c.inv.some(v => v.id === n.id)) return;
  const keep = deal === 'keep',
    year_ = Math.round(coPledge(n) * (keep ? 0.5 : 1));
  c.inv.push({ id: n.id, name: n.name, year: year_, share: keep ? 0 : 8, paid: year_ });
  c.funds += year_;
  c.put = (c.put || 0) + year_;
  logAdd(n.name + ' invested ' + money(year_) + ' in ' + c.name + '.', 'g');
  save();
  coInvSheet(coNote(`${esc(n.first)} is in. First ${money(year_)} has arrived.`));
};
ACT.coDrop = id => {
  const c = co(),
    v = c && c.inv.find(x => String(x.id) === String(id));
  const back = v && (v.paid || v.year);
  if (!v || c.funds < back) return toast('The fund cannot cover the buyout');
  c.funds -= back;
  c.put = Math.max(0, (c.put || 0) - back);
  c.inv.splice(c.inv.indexOf(v), 1);
  save();
  coInvSheet();
};
ACT.coFind = () => {
  if (!coOpen() || S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const n = mkNpc({ cn: S.loc, age: clamp(age() + between(-5, 15), 21, 75), cat: 'contact', bond: between(30, 45) });
  save();
  coInvSheet(coNote(`You met ${esc(n.name)}. Spend time with them to build the bond.`));
};

/* ---- buying into other people's companies ---- */
const STAKES = [10000, 100000, 1000000];
function coOffers() {
  const r = hrand(S.id + 'mk' + age()),
    names = ['Nova', 'Apex', 'Kita', 'Orion', 'Luma', 'Verde', 'Atlas', 'Mango', 'Zenith', 'Harbor', 'Pixel', 'Summit'];
  return [...Array(6)].map((_, i) => ({
    name: names[Math.floor(r() * names.length)] + ' ' + pick2(r, ['Co', 'Tech', 'Group', 'Inc']),
    ind: IND[Math.floor(r() * IND.length)].id,
    i,
  }));
}
const pick2 = (r, a) => a[Math.floor(r() * a.length)];
function coMarketSheet(note = '') {
  const mine = (X().stk = X().stk || []);
  sheet(`<h2>Invest in other companies</h2>${note}<p class="sm mut">Values move once a year. Some companies go to zero. Cash ${money(S.cash)}.</p>
  ${mine.map((s, k) => `<button class="btn part" data-a="coSell" data-p="${k}">${cart(indOf(s.ind).art, 44)}<span>${esc(s.name)}<small>Paid ${money(s.paid)} · now ${money(s.val)} · tap to sell</small></span></button>`).join('')}
  <h3 class="grp">Raising money this year</h3>${coOffers()
    .map(
      o =>
        `<div class="card"><div class="rowx">${cart(indOf(o.ind).art, 48)}<span><b>${o.name}</b><small class="mut" style="display:block">${indOf(o.ind).name}</small></span></div><div class="grid">${STAKES.map(v => bar(S.cash >= cost(v), 'coBuy', o.i + '|' + v, money(cost(v)), 'buy')).join('')}</div></div>`,
    )
    .join('')}${co() ? btn('company', '', 'Back') : ''}`);
}
ACT.coMarket = () => coOpen() && coMarketSheet();
ACT.coBuy = p => {
  const [i, v] = String(p).split('|').map(Number),
    o = coOffers()[i];
  if (!coOpen() || !o || !STAKES.includes(v) || S.cash < cost(v)) return;
  S.cash -= cost(v);
  (X().stk = X().stk || []).push({ name: o.name, ind: o.ind, paid: cost(v), val: cost(v) });
  save();
  coMarketSheet(coNote('You bought into ' + o.name + '.'));
};
ACT.coSell = k => {
  const s = (X().stk || [])[+k];
  if (!s || !coOpen()) return;
  S.cash += s.val;
  X().stk.splice(+k, 1);
  save();
  coMarketSheet(coNote('Sold for ' + money(s.val) + '.'));
};

function coYear() {
  for (const s of X().stk || []) s.val = chance(0.05) ? 0 : Math.round(s.val * (0.75 + Math.random() * 0.62));
  const c = co();
  if (!c) return;
  /* investors stay only while the friendship does */
  c.inv = c.inv.filter(v => {
    const n = S.ppl[v.id];
    if (!n || !n.alive || n.bond < 25) return (logAdd(v.name + ' stopped investing in ' + c.name + '.', 'b'), false);
    c.funds += v.year;
    c.put = (c.put || 0) + v.year;
    v.paid = (v.paid || 0) + v.year;
    return true;
  });
  coFix(c);
  if (c.ev) coChoose(c, EVENTS[c.ev].opts.length - 1); // ignored problems take the do-nothing answer
  c.funds -= Math.round(coCost(c.ind) * (0.04 + 0.01 * c.area)) + coHeads(c) * coWage(c);
  for (const r of c.rivals) r.q = Math.min(5, r.q + Math.random() * 0.3);
  c.morale = clamp(c.morale - between(2, 9));
  if (c.morale < 25) {
    const k = Object.keys(c.staff).find(k => c.staff[k] > 0);
    if (k) (c.staff[k]--, logAdd('Someone at ' + c.name + ' quit. Morale is low.', 'b'));
  }
  if (c.gen && chance(0.45)) c.ev = pick(Object.keys(EVENTS));
  if (c.funds < 0) {
    logAdd(c.name + ' went bankrupt.', 'b');
    fx({ hap: -10 });
    delete X().co;
  }
}
YEAR_HOOKS.unshift(coYear);
function coCard() {
  if (!coOpen()) return '';
  const c = co();
  return `<div class="card"><h3>Company</h3><button class="btn pri part" data-a="company">${cart(c ? indOf(c.ind).art : 'build', 52)}<span>${c ? esc(c.name) : 'Start a company'}<small>${c ? 'Fund ' + money(c.funds) : IND.length + ' trades: phones, cars, jewellery and more'}</small></span></button></div>`;
}
