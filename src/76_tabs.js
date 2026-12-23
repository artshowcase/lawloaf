/* ===== hub tabs: Bank, Love, Health, Court + a tiny interactive scene runner ===== */
const credit = () =>
  clamp(
    Math.round(700 - Math.min(250, (S.debt || 0) / 2000) + (X().cs || 0) - (X().bk && S.t - X().bk < 84 ? 120 : 0)),
    300,
    850,
  );
const LOANS = [
  ['student', 'Student loan', 40000, 0.04],
  ['auto', 'Auto loan', 30000, 0.06],
  ['mortgage', 'Mortgage', 300000, 0.05],
  ['business', 'Business loan', 150000, 0.08],
];
const loanRate = b => Math.max(0.03, b + (700 - credit()) / 4000);

/* scene runner: def={title,steps:[{q,o:[[label,fn(state)->text]]}],end(state)->text}; one pick per step, ~3 steps */
let SCN = null;
function scnGo(d) {
  SCN = { d, i: 0, s: { score: 0, log: [] } };
  scnStep();
}
function scnStep() {
  const st = SCN.d.steps[SCN.i];
  sheet(
    `<h2>${esc(SCN.d.title)}</h2><div class="mut sm">Step ${SCN.i + 1} of ${SCN.d.steps.length}</div><p>${st.q}</p>${SCN.s.log.map(l => `<div class="sm mut">${esc(l)}</div>`).join('')}<div class="grid mt">${st.o.map((o, j) => `<button class="tile" data-a="scnPick" data-p="${j}">${esc(o[0])}</button>`).join('')}</div>`,
    { lock: 1 },
  );
}
ACT.scnPick = j => {
  if (!SCN) return;
  const st = SCN.d.steps[SCN.i],
    o = st.o[+j];
  if (!o) return;
  SCN.s.log.push(o[0] + ' → ' + o[1](SCN.s));
  SCN.i++;
  if (SCN.i < SCN.d.steps.length) return scnStep();
  const t = SCN.d.end(SCN.s);
  SCN = null;
  save();
  render();
  hubRender();
  sheet(`<h2>Result</h2><p>${t}</p><button class="btn" data-a="closeSheet">OK</button>`);
};

/* ---------- BANK ---------- */
HUBV.bank = () => {
  const x = X(),
    cs = credit(),
    d = S.debt || 0;
  return `<div class="card"><h3>Accounts</h3><div class="rowx"><span>Cash</span><b>${money(S.cash)}</b></div><div class="rowx"><span>Debt</span><b class="${d ? 'bad' : ''}">${money(d)}</b></div><div class="rowx"><span>Credit score</span><b>${cs}</b></div>
   ${S.cash < 500 && d > 0 ? '<div class="sm bad">Low balance. Your next payment may fail.</div>' : ''}${x.garn ? '<div class="sm bad">Wages are being garnished.</div>' : ''}
   <div class="rowx"><span>Auto-repay from income</span>${btn('bkAuto', '', '<b>' + (x.auto === 0 ? 'Off' : 'On') + '</b>')}</div></div>
  <div class="card"><h3>Savings (3% a year)</h3><div class="rowx"><span>Balance</span><b>${money(x.sav || 0)}</b></div><div class="grid">${[1000, 10000, 100000].map(n => btn('bkSave', n, 'Save ' + money(n))).join('')}${btn('bkSave', 'all', 'Save all')}${btn('bkTake', '', 'Withdraw all')}</div></div>
  <div class="card"><h3>Loans</h3>${LOANS.map(l => `<div class="rowx"><span><b>${l[1]}</b><br><small class="mut">${money(l[2])} at ${(loanRate(l[3]) * 100).toFixed(1)}%/yr</small></span>${btn('bkLoan', l[0], 'Borrow', cs < (l[0] === 'mortgage' ? 640 : 580) ? 'Credit too low' : '')}</div>`).join('')}</div>
  <div class="card"><h3>Repay</h3><div class="grid">${[1000, 10000, 100000].map(n => btn('bkPay', n, 'Pay ' + money(n))).join('')}${btn('bkPay', 'all', 'Pay all')}</div></div>
  <div class="card"><h3>Taxes</h3><div class="sm mut">Applied to what you earned this year.</div>${pillsRow(
    [
      ['honest', 'Honest 30%'],
      ['offshore', 'Offshore 12%'],
      ['evade', 'Evade (20% audit)'],
    ],
    x.tax || 'honest',
    'bkTax',
  )}</div>
  <div class="card"><h3>Insurance</h3>${[
    ['h', 'Health', 'halves medical bills'],
    ['p', 'Property', 'covers 90% of fire or theft'],
    ['l', 'Life', 'pays your heir $500,000'],
    ['m', 'Pet', 'covers most vet bills'],
  ]
    .map(
      ([k, n, t]) =>
        `<div class="rowx"><span><b>${n}</b><br><small class="mut">${t} · $1,200/yr</small></span>${btn('bkIns', k, (x.ins || {})[k] ? '<b>Insured</b>' : 'Buy')}</div>`,
    )
    .join('')}</div>
  ${d > 50000 ? `<div class="card"><h3>Bankruptcy</h3><div class="sm mut">Your cash, investments, then property are sold to pay the debt. The rest is wiped. No borrowing for 7 years.</div>${btn('bkBust', '', 'Declare bankruptcy', '', 'warn')}</div>` : ''}`;
};
ACT.bkAuto = () => {
  const x = X();
  x.auto = x.auto === 0 ? 1 : 0;
  hr();
};
ACT.bkLoan = k => {
  const l = LOANS.find(e => e[0] === k),
    x = X();
  if (!l) return;
  if (credit() < (k === 'mortgage' ? 640 : 580) || (x.bk && S.t - x.bk < 84)) return toast('Refused: credit');
  S.cash += l[2];
  S.debt = (S.debt || 0) + l[2];
  x.rate = Math.max(x.rate || 0, loanRate(l[3]));
  logAdd('You borrowed ' + money(l[2]) + '.', '');
  hr();
};
ACT.bkPay = n => {
  const d = S.debt || 0;
  n = n === 'all' ? d : Math.min(+n, d);
  if (n <= 0 || !pay(n)) return;
  S.debt -= n;
  X().cs = Math.min(60, (X().cs || 0) + 2);
  hr();
};
ACT.bkTax = v => {
  X().tax = v;
  hr();
};
ACT.bkIns = k => {
  const i = (X().ins = X().ins || {});
  if (i[k]) {
    i[k] = 0;
    return hr();
  }
  if (!pay(1200)) return;
  i[k] = 1;
  hr();
};
ACT.bkBust = () => {
  const x = X(),
    m = MK();
  let d = S.debt || 0;
  const take = v => {
    v = Math.max(0, Math.round(v));
    const t = Math.min(v, d);
    d -= t;
    return v - t;
  };
  S.cash = take(S.cash);
  S.cash += take(x.sav || 0);
  x.sav = 0;
  S.dirty = take(S.dirty || 0);
  S.cash += take(m.acct + holdVal());
  m.hold = {};
  m.acct = 0;
  m.ord = [];
  m.pe = [];
  const inv = (x.inv || []).sort((a, b) => a.v - b.v);
  while (d > 0 && inv.length) {
    S.cash += take(inv.shift().v);
  }
  S.debt = 0;
  x.bk = S.t;
  x.cs = 0;
  x.garn = 0;
  fx({ pub: -10, fame: -3 });
  S.news.unshift({ t: S.t, h: S.name + ' files for bankruptcy', k: 'bad' });
  logAdd('You declared bankruptcy.', 'b');
  hr();
};
MONTH_HOOKS.push(() => {
  const x = X();
  let d = S.debt || 0;
  if (!d) {
    x.miss = 0;
    x.garn = 0;
    return;
  }
  d += Math.round((d * (x.rate || 0.06)) / 12);
  S.debt = d;
  if (x.auto !== 0 && S.cash > 500) {
    const p = Math.min(d, Math.round((S.cash - 500) * 0.5));
    if (p > 0) {
      S.cash -= p;
      S.debt -= p;
      x.miss = 0;
      x.garn = 0;
      x.cs = Math.min(60, (x.cs || 0) + 1);
    }
  } else if (S.cash <= 500) {
    x.miss = (x.miss || 0) + 1;
    x.cs = Math.max(-150, (x.cs || 0) - 6);
    if (x.miss >= 3 && !x.garn) {
      x.garn = 1;
      logAdd('Your wages are being garnished.', 'b');
    }
  }
  if (x.garn && S.cash > 0) {
    const g = Math.round(S.cash * 0.25);
    S.cash -= g;
    S.debt = Math.max(0, S.debt - g);
  }
  if (S.cash < 300 && d > 0 && chance(0.3)) toast('Low balance warning');
});
YEAR_HOOKS.push(() => {
  const x = X(),
    base = x.c0 ?? S.cash;
  x.c0 = S.cash;
  const gain = Math.max(0, S.cash - base);
  if (gain <= 0) return;
  const m = x.tax || 'honest';
  if (m === 'honest') {
    const t = Math.round(gain * 0.3);
    S.cash = Math.max(0, S.cash - t);
    logAdd('Income tax: ' + money(t), '');
  } else if (m === 'offshore') {
    const t = Math.round(gain * 0.12 + gain * 0.02);
    S.cash = Math.max(0, S.cash - t);
    logAdd('Offshore structure tax and fees: ' + money(t), '');
    if (chance(0.05)) {
      fx({ pub: -6, fame: 1 });
      S.news.unshift({ t: S.t, h: S.name + ' named in offshore leak', k: 'bad' });
    }
  } else if (chance(0.2)) {
    const t = Math.round(gain * 0.6);
    S.cash = Math.max(0, S.cash - t);
    fx({ pub: -8 });
    S.news.unshift({ t: S.t, h: S.name + ' audited for tax evasion', k: 'bad' });
    logAdd('Audit: tax evasion. Paid ' + money(t), 'b');
  }
  const i = x.ins || {};
  {
    const n = Object.values(i).filter(Boolean).length;
    if (n) S.cash = Math.max(0, S.cash - 1200 * n);
  }
  if (chance(0.03)) {
    const loss = Math.round(Math.max(1000, netWorth() * 0.03)),
      pay0 = i.p ? Math.round(loss * 0.1) : loss;
    S.cash = Math.max(0, S.cash - pay0);
    logAdd((i.p ? 'Insured loss (fire/theft): ' : 'Fire/theft loss: ') + money(pay0), 'b');
  }
});

/* ---------- LOVE ---------- */
const spouse = () => (S.spouse && S.ppl[S.spouse] && S.ppl[S.spouse].alive ? S.ppl[S.spouse] : null);
HUBV.love = () => {
  const sp = spouse(),
    ds = Object.values(S.ppl).filter(
      n => n.alive && !n.pr && n.rel === 'dating' && n.age >= 18 && !isKin(n) && n.id !== S.spouse,
    ),
    kids = Object.values(S.ppl).filter(n => n.alive && n.role === 'Child' && n.cat === 'family');
  return `<div class="card"><h3>${sp ? 'Married to ' + esc(sp.name) : 'Relationship'}</h3>${sp ? `<div class="sm mut">Bond ${sp.bond} · ${money(S.cash)} between you</div><div class="grid mt">${btn('lvKid', '', 'Have a child', '$5,000')}${btn('lvCheat', '', 'Cheat', 'Risky')}${btn('lvDiv', '', 'Divorce', X().pre ? 'Prenup: keep your money' : 'Costs half your cash', 'warn')}</div>` : '<div class="sm mut">Not married.</div>'}</div>
   <div class="card"><h3>Dating app</h3><div class="sm mut">Adults only. Your looks and wealth change who swipes right.</div>${btn('lvSwipe', '', 'Swipe', '1 AP')}${ds.map(n => `<div class="rowx"><span><b>${esc(n.name)}</b> <small class="mut">${n.age} · bond ${n.bond}${tierOfNW(n.nw) ? ' · ' + tierOfNW(n.nw) : ''}</small></span>${sp ? '' : btn('lvMarry', n.id + '|0', 'Marry', '$10,000')}${sp ? '' : btn('lvMarry', n.id + '|1', 'Marry + prenup', '$13,000')}</div>`).join('')}</div>
   ${kids.length ? `<div class="card"><h3>Children</h3>${kids.map(k => `<div class="rowx"><span><b>${esc(k.name)}</b> <small class="mut">${k.age}</small></span>${btn('lvSchool', k.id, k.sch ? '<b>Private school</b>' : 'Private school ($20k/yr)')}</div>`).join('')}</div>` : ''}`;
};
ACT.lvSwipe = () => {
  if (S.ap < 1 || age() < 18) return toast('Not now');
  S.ap--;
  const ag = clamp(age() + between(-6, 6), 18, 90),
    n = mkNpc({
      age: ag,
      cat: 'contact',
      role: pick(['Designer', 'Nurse', 'Engineer', 'Chef', 'Teacher', 'Photographer']),
      bond: between(8, 25),
      cls: chance(0.1) ? 'rich' : '',
    });
  const p = clamp(0.35 + (S.looks - 50) / 150 + tl() * 0.1, 0.1, 0.9);
  if (chance(p)) {
    n.rel = 'dating';
    n.bond += 15;
    toast('Match: ' + n.first);
    logAdd('You matched with ' + n.name + '.', 'g');
  } else {
    delete S.ppl[n.id];
    toast('No matches');
  }
  hr();
};
ACT.lvMarry = p => {
  const [id, pre] = p.split('|'),
    n = S.ppl[id],
    c = pre === '1' ? 13000 : 10000;
  if (!n || n.age < 18 || isKin(n) || age() < 18 || spouse() || n.bond < 45)
    return toast(n && n.bond < 45 ? 'Bond too low' : 'Not possible');
  if (!pay(c)) return;
  S.spouse = n.id;
  X().pre = +pre;
  n.rel = 'spouse';
  n.cat = 'family';
  n.role = 'Spouse';
  n.bond += 15;
  logAdd('You married ' + n.name + '.', 'g');
  fx({ hap: 12, fame: 1 });
  hr();
};
ACT.lvKid = () => {
  const sp = spouse();
  if (!sp || sp.bond < 40 || !pay(5000)) return;
  const k = mkNpc({ age: 0, cat: 'family', role: 'Child', bond: 70 });
  k.name = k.first + ' ' + S.name.split(' ').slice(-1)[0];
  k.nw = 0;
  S.fam.push(k.id);
  fx({ hap: 8 });
  logAdd('A child is born: ' + k.name + '.', 'g');
  hr();
};
ACT.lvSchool = id => {
  const k = S.ppl[id];
  if (!k) return;
  k.sch = k.sch ? 0 : 1;
  hr();
};
ACT.lvCheat = () => {
  const sp = spouse();
  if (!sp) return;
  S.ap = Math.max(0, S.ap - 1);
  if (chance(0.45)) {
    sp.bond -= 40;
    remember(sp, 'cheated on me', -40);
    fx({ pub: -8, hap: -6 });
    S.news.unshift({ t: S.t, h: S.name + ' caught cheating', k: 'bad' });
    linked(sp).forEach(o => (o.bond -= 4));
    toast('Caught');
  } else {
    fx({ hap: 3 });
    toast('Nobody knows... yet');
  }
  hr();
};
ACT.lvDiv = () => {
  const sp = spouse();
  if (!sp) return;
  bump('divorces');
  const loss = X().pre ? 0 : Math.round(S.cash / 2);
  S.cash -= loss;
  sp.nw += loss;
  sp.rel = '';
  sp.cat = 'contact';
  sp.role = 'Ex-spouse';
  sp.bond -= 20;
  S.spouse = 0;
  X().pre = 0;
  fx({ hap: -8, pub: -3 });
  logAdd('You divorced ' + sp.name + (loss ? ' and paid ' + money(loss) : '') + '.', 'b');
  hr();
};
YEAR_HOOKS.push(() => {
  const kids = Object.values(S.ppl).filter(n => n.alive && n.role === 'Child' && n.age < 18);
  kids.forEach(k => {
    const c = k.sch ? 28000 : 8000;
    S.cash -= c;
    if (S.cash < 0) settle();
  });
  const sp = spouse();
  if (sp && sp.bond < 10 && chance(0.3)) {
    sp.cat = 'contact';
    sp.role = 'Ex-spouse';
    S.spouse = 0;
    logAdd(sp.name + ' leaves you.', 'b');
  }
});

/* ---------- HEALTH ---------- */
HUBV.health = () => {
  const f = X().ins && X().ins.h ? 0.5 : 1;
  const row = (k, t, c, s) =>
    `<div class="rowx"><span><b>${t}</b><br><small class="mut">${s}</small></span>${btn('hlAct', k, money(Math.round(c * f)), '1 AP')}</div>`;
  return `<div class="card"><h3>Health ${S.stats.H}</h3><div class="sm mut">Your looks never change: surgery and gyms cannot alter them.${f < 1 ? ' Insurance halves these bills.' : ''}</div></div>
  <div class="card">${row('check', 'Checkup', 200, 'Catches illness early')}${row('gym', 'Gym month', 150, '+2 health, once a year')}${row('therapy', 'Therapy session', 250, 'Happier, calmer')}${row('rehab', 'Rehab', 5000, 'Clears addiction and stress')}</div>`;
};
ACT.hlAct = k => {
  const f = X().ins && X().ins.h ? 0.5 : 1,
    c = { check: 200, gym: 150, therapy: 250, rehab: 5000 }[k];
  if (!c || S.ap < 1 || !pay(c * f)) return toast(S.ap < 1 ? 'No AP' : '');
  S.ap--;
  const x = X();
  if (k === 'check') {
    if (S.flags.ill === 1) {
      S.flags.ill = 0;
      toast('Caught early. Treated.');
    } else toast('All clear');
    fx({ H: 1 });
  } else if (k === 'gym') {
    if ((x.gym === S.t / 12) | 0) toast('Already trained this year');
    else {
      x.gym = (S.t / 12) | 0;
      fx({ H: 2 });
    }
  } else if (k === 'therapy') fx({ hap: 6, m: 1 });
  else {
    S.flags.addict = 0;
    fx({ hap: 4, H: 3 });
  }
  hr();
};

/* ---------- COURT: sue someone; three-round courtroom scene ---------- */
const SUE = [
  ['landlord', 'Landlord', 3e3],
  ['employer', 'Employer', 5e3],
  ['paper', 'Newspaper (libel)', 4e3],
  ['neighbor', 'Neighbor', 2e3],
  ['corp', 'Corporation', 2e4],
];
HUBV.court =
  () => `<div class="card"><h3>Sue someone</h3><div class="sm mut">Filing costs money. A judge hears three rounds; you pick your approach each time.</div>${SUE.map(s => `<div class="rowx"><span><b>${s[1]}</b><br><small class="mut">filing ${money(s[2])}</small></span>${btn('cSue', s[0], 'File')}</div>`).join('')}</div>
  <div class="card sm mut">Win rate depends on your Intellect and Charm, and on how well you read the judge.</div>`;
ACT.cSue = k => {
  const s = SUE.find(e => e[0] === k);
  if (!s || S.ap < 1 || !pay(s[2])) return;
  S.ap--;
  const lean = pick(['facts', 'heart', 'rules']);
  const rd = q => ({
    q,
    o: [
      [
        'Lead with facts',
        st => {
          const g = (lean === 'facts' ? 2 : 0) + (S.stats.I > 60 ? 1 : 0) + (rnd() < 0.4 ? 1 : 0);
          st.score += g;
          return g >= 2 ? 'The judge nods.' : 'Unmoved.';
        },
      ],
      [
        'Appeal to fairness',
        st => {
          const g = (lean === 'heart' ? 2 : 0) + (S.stats.C > 60 ? 1 : 0) + (rnd() < 0.4 ? 1 : 0);
          st.score += g;
          return g >= 2 ? 'Heads tilt your way.' : 'It lands flat.';
        },
      ],
      [
        'Cite procedure',
        st => {
          const g = (lean === 'rules' ? 2 : 0) + (rnd() < 0.5 ? 1 : 0) + (S.flags.barPassed ? 1 : 0);
          st.score += g;
          return g >= 2 ? 'Procedure is on your side.' : 'The other side objects.';
        },
      ],
    ],
  });
  scnGo({
    title: 'Courtroom: you v. ' + s[1],
    steps: [
      {
        q: 'Which evidence do you lead with?',
        o: [
          [
            'Documents',
            st => {
              const g = lean === 'rules' || lean === 'facts' ? 2 : 0;
              st.score += g;
              return g ? 'The paper trail holds.' : 'The judge skims it.';
            },
          ],
          [
            'A witness',
            st => {
              const g = lean === 'heart' ? 2 : rnd() < 0.3 ? 1 : 0;
              st.score += g;
              return g > 1 ? 'The room goes quiet.' : 'The witness wavers.';
            },
          ],
          [
            'Hire an expert ($1,500)',
            st => {
              if (!pay(1500)) return 'You cannot afford one.';
              st.score += 2;
              return 'The expert is hard to argue with.';
            },
          ],
        ],
      },
      rd('Opening statement. How do you open?'),
      rd('The evidence is presented. Your move?'),
      rd('Closing argument. How do you finish?'),
    ],
    end: st => {
      const win = st.score >= 7 || (st.score >= 5 && chance(0.5));
      verdictOn(win);
      if (win) {
        const dm = Math.round(s[2] * between(5, 20));
        earn(dm);
        fx({ pub: 2, fame: s[0] === 'corp' ? 2 : 0 });
        return 'You win. Damages: ' + money(dm) + '.';
      }
      fx({ pub: -2 });
      return 'You lose. The filing fee is gone and word spreads.';
    },
  });
};

ACT.bkSave = n => {
  n = n === 'all' ? Math.floor(S.cash) : +n;
  if (!(n > 0)) return;
  if (S.cash < n) return toast('Need ' + money(n));
  S.cash -= n;
  X().sav = (X().sav || 0) + n;
  hr();
};
ACT.bkTake = () => {
  const x = X();
  S.cash += x.sav || 0;
  x.sav = 0;
  hr();
};
MONTH_HOOKS.push(() => {
  const x = X();
  if (x.sav > 0) x.sav = Math.round(x.sav * (1 + 0.03 / 12) * 100) / 100;
});
