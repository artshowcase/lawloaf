/* ===== company depth: product plan, team, rivals, markets, problems, going public, selling ===== */
/* price multiple, how many buyers it pulls, quality buyers expect */
const COTIERS = [
  { n: 'Budget', price: 0.6, pull: 1.6, need: 0 },
  { n: 'Standard', price: 1, pull: 1, need: 1.5 },
  { n: 'Premium', price: 1.5, pull: 0.65, need: 3 },
  { n: 'Luxury', price: 2.2, pull: 0.4, need: 4 },
];
const RUNS = [
  ['Small', 300],
  ['Medium', 1000],
  ['Big', 3000],
  ['Huge', 9000],
];
const AREAS = ['Home town', 'Whole country', 'Neighbours', 'Asia', 'Europe and America', 'Worldwide'];
const ROLES = {
  eng: ['Engineers', 'chip', 'research 5% cheaper each'],
  mkt: ['Marketers', 'mega', '6% more buyers each'],
  ops: ['Factory staff', 'build', 'every 2 unlock a bigger run'],
};
const CRITIC = [
  'Who approved this? Refund the air it took up.',
  'It turns on. That is the nicest thing to say.',
  'Fine. You will forget you own it.',
  'Very good. Rivals are sweating.',
  'The best one anyone has made. Queue now.',
];
/* title, text, choices [label, fund cost as a share of founding size, name, morale]; the last one is doing nothing */
const EVENTS = {
  recall: {
    t: 'Faulty units',
    s: 'Customers are posting videos of your product failing.',
    opts: [
      ['Recall and replace', 0.25, 6, 0],
      ['Offer coupons', 0.06, -5, 0],
      ['Deny everything', 0, -18, -5],
    ],
  },
  strike: {
    t: 'Staff want more',
    s: 'Your team has put a list of demands on your desk.',
    opts: [
      ['Give bonuses', 0.15, 2, 25],
      ['Buy them pizza', 0.01, 0, 4],
      ['Ignore it', 0, -6, -25],
    ],
  },
  sued: {
    t: 'Patent lawsuit',
    s: 'A rival says you copied their design.',
    opts: [
      ['Settle quietly', 0.2, 0, 0],
      ['Fight it in court', 0.08, -2, 3],
      ['Skip the hearing', 0, -15, -8],
    ],
  },
  fire: {
    t: 'Factory fire',
    s: 'Half a production line went up overnight.',
    opts: [
      ['Rebuild properly', 0.2, 3, 8],
      ['Patch it', 0.07, -3, -8],
      ['Keep working in the smoke', 0, -10, -22],
    ],
  },
  star: {
    t: 'A celebrity noticed you',
    s: 'They want to be paid to hold your product.',
    opts: [
      ['Pay them', 0.3, 20, 3],
      ['Send a free one', 0.01, 3, 0],
      ['Say no', 0, 0, 0],
    ],
  },
};
const CO_TABS = { make: 'Product', team: 'Team', world: 'Market', money: 'Money' };
let coTab = 'make',
  coPick_ = [1, 0];
const coHeads = c => c.staff.eng + c.staff.mkt + c.staff.ops;
const coWage = c => cost(coCost(c.ind) * 0.012);
const coMaxRun = c => Math.min(3, 1 + Math.floor(c.staff.ops / 2));
const areaCost = c => cost(coCost(c.ind) * 0.5 * (c.area + 1));
const rivalPrice = (c, r) => cost(coCost(c.ind) * 0.5 * (1 + r.q) ** 2);
const coValue = c => coFree(c) + Math.round((Math.max(0, c.sold >= age() - 1 ? c.last || 0 : 0) * 4 * coShare(c)) / 100);
const coIPOcash = c => Math.round(Math.max(coCost(c.ind), (c.last || 0) * 6) * 0.25);

const coPage = {
  make: (c, i, q) =>
    `${bar(c.sold !== age() && q > 0 && S.ap > 0, 'coLaunch', '', 'Plan a product launch', c.sold === age() ? 'One launch a year' : q ? 'pick price and how many to make' : 'Develop a part first', 'pri')}
    <h3 class="grp">Research and development</h3>${i.parts
      .map(k => {
        const lv = c.parts[k],
          [n, a, spec] = PART[k],
          sp = spec.split(','),
          price = lv < 5 ? partCost(c, k) : 0;
        return `<button class="btn part" data-a="coDev" data-p="${k}" ${lv < 5 && c.funds >= price ? '' : 'disabled'}>${cart(a, 56, lv)}<span>${n}<small>${lv ? sp[lv - 1] : 'Not developed yet'}</small><small>${lv < 5 ? 'Next: ' + sp[lv] + ' · ' + money(price) : 'Best in the world'}</small></span></button>`;
      })
      .join('')}`,
  team: c =>
    `<h3 class="grp">Who runs it</h3>${seatRows()}${meter(c.morale, 'Team morale', c.morale > 60 ? 'good' : c.morale < 30 ? 'bad' : '')}<p class="sm mut">Each person costs ${money(coWage(c))} a year.</p>${Object.entries(
      ROLES,
    )
      .map(
        ([k, [n, a, why]]) =>
          `<div class="card"><div class="rowx">${cart(a, 48)}<span style="flex:1"><b>${n}: ${c.staff[k]}</b><small class="mut" style="display:block">${why}</small></span></div><div class="grid2">${bar(c.staff[k] < 10 && c.funds >= coWage(c), 'coHire', k, 'Hire', money(coWage(c)) + ' to sign')}${bar(c.staff[k] > 0, 'coFire', k, 'Let go', 'morale drops')}</div></div>`,
      )
      .join(
        '',
      )}${bar(coHeads(c) > 0 && c.funds >= coHeads(c) * coWage(c) * 0.5 && c.morale < 100, 'coRaise', '', 'Pay a bonus', money(coHeads(c) * coWage(c) * 0.5) + ' · morale +20')}`,
  world: c =>
    `<p class="sm">You sell in: <b>${AREAS[c.area]}</b></p>${c.area < 5 ? bar(c.funds >= areaCost(c), 'coExpand', '', 'Expand to ' + AREAS[c.area + 1], money(areaCost(c)) + ' · more buyers, more upkeep') : ''}
    <h3 class="grp">Rivals</h3>${
      c.rivals
        .map(
          (r, k) =>
            `<div class="card"><b>${esc(r.n)}</b>${meter(r.q * 20, 'Their quality', r.q > coQual(c) ? 'bad' : '')}<div class="grid">${bar(c.funds >= rivalPrice(c, r), 'coRival', k + '|buy', 'Buy them', money(rivalPrice(c, r)))}${bar(c.funds >= coWage(c) * 3 && c.staff.eng < 10, 'coRival', k + '|poach', 'Poach', money(coWage(c) * 3))}${bar(S.ap > 0, 'coRival', k + '|spy', 'Spy', 'illegal · 1 AP')}</div></div>`,
        )
        .join('') || '<p class="sm">No rivals left. The market is yours.</p>'
    }`,
  money: c => {
    const top = Math.max(1, ...c.hist.map(Math.abs));
    return `${c.hist.length ? `<h3 class="grp">Profit by launch</h3><div class="pbars">${c.hist.map(v => `<i class="${v < 0 ? 'neg' : ''}" style="height:${Math.round(8 + (Math.abs(v) / top) * 72)}px" title="${money(v)}"></i>`).join('')}</div>` : ''}
    <div class="grid2">${btn('coInv', '', 'Investors', c.inv.length + ' on board')}${btn('coMarket', '', 'Invest elsewhere', 'other companies')}${bar(S.cash >= cost(100000), 'coPut', '', 'Put money in', money(cost(100000)))}${bar(S.cash >= cost(1000000), 'coPut', '1', 'Put money in', money(cost(1000000)))}${bar(coFree(c) > 1000, 'coTake', '', 'Pay a dividend', 'half of ' + money(coFree(c)))}${bar(!c.ipo && c.rep >= 50 && c.gen >= 3, 'coIPO', '', 'Go public', c.ipo ? 'already listed' : c.rep >= 50 && c.gen >= 3 ? 'raise ' + money(coIPOcash(c)) + ' for 25%' : 'needs name 50 and 3 launches')}${bar(coValue(c) > 0, 'coExit', '', 'Sell the company', 'you get ' + money(coValue(c)))}${btn('coClose', '', 'Close it', 'keep what is left')}</div>
    ${c.log.length ? `<h3 class="grp">History</h3>${c.log.map(x => `<p class="sm mut">${x}</p>`).join('')}` : ''}`;
  },
};
function coEventHTML(c) {
  const e = c.ev && EVENTS[c.ev];
  if (!e) return '';
  return `<div class="card coev"><b>${e.t}</b><p class="sm">${e.s}</p>${e.opts.map(([l, share], k) => bar(!share || c.funds >= cost(coCost(c.ind) * share), 'coEv', k, l, share ? money(cost(coCost(c.ind) * share)) : 'free')).join('')}</div>`;
}
function coChoose(c, k) {
  const o = c.ev && EVENTS[c.ev].opts[k];
  if (!o) return;
  const price = o[1] ? cost(coCost(c.ind) * o[1]) : 0;
  if (c.funds < price) return;
  c.funds -= price;
  c.rep = clamp(c.rep + o[2]);
  c.morale = clamp(c.morale + o[3]);
  c.log = [`${year()} · ${EVENTS[c.ev].t}: ${o[0].toLowerCase()}.`, ...c.log].slice(0, 8);
  delete c.ev;
}
function coPlanSheet() {
  const c = co();
  if (!c || !coOpen() || c.sold === age() || !coQual(c)) return coSheet();
  coFix(c);
  const [tier, run] = coPick_,
    o = coQuote(c, tier, Math.min(run, coMaxRun(c))),
    pill = (k, on, label, sub, ok = true) => bar(ok, 'coSet', k, label, sub, on ? 'pri' : '');
  sheet(`<h2>Plan model ${c.gen + 1}</h2><p class="sm mut">Too few and you miss sales. Too many and they rot in a warehouse.</p>
  <h3 class="grp">Price</h3><div class="grid2">${COTIERS.map((t, k) => pill('t|' + k, k === tier, t.n, money(o.price * (t.price / COTIERS[tier].price)) + ' each')).join('')}</div>
  <h3 class="grp">How many to make</h3><div class="grid2">${RUNS.map(([n, u], k) => pill('r|' + k, k === run, n, k > coMaxRun(c) ? 'hire factory staff' : u + ' units', k <= coMaxRun(c))).join('')}</div>
  <p class="card sm">Analysts expect <b>${Math.round(o.demand * 0.75)} to ${Math.round(o.demand * 1.35)}</b> buyers. Building costs <b>${money(o.build)}</b> from a fund of ${money(c.funds)}.</p>
  ${bar(c.funds >= o.build && S.ap > 0, 'coGo', '', 'Launch it', '1 AP', 'pri')}${btn('company', '', 'Back')}`);
}
ACT.coSet = p => {
  const [k, v] = String(p).split('|');
  coPick_ = k === 't' ? [+v, coPick_[1]] : [coPick_[0], +v];
  coPlanSheet();
};
ACT.coTab = k => {
  if (CO_TABS[k]) coTab = k;
  coSheet();
};
/* every team, rival and money action: needs an open company, then saves and redraws */
const coDo = fn => p => {
  const c = co();
  if (!c || !coOpen()) return;
  const note = fn(coFix(c), p);
  if (note === false) return;
  save();
  coSheet(note ? coNote(note) : '');
};
ACT.coHire = coDo((c, k) => {
  if (!ROLES[k] || c.staff[k] >= 10 || c.funds < coWage(c)) return false;
  c.funds -= coWage(c);
  c.staff[k]++;
});
ACT.coFire = coDo((c, k) => {
  if (!(c.staff[k] > 0)) return false;
  c.staff[k]--;
  c.morale = clamp(c.morale - 8);
});
ACT.coRaise = coDo(c => {
  const price = Math.round(coHeads(c) * coWage(c) * 0.5);
  if (!price || c.funds < price || c.morale >= 100) return false;
  c.funds -= price;
  c.morale = clamp(c.morale + 20);
});
ACT.coExpand = coDo(c => {
  if (c.area >= 5 || c.funds < areaCost(c)) return false;
  c.funds -= areaCost(c);
  c.area++;
  return 'Now selling in: ' + AREAS[c.area] + '.';
});
ACT.coEv = coDo((c, k) => coChoose(c, +k));
ACT.coRival = coDo((c, p) => {
  const [k, how] = String(p).split('|'),
    r = c.rivals[+k];
  if (!r) return false;
  if (how === 'buy') {
    if (c.funds < rivalPrice(c, r)) return false;
    c.funds -= rivalPrice(c, r);
    c.rivals.splice(+k, 1);
    c.rep = clamp(c.rep + 8);
    return 'You own ' + esc(r.n) + ' now, and shut it down.';
  }
  if (how === 'poach') {
    if (c.funds < coWage(c) * 3 || c.staff.eng >= 10) return false;
    c.funds -= coWage(c) * 3;
    c.staff.eng++;
    r.q = Math.max(0.5, r.q - 0.3);
    return 'Their best engineer starts Monday.';
  }
  if (S.ap < 1) return false;
  S.ap--;
  if (chance(0.65)) {
    const part = indOf(c.ind).parts.reduce((a, b) => (c.parts[b] < c.parts[a] ? b : a));
    c.parts[part] = Math.min(5, c.parts[part] + 1);
    return 'You copied their plans. ' + PART[part][0] + ' improved.';
  }
  c.rep = clamp(c.rep - 20);
  const fine = Math.min(c.funds, Math.round(coCost(c.ind) * 0.3));
  c.funds -= Math.max(0, fine);
  return 'Your spy was caught. The company was fined and your name is mud.';
});
ACT.coIPO = coDo(c => {
  if (c.ipo || c.rep < 50 || c.gen < 3) return false;
  const v = coIPOcash(c);
  c.ipo = 25;
  c.funds += v;
  c.put = (c.put || 0) + v; // shareholders' money is for the business, not your pocket
  fx({ fame: 6 });
  return 'Listed. ' + money(v) + ' raised.';
});
ACT.coExit = () => {
  const c = co();
  if (!c || !coOpen() || coValue(coFix(c)) <= 0) return;
  const v = coValue(c);
  S.cash += v;
  logAdd('You sold ' + c.name + ' for ' + money(v) + '.', 'g');
  delete X().co;
  save();
  render();
  closeSheet();
};
askFirst('coExit', () => 'Sell the company for ' + money(coValue(coFix(co()))) + '?');
