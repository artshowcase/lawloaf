/* ===== property depth, owned businesses, pet news ===== */
/* hidden condition of one listing this year, -20..+20 (% of price); only an inspection shows it */
const condOf = i => Math.round(hrand(S.id + 'cond' + i + year())() * 40 - 20);
const inspFee = i => Math.max(100, Math.round(priceOf(i) * 0.005));
ACT.inspect = i => {
  i = +i;
  const k = i + ':' + year(),
    x = X();
  x.insp = x.insp || {};
  if (x.insp[k] || !pay(inspFee(i))) return;
  x.insp[k] = 1;
  ACT.prop(i);
};
const inspectHTML = i =>
  (X().insp || {})[i + ':' + year()]
    ? `<p class="${condOf(i) < 0 ? 'bad' : 'good'}">Inspection: ${condOf(i) < 0 ? 'hidden damage, really worth ' + -condOf(i) + '% less' : 'sound, really worth ' + condOf(i) + '% more'}.</p>`
    : btn('inspect', i + '', 'Inspect first', money(inspFee(i)) + ' · shows the true value');
YEAR_HOOKS.push(() => {
  for (const e of X().inv || [])
    if (e.cond != null) {
      e.v = Math.round(e.v * (1 + e.cond / 100));
      if (e.cond < -8) logAdd('Hidden damage surfaces at your ' + itemName(e) + '.', 'b');
      delete e.cond;
    }
});
const buildable = e => e.k === 's' && [...RE, 'Commercial', 'Islands', 'Skyscrapers'].includes(AL[e.i][0]);
const workBtns = (e, i) =>
  buildable(e)
    ? (e.ren ? '' : btn('renovate', i + '', 'Renovate', money(Math.round(e.v * 0.15)))) +
      (e.zone
        ? ''
        : btn(
            'rezone',
            i + '',
            AL[e.i][0] === 'Islands' ? 'Develop land' : 'Rezone to commercial',
            money(Math.round(e.v * 0.1)) + ' · +4%/yr if approved',
          ))
    : '';
ACT.renovate = i => {
  const e = (X().inv || [])[+i];
  if (!e || !buildable(e) || e.ren) return;
  const c = Math.round(e.v * 0.15);
  if (!pay(c)) return;
  e.ren = 1;
  e.v = Math.round(e.v * (1.08 + rnd() * 0.28));
  hr();
  toast('Renovated. Now worth ' + money(e.v));
};
ACT.rezone = i => {
  const e = (X().inv || [])[+i];
  if (!e || !buildable(e) || e.zone) return;
  const c = Math.round(e.v * 0.1);
  if (!pay(c)) return;
  if (chance(clamp(0.35 + S.rep.pol / 200 + C(S.loc).corr / 400, 0.2, 0.85))) {
    e.zone = 1;
    hr();
    toast('Approved');
  } else {
    fx({ pub: -1 });
    hr();
    toast('The council refuses. Fee lost.');
  }
};

/* [name, start cost, sales per unit a year, wage per worker a year] */
const BIZ = [
  ['Food stall', 2000, 6000, 2500],
  ['Café', 25000, 45000, 14000],
  ['Law firm', 60000, 140000, 55000],
  ['Tech startup', 150000, 300000, 90000],
  ['Factory', 600000, 900000, 30000],
];
const PRICES = ['Low prices', 'Fair prices', 'High prices'];
/* demand falls as price rises; skill lifts it. shortcut: one economy roll per year, not a market */
function bizProfit(b, swing) {
  const t = BIZ[b.t],
    demand = clamp(
      [1.25, 1, 0.7][b.price] + (S.stats.I + S.stats.C - 100) / 300 + (b.price === 2 ? (S.stats.C - 50) / 200 : 0) + swing,
      0.2,
      1.8,
    ),
    served = Math.min(b.staff, b.size * 3) / (b.size * 2);
  return Math.round(
    t[2] * b.size * demand * [0.8, 1, 1.3][b.price] * Math.min(1, 0.4 + served * 0.6) - t[3] * b.staff - t[1] * 0.1 * b.size,
  );
}
YEAR_HOOKS.push(() => {
  const x = X();
  if (!x.biz) return;
  for (let i = x.biz.length - 1; i >= 0; i--) {
    const b = x.biz[i],
      p = bizProfit(b, (rnd() - 0.5) * 0.6);
    b.last = p;
    b.sum = (b.sum || 0) + p;
    if (p > 0) {
      bizYear(b, i, p);
      fx({ biz: 1 });
      b.loss = 0;
    } else {
      S.cash += p;
      b.loss = (b.loss || 0) + 1;
      if (b.loss >= 3) {
        x.biz.splice(i, 1);
        fx({ biz: -5, hap: -8 });
        logAdd('Your ' + BIZ[b.t][0].toLowerCase() + ' goes bankrupt.', 'b');
        S.news.unshift({ t: S.t, h: S.name + '’s business collapses', k: 'bad' });
      }
    }
  }
});
const bizValue = b => Math.round(BIZ[b.t][1] * b.size * 0.7 + Math.max(0, b.last || 0));
/* remembers which folders are open between redraws */
const FOLD = {};
document.addEventListener('toggle', e => e.target.dataset?.fold && (FOLD[e.target.dataset.fold] = e.target.open), true);
function bizCard() {
  if (S.pres || inside() || age() < 18) return '';
  const l = X().biz || [];
  return `<details class="card" data-fold="biz" ${FOLD.biz ? 'open' : ''}><summary><b>Businesses</b> <small class="mut">${l.length} owned${l.some(b => b.pot) ? ' · takings waiting' : ''}</small></summary>${l.map((b, i) => `<div class="biz"><b>${BIZ[b.t][0]}</b> <small class="mut">size ${b.size} · ${b.staff} staff · ${PRICES[b.price].toLowerCase()}${b.last != null ? ' · last year <span class="' + (b.last >= 0 ? 'good' : 'bad') + '">' + money(b.last) + '</span>' : ''}${b.loss ? ' · ' + (3 - b.loss) + ' bad year(s) from bankruptcy' : ''}</small>${b.pot ? btn('takings', i + '', 'Takings waiting: ' + money(b.pot), 'decide what to do', 'pri') : ''}<div class="grid2">${btn('bizDo', i + '|hire', 'Hire')}${btn('bizDo', i + '|fire', 'Let one go')}${btn('bizDo', i + '|price', 'Change price')}${btn('bizDo', i + '|grow', 'Expand', money(BIZ[b.t][1]))}${btn('bizDo', i + '|sell', 'Sell', money(bizValue(b)))}</div></div>`).join('')}${l.length < 3 ? btn('bizNew', '', 'Start a business') : ''}</details>`;
}
ACT.bizNew = () =>
  sheet(`<h2>Start a business</h2>${BIZ.map((t, i) => btn('bizStart', i + '', t[0], money(t[1]) + ' to open')).join('')}`);
ACT.bizStart = i => {
  const t = BIZ[+i],
    x = X();
  x.biz = x.biz || [];
  if (!t || age() < 18 || inside() || S.pres || x.biz.length >= 3 || !pay(t[1])) return;
  if (+i === 2) S.flags.ownFirm = 1;
  x.biz.push({ t: +i, staff: 2, price: 1, size: 1 });
  logAdd('You opened a ' + t[0].toLowerCase() + '.', 'g');
  save();
  closeSheet();
  render();
};
ACT.bizDo = p => {
  const [i, k] = p.split('|'),
    x = X(),
    b = (x.biz || [])[+i];
  if (!b || age() < 18) return;
  if (k === 'hire') b.staff = Math.min(b.size * 3, b.staff + 1);
  else if (k === 'fire') b.staff = Math.max(0, b.staff - 1);
  else if (k === 'price') b.price = (b.price + 1) % 3;
  else if (k === 'grow') {
    if (b.size >= 5) return toast('As big as it gets');
    if (!pay(BIZ[b.t][1])) return;
    b.size++;
  } else if (k === 'sell') {
    earn(bizValue(b));
    x.biz.splice(+i, 1);
    toast('Sold');
  }
  save();
  render();
};
CARDS.push(bizCard);

YEAR_HOOKS.push(() => {
  for (const p of X().pets || []) {
    if (!chance(p.exo ? 0.2 : 0.05)) continue;
    const kind = PT[p.s][p.i].toLowerCase(),
      good = chance(p.bond / 130);
    S.news.unshift({
      t: S.t,
      h: good ? `${p.name}, ${S.name}’s ${kind}, wins hearts online` : `${S.name}’s ${kind} ${p.name} causes a scene`,
      k: good ? 'good' : 'bad',
    });
    fx({ fame: p.exo ? 3 : 1, pub: good ? 1 : -1 });
  }
});

/* ===== guidance: next goal, warnings, first-visit money guide, life summary ===== */
function goalHTML() {
  const a = age();
  if (S.pres || inside() || a < 5) return '';
  let g, n;
  if (a < 24) {
    g = a < 18 ? 'Finish school' : S.flags.law ? 'Get through law school' : 'Find your direction';
    n =
      a < 18
        ? 'Study to raise Intellect. ' + (18 - a) + ' year(s) to go.'
        : S.flags.law
          ? 'Bar exam at 24. Intellect helps you pass.'
          : 'Study, work or wander. No road is the only one.';
  } else if (!S.flags.barPassed && !S.flags.law) {
    g = 'Make a life of it';
    n = 'A job you can stand, money enough, people who stay.';
  } else if (!S.flags.barPassed) {
    g = 'Pass the bar';
    n = 'Six right out of ten. Take it on the Work tab.';
  } else {
    const nx = LADDER[S.rank + 1];
    if (!nx) return '';
    g = 'Become ' + jobTitle(nx[0]);
    n = a < nx[1] ? 'Opens at age ' + nx[1] + '. Build reputation with cases and events.' : 'You can run now, on the Work tab.';
  }
  return `<div class="card goal"><h3>Next goal</h3><b>${g}</b><div class="sm mut">${n}</div></div>`;
}
function warnHTML() {
  const w = [];
  const go = (txt, a, p, l) => w.push(`<div class="card warnc" role="alert"><div class="sm">${txt}</div>${btn(a, p, l)}</div>`);
  if (S.debt > Math.max(5000, netWorth() * 0.5) && age() >= 18)
    go('Debt ' + money(S.debt) + ' is getting dangerous.', 'hub', 'bank', 'Open the bank');
  if (S.flags.ill || S.stats.H < 30)
    go(
      S.flags.ill ? 'You are ill. Treatment cannot wait.' : 'Your health is very low.',
      age() >= 16 ? 'hub' : 'tab',
      age() >= 16 ? 'health' : 'me',
      age() >= 16 ? 'See a doctor' : 'Check yourself',
    );
  if (S.pres && (S.pres.app < 25 || S.pres.c.unrest > 65))
    go(
      'Your government is in danger: approval ' + Math.round(S.pres.app) + '%, unrest ' + Math.round(S.pres.c.unrest) + '.',
      'tab',
      'work',
      'Act now',
    );
  return w.join('');
}
ACT.guideOk = () => {
  S.flags.guide = 1;
  hr();
};
const guideHTML = () =>
  S.flags.guide
    ? ''
    : `<div class="card"><h3>New here?</h3><ul class="sm"><li><b>Market</b>: buy and sell. Prices move every month.</li><li><b>Bank</b>: loans, savings, taxes and insurance.</li><li><b>Assets</b>: property and vehicles. Inspect before you buy.</li></ul>${btn('guideOk', '', 'Got it', '', 'pri')}</div>`;
function summaryHTML() {
  const p = Object.values(S.ppl),
    x = X(),
    car = Object.entries(x.path || {})
      .filter(([, s]) => s.lv)
      .map(([id, s]) => {
        const q = PUR.find(v => v[0] === id);
        return q ? q[3] + ': ' + q[7][s.lv] : '';
      });
  const rows = [
    ['Last job', S.job],
    ['Net worth', money(netWorth())],
    ['Achievements', Object.keys(achStore()).filter(i => +i < 100).length + ' of 100'],
    ['Married', S.spouse ? 'Yes' : 'No'],
    ['Children', p.filter(n => n.role === 'Child').length],
    ['Friends', p.filter(n => n.cat === 'friend').length],
  ];
  return `<div class="card"><h3>Your life</h3>${rows.map(([k, v]) => `<div class="rowx"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}${car.length ? `<div class="sm mut mt">${car.map(esc).join(' · ')}</div>` : ''}</div>`;
}
