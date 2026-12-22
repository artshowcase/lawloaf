/* ===== presidency: monthly country sim, policy actions, crisis chains, elections, coups ===== */
const GROUPS = { workers: 'Workers', business: 'Business', youth: 'Youth', elders: 'Elders', rural: 'Rural', urban: 'Urban' };
const POSTS = ['Prime advisor', 'Finance', 'Defense', 'Justice', 'Interior', 'Health', 'Foreign affairs', 'Intelligence'];
function startPres() {
  const c = C(S.loc),
    p = profile(S.loc);
  const base = [0, 40, 50, 55, 62, 70][c.gdp];
  S.pres = {
    c: {
      gdp: base,
      growth: 50,
      unemp: 40,
      infl: 35,
      debt: 40,
      crime: p.crimeRate,
      health: 45 + c.gdp * 7,
      edu: 40 + c.gdp * 7,
      env: 55,
      corr: c.corr,
      unrest: 15,
      press: p.press,
      mil: c.mil * 18,
      rights: p.rights,
    },
    app: 58,
    grp: { workers: 55, business: 55, youth: 55, elders: 55, rural: 55, urban: 55 },
    bud: { health: 20, edu: 20, defense: 15, police: 15, welfare: 15, infra: 15 },
    tax: { inc: 25, corp: 22 },
    tr: 100000,
    leg: 55,
    pc: 3,
    mo: 0,
    term: 1,
    cab: [],
    power: 'elected',
    lim: p.lim,
    laws: [],
    crisis: null,
  };
  const pr = S.pres;
  POSTS.forEach(po => {
    const n = mkNpc({ cn: S.loc, age: between(38, 66), role: po, cat: 'staff', bond: 20, cls: 'rich' });
    n.cab = po;
    n.loy = between(30, 80);
    pr.cab.push(n.id);
  });
  S.job = 'President';
  S.ap = 3;
  logAdd('You took office as president of ' + S.loc + '.', 'g');
  save();
  render();
  queueScene({
    icon: '🏛️',
    title: 'Inauguration',
    body: `<p>${flag(c.iso)} ${esc(S.loc)} is yours to lead. It is a ${esc(GOVLABEL(c))}. Every month is a turn: set the budget, pass policy, manage your cabinet, and survive the crises.</p>`,
  });
}
const RAT = v => (v > 66 ? 'good' : v > 40 ? 'warn' : 'bad');
function econStep() {
  const pr = S.pres,
    c = pr.c,
    b = pr.bud,
    t = pr.tax,
    g = C(S.loc).gdp;
  const drift = (k, target, rate) => {
    c[k] = clamp(c[k] + (target - c[k]) * rate + (rnd() - 0.5) * 2);
  };
  drift(
    'growth',
    50 +
      (b.infra - 15) * 0.8 +
      (25 - t.inc) * 0.3 +
      (22 - t.corp) * 0.4 -
      (c.unrest > 50 ? (c.unrest - 50) * 0.4 : 0) -
      (c.infl > 60 ? (c.infl - 60) * 0.3 : 0),
    0.12,
  );
  drift('unemp', 70 - c.growth * 0.7, 0.1);
  drift('infl', 30 + (b.welfare - 15) * 0.4 + pr.pc * 0 + (c.debt - 40) * 0.2, 0.08);
  drift('health', 40 + b.health * 1.3 + g * 3, 0.05);
  drift('edu', 35 + b.edu * 1.3 + g * 3, 0.05);
  drift('crime', 70 - b.police * 1.4 - c.edu * 0.3 + c.unemp * 0.3, 0.06);
  drift('unrest', 20 + c.unemp * 0.4 + c.crime * 0.2 - b.welfare * 0.5 + (100 - c.rights) * 0.1, 0.1);
  drift('mil', b.defense * 3 + C(S.loc).mil * 10, 0.04);
  c.debt = clamp(
    c.debt +
      (15 - (100 - (b.health + b.edu + b.defense + b.police + b.welfare + b.infra))) * 0 +
      (Object.values(b).reduce((a, x) => a + x, 0) - (t.inc + t.corp) * 2.1) * 0.02 -
      (c.growth - 40) * 0.02,
  );
  c.corr = clamp(c.corr + (rnd() - 0.52) * 1.2);
}
function approvalStep() {
  const pr = S.pres,
    c = pr.c,
    g = pr.grp,
    tgt = {
      workers: 100 - c.unemp * 0.7 - c.infl * 0.3 + pr.bud.welfare,
      business: c.growth * 0.7 + (40 - pr.tax.corp) + 30 - c.unrest * 0.2,
      youth: c.edu * 0.5 + (100 - c.unrest) * 0.3 + c.rights * 0.2 + (100 - c.corr) * 0.1,
      elders: c.health * 0.6 + (100 - c.crime) * 0.3 + pr.bud.welfare,
      rural: c.growth * 0.4 + pr.bud.infra * 2 + (40 - pr.tax.inc) + 20,
      urban: (100 - c.crime) * 0.4 + c.env * 0.3 + c.growth * 0.3 + 10,
    };
  let sum = 0;
  for (const k in g) {
    g[k] = clamp(g[k] + (tgt[k] - g[k]) * 0.12);
    sum += g[k];
  }
  const bias = (S.rep.pub - 50) / 20 + looksMod() * 2;
  pr.app = clamp(sum / 6 + bias - (pr.c.corr > 70 ? 3 : 0) + (S.m > 30 ? 1 : 0));
}
function presMonth() {
  const pr = S.pres;
  if (!pr) return;
  S.t++;
  if (S.t % 12 === 0) presYear();
  S.ap = 3;
  pr.pc = Math.min(6, pr.pc + (S.t % 2 ? 1 : 0));
  pr.mo++;
  const gdpGrow = S.cash;
  S.cash += Math.round((400000 / 12) * (1 + pr.c.corr / 200));
  tickQ();
  npcCrimes();
  econStep();
  approvalStep();
  pr.tr = Math.max(
    0,
    treasury() +
      Math.round((pr.tax.inc + pr.tax.corp) * (C(S.loc).gdp + 1) * 150 - Object.values(pr.bud).reduce((a, x) => a + x, 0) * 60),
  );
  if (chance(0.16) && !pr.crisis) startCrisis();
  coupWatch();
  if (pr.mo % 12 === 0) {
    const a = age();
    healthTick(a);
    fx({ H: -1 });
    if (chance(0.5))
      S.news.unshift({
        t: S.t,
        h: pick([
          'Economy ' + (pr.c.growth > 55 ? 'grows' : 'slows') + ' in ' + S.loc,
          'Approval at ' + Math.round(pr.app) + '%',
          'Opposition demands reforms',
          'Budget debate heats up',
        ]),
      });
  }
  if (pr.mo >= 48 && !S.flags.elecPending) {
    S.flags.elecPending = 1;
    presElection();
  }
  if (pr.app < 8 && pr.c.unrest > 70) streetsScene();
  save();
  if (!_sheetOpen) render();
}
/* ---- policy actions via a compact generator ---- */
function PA(id, name, cat, sk, ap, cash, G, B, wl, more) {
  defAction({
    id,
    name,
    cat,
    when: () => !!S.pres,
    ap,
    cash,
    tr: 1,
    skill: sk,
    cool: more?.cool || 2,
    outcomes: [
      { k: 'great', w: 15, t: wl[0], fx: scale(G, 1.5) },
      { k: 'good', w: 35, t: wl[0], fx: G },
      { k: 'mixed', w: 25, t: wl[1], fx: Object.assign(scale(G, 0.4), { app: -2 }) },
      { k: 'bad', w: 18, t: wl[2], fx: B, later: more?.later },
      { k: 'disaster', w: 7, t: wl[3] || wl[2], fx: scale(B, 2), later: [['scandal', 2, { why: name }, 0.7]] },
    ],
  });
}
const scale = (o, m) => {
  const r = {};
  for (const k in o) r[k] = Math.round(o[k] * m * 10) / 10;
  return r;
};
PA(
  'cutcorp',
  'Cut corporate tax',
  'econ',
  { I: 0.5, P: 0.5 },
  1,
  0,
  { 'c.growth': 5, 'c.debt': 3, app: 1, biz: 3 },
  { 'c.growth': -1, app: -5 },
  ['Business cheers and investment returns.', 'Parliament waters it down.', 'Voters call it a giveaway to the rich.'],
  { cool: 6 },
);
PA(
  'taxrich',
  'Tax the wealthy',
  'econ',
  { P: 0.6, C: 0.4 },
  1,
  0,
  { 'c.debt': -5, app: 2, 'c.growth': -1 },
  { app: -4, biz: -5 },
  ['The treasury gets a boost.', 'A compromise bill passes, smaller.', 'Capital flight and angry donors.'],
  { cool: 6 },
);
PA(
  'stimulus',
  'Stimulus package',
  'econ',
  { I: 0.6, P: 0.4 },
  1,
  20000,
  { 'c.growth': 6, 'c.unemp': -5, 'c.debt': 5, app: 3 },
  { 'c.debt': 6, 'c.infl': 4, app: -2 },
  ['Money flows and jobs return.', 'Part of it leaks into waste.', 'Inflation bites.'],
  { cool: 8 },
);
PA(
  'austerity',
  'Austerity budget',
  'econ',
  { I: 0.6, P: 0.4 },
  1,
  0,
  { 'c.debt': -8, 'c.growth': -2, app: -3 },
  { app: -9, 'c.unrest': 8 },
  ['Debt falls; the public sulks.', 'You pass half the cuts.', 'Riots over cuts.'],
  { cool: 10 },
);
PA(
  'trade',
  'Negotiate a trade deal',
  'foreign',
  { I: 0.4, C: 0.6 },
  1,
  0,
  { 'c.growth': 4, app: 2, biz: 3 },
  { app: -2, 'c.growth': -1 },
  ['A deal opens new markets.', 'Talks drag on.', 'The deal collapses publicly.'],
  { cool: 6 },
);
PA(
  'tariff',
  'Impose tariffs',
  'foreign',
  { P: 0.7, I: 0.3 },
  1,
  0,
  { 'c.growth': 1, app: 2, 'c.infl': 3 },
  { 'c.growth': -4, 'c.infl': 5, app: -4 },
  ['Local industry cheers.', 'Partners retaliate.', 'A trade war starts.'],
  { cool: 6 },
);
PA(
  'taxcrack',
  'Crack down on tax evasion',
  'econ',
  { I: 0.5, P: 0.5 },
  1,
  0,
  { 'c.debt': -4, 'c.corr': -3, app: 2 },
  { app: -3, biz: -3 },
  ['Billions recovered.', 'The big fish settle.', 'Your own donors are caught up.'],
  { cool: 8 },
);
PA(
  'privat',
  'Privatize utilities',
  'econ',
  { I: 0.5, P: 0.5 },
  1,
  0,
  { tr: 30000, 'c.debt': -6, app: -2, biz: 3 },
  { app: -8, 'c.unrest': 6 },
  ['A windfall for the treasury.', 'Union pressure softens it.', 'Prices spike and tempers rise.'],
  { cool: 12 },
);
PA(
  'health',
  'Expand healthcare',
  'social',
  { I: 0.5, C: 0.5 },
  1,
  12000,
  { 'c.health': 8, app: 4 },
  { 'c.debt': 4, app: -2 },
  ['Clinics open nationwide.', 'Rollout is slow.', 'Waste and delays.'],
  { cool: 6 },
);
PA(
  'schools',
  'Fund schools',
  'social',
  { I: 0.5, C: 0.5 },
  1,
  8000,
  { 'c.edu': 7, app: 3 },
  { 'c.debt': 3, app: -1 },
  ['Classrooms improve.', 'Slow results.', 'Funds vanish.'],
  { cool: 6 },
);
PA(
  'police',
  'Police reform',
  'social',
  { P: 0.5, C: 0.5 },
  1,
  0,
  { 'c.crime': -5, 'c.rights': 4, app: 3 },
  { 'c.unrest': 5, app: -3 },
  ['Trust and safety improve.', 'Resistance inside the force.', 'A scandal derails it.'],
  { cool: 8 },
);
PA(
  'climate',
  'Pass a climate act',
  'social',
  { I: 0.6, C: 0.4 },
  1,
  10000,
  { 'c.env': 10, app: 2 },
  { app: -3, 'c.growth': -2 },
  ['Clean energy takes off.', 'Industry waters it down.', 'Blackouts in winter.'],
  { cool: 8 },
);
PA(
  'wage',
  'Raise minimum wage',
  'social',
  { C: 0.6, P: 0.4 },
  1,
  0,
  { 'c.unemp': 1, app: 4, 'c.unrest': -5 },
  { app: -2, biz: -3 },
  ['Workers cheer.', 'Phased in slowly.', 'Small firms close.'],
  { cool: 8 },
);
PA(
  'press',
  'Give a press conference',
  'power',
  { C: 0.6, P: 0.4 },
  1,
  0,
  { app: 3, pub: 3 },
  { app: -3, pub: -3 },
  ['You own the room.', 'A flat performance.', 'A gaffe goes viral.'],
  { cool: 1 },
);
PA(
  'summit',
  'Host a diplomatic summit',
  'foreign',
  { C: 0.7, I: 0.3 },
  1,
  6000,
  { 'c.growth': 2, app: 2, pol: 3 },
  { app: -1 },
  ['The world applauds.', 'Pleasant and empty.', 'A rude incident.'],
  { cool: 6 },
);
PA(
  'parade',
  'Hold a military parade',
  'power',
  { P: 0.8, C: 0.2 },
  1,
  5000,
  { 'c.mil': 4, app: 2 },
  { app: -2 },
  ['A show of strength.', 'Mixed reactions.', 'Costly and tone-deaf.'],
  { cool: 12 },
);
PA(
  'surveil',
  'Expand surveillance',
  'power',
  { I: 0.4, P: 0.6 },
  1,
  0,
  { 'c.crime': -4, 'c.rights': -6, app: -1, m: -4 },
  { app: -6, 'c.rights': -8 },
  ['Crime drops. So do freedoms.', 'Courts push back.', 'A leak exposes everything.'],
  { cool: 10 },
);
PA(
  'protestcrack',
  'Crack down on protests',
  'power',
  { P: 0.7, C: 0.3 },
  1,
  0,
  { 'c.unrest': -10, 'c.rights': -8, m: -5 },
  { 'c.unrest': 8, app: -8, m: -6 },
  ['The square empties.', 'It flares up again.', 'Images of violence shock the world.'],
  { cool: 4 },
);
PA(
  'pardon',
  'Pardon a friend',
  'power',
  { P: 0.5, C: 0.5 },
  1,
  0,
  { pol: 2, m: -3 },
  { app: -6, pub: -6, m: -4 },
  ['A quiet favour.', 'The press asks questions.', 'Outrage.'],
  { cool: 12 },
);
PA(
  'court',
  'Pack the courts with allies',
  'power',
  { I: 0.3, P: 0.7 },
  1,
  0,
  { pol: 4, 'c.rights': -4, m: -3 },
  { app: -6, pub: -5 },
  ['The bench tilts your way.', 'Senate blocks the worst names.', 'A constitutional storm.'],
  { cool: 18 },
);
PA(
  'emergency',
  'Declare emergency powers',
  'power',
  { P: 0.8, I: 0.2 },
  2,
  0,
  { 'c.rights': -10, pol: 6, m: -6 },
  { app: -12, 'c.unrest': 10 },
  ['You govern by decree.', 'Parliament pushes back.', 'Protests erupt.'],
  { cool: 24 },
);
PA(
  'seize',
  'Seize billionaire assets',
  'econ',
  { P: 0.8, I: 0.2 },
  2,
  0,
  { tr: 80000, cash: 5000, 'c.debt': -10, m: -8, biz: -8 },
  { app: -8, 'c.growth': -5 },
  ['Billions flow to the state, and some to you.', 'Partial seizures stall in court.', 'Capital flees in a week.'],
  { cool: 36 },
);
PA(
  'termlimit',
  'Abolish term limits',
  'power',
  { P: 0.8, I: 0.2 },
  2,
  0,
  { pol: 3, m: -8, noLimit: 1 },
  { app: -12, 'c.unrest': 12 },
  ['You remove the clock.', 'Legislature balks.', 'Mass protests.'],
  { cool: 48 },
);
PA(
  'housing',
  'Launch a housing program',
  'social',
  { I: 0.5, C: 0.5 },
  1,
  9000,
  { app: 4, 'c.unemp': -2, 'c.debt': 3 },
  { app: -2, 'c.debt': 5 },
  ['New homes rise.', 'Slow construction.', 'Cost overruns.'],
  { cool: 8 },
);
PA(
  'migrate',
  'Immigration reform',
  'social',
  { I: 0.5, C: 0.5 },
  1,
  0,
  { 'c.growth': 3, app: 1 },
  { app: -5, 'c.unrest': 4 },
  ['A balanced deal passes.', 'It stalls.', 'It splits your coalition.'],
  { cool: 10 },
);
defAction({
  id: 'purge',
  name: 'Purge a disloyal minister',
  cat: 'power',
  when: () => !!S.pres,
  ap: 1,
  skill: { P: 0.7, I: 0.3 },
  cool: 4,
  outcomes: [
    {
      k: 'good',
      w: 55,
      t: 'A minister is dismissed and a loyalist replaces them.',
      fx: { pol: 2, pub: -1 },
      fn: () => purgeOne(),
    },
    { k: 'bad', w: 35, t: 'The minister leaks on the way out.', fx: { pub: -4, app: -3 }, fn: () => purgeOne() },
    {
      k: 'disaster',
      w: 10,
      t: 'The minister is arrested for corruption and drags you into it.',
      fx: { pub: -8 },
      later: [['scandal', 1, { why: 'purge' }, 1]],
      fn: () => purgeOne(),
    },
  ],
});
function purgeOne() {
  const pr = S.pres,
    w = pr.cab
      .map(i => S.ppl[i])
      .filter(n => n && n.alive)
      .sort((a, b) => a.loy - b.loy)[0];
  if (!w) return;
  w.alive = false;
  w.cat = 'rival';
  const n = mkNpc({ cn: S.loc, age: between(38, 60), role: w.cab, cat: 'staff', cls: 'rich' });
  n.cab = w.cab;
  n.loy = between(50, 90);
  pr.cab[pr.cab.indexOf(w.id)] = n.id;
  w.cat = 'rival';
  w.alive = true;
  w.bond = -40;
  w.fear = 0;
  remember(w, 'was fired by you', -30);
}
/* ---- crisis chains ---- */
const CRISES = [
  {
    id: 'pandemic',
    t: 'Outbreak',
    ic: '🦠',
    s: [
      [
        'Unknown illness spreads in the capital',
        'Hospitals report a cluster of severe cases.',
        [
          ['Close borders and gather data', { 'c.growth': -3, app: -1 }, 1],
          ['Wait for more evidence', {}, 0],
          ['Downplay it', { app: 2 }, -1],
        ],
      ],
      [
        'Cases surge',
        'Doctors ask for a lockdown.',
        [
          ['Lockdown', { 'c.growth': -8, 'c.unrest': 6, 'c.health': 4 }, 1],
          ['Targeted measures', { 'c.growth': -3 }, 0],
          ['Stay open', { 'c.growth': 2, 'c.health': -8, app: -4 }, -1],
        ],
      ],
    ],
    end: [
      'Vaccines arrive and the country recovers.',
      'Months of hardship, then slow recovery.',
      'Waves of illness leave scars.',
    ],
  },
  {
    id: 'crash',
    t: 'Banking panic',
    ic: '🏦',
    s: [
      [
        'A major bank wobbles',
        'Depositors are queueing.',
        [
          ['Guarantee deposits', { 'c.debt': 8, app: 1 }, 1],
          ['Let it fail', { 'c.growth': -6, app: -3 }, -1],
          ['Quietly arrange a merger', { 'c.debt': 3 }, 0],
        ],
      ],
      [
        'Markets slide',
        'Foreign investors are nervous.',
        [
          ['Rate cuts and stimulus', { 'c.growth': 3, 'c.infl': 4 }, 1],
          ['Hold the line', {}, 0],
          ['Blame foreigners', { app: 2, 'c.growth': -3 }, -1],
        ],
      ],
    ],
    end: ['Calm returns.', 'A shallow recession follows.', 'A deep recession drags on.'],
  },
  {
    id: 'quake',
    t: 'Disaster strikes',
    ic: '🌊',
    s: [
      [
        'A powerful quake hits a major city',
        'Thousands are trapped.',
        [
          ['Fly to the scene', { app: 3, S: -2 }, 1],
          ['Send the army', { 'c.mil': -2 }, 0],
          ['Wait for reports', { app: -4 }, -1],
        ],
      ],
      [
        'Rebuilding begins',
        'Aid is arriving slowly.',
        [
          ['Fast-track reconstruction', { 'c.debt': 6, app: 3 }, 1],
          ['Appeal for foreign aid', { app: 1 }, 0],
          ['Divert funds to the military', { app: -6, m: -3 }, -1],
        ],
      ],
    ],
    end: ['The country rebuilds, stronger.', 'Recovery is slow.', 'Resentment lingers.'],
  },
  {
    id: 'standoff',
    t: 'Border standoff',
    ic: '🛡️',
    s: [
      [
        'Troops gather at the border',
        'A neighbour is mobilising.',
        [
          ['Open back-channel talks', { C: 1 }, 1],
          ['Mobilise', { 'c.mil': 3, 'c.growth': -2 }, 0],
          ['Issue ultimatum', { app: 2, m: -2 }, -1],
        ],
      ],
      [
        'Shots fired',
        'A patrol is attacked.',
        [
          ['De-escalate', { app: -1, pub: 2 }, 1],
          ['Show force', { 'c.mil': 3 }, 0],
          ['Strike back', { app: 3, m: -6, 'c.unrest': 4 }, -1],
        ],
      ],
    ],
    end: ['A ceasefire holds.', 'A tense stalemate.', 'Open war looms.'],
  },
  {
    id: 'scandal2',
    t: 'Cabinet scandal',
    ic: '🗞️',
    s: [
      [
        'A minister is accused of taking bribes',
        'The press has documents.',
        [
          ['Fire them now', { app: 2, pol: -1 }, 1],
          ['Stand by them', { app: -4 }, -1],
          ['Order an inquiry', {}, 0],
        ],
      ],
      [
        'New leaks',
        'More names appear.',
        [
          ['Open the books', { pub: 4, pol: -3 }, 1],
          ['Stonewall', { pub: -4 }, -1],
          ['Blame the media', { app: -2 }, 0],
        ],
      ],
    ],
    end: ['Public trust returns.', 'The story fades.', 'Trust erodes.'],
  },
  {
    id: 'strike',
    t: 'General strike',
    ic: '✊',
    s: [
      [
        'Unions call a national strike',
        'Ports and railways stop.',
        [
          ['Negotiate', { 'c.growth': -2, app: 1 }, 1],
          ['Hold firm', { 'c.growth': -4, app: -2 }, 0],
          ['Ban the strike', { 'c.unrest': 8, 'c.rights': -6, m: -4 }, -1],
        ],
      ],
      [
        'Stalemate',
        'Shelves are emptying.',
        [
          ['Concede', { app: 3, 'c.debt': 3 }, 1],
          ['Compromise', {}, 0],
          ['Send in troops', { 'c.unrest': 10, m: -6 }, -1],
        ],
      ],
    ],
    end: ['A deal is signed.', 'An uneasy truce.', 'Resentment hardens.'],
  },
];
function startCrisis() {
  const pr = S.pres,
    cr = pick(CRISES);
  pr.crisis = { id: cr.id, i: 0, score: 0 };
  later('crisis', 1, { id: cr.id }, 1);
}
CQ.crisis = it => {
  const pr = S.pres;
  if (!pr || !pr.crisis) return;
  const cr = CRISES.find(x => x.id === pr.crisis.id),
    st = cr.s[pr.crisis.i];
  if (!st) {
    pr.crisis = null;
    return;
  }
  return {
    icon: cr.ic,
    title: cr.t + ': ' + st[0],
    body: '<p>' + esc(st[1]) + '</p>',
    choices: st[2].map(ch => ({
      t: ch[0],
      big: 1,
      do: () => {
        fx(ch[1]);
        pr.crisis.score += ch[2];
        pr.crisis.i++;
        warn(cr.t);
        if (pr.crisis.i < cr.s.length) {
          later('crisis', between(1, 2), { id: cr.id });
        } else {
          const sc = pr.crisis.score;
          pr.crisis = null;
          const r = sc >= 1 ? 0 : sc === 0 ? 1 : 2;
          fx({ app: [4, 0, -6][r] });
          logAdd(cr.t + ' resolved: ' + cr.end[r], r ? 'b' : 'g');
          return cr.end[r];
        }
        return 'It is not over. More is coming.';
      },
    })),
  };
};
CQ.scandal = it => ({
  icon: '🗞️',
  title: 'Scandal',
  body: `<p>Your handling of “${esc(it.pl.why || 'a decision')}” is in the headlines.</p>`,
  choices: [
    {
      t: 'Apologise',
      do: () => {
        fx({ app: -2, pub: 1 });
        return 'The storm passes.';
      },
    },
    {
      t: 'Attack the press',
      do: () => {
        fx({ app: -4, pub: -4, m: -2 });
        return 'It deepens the story.';
      },
    },
  ],
});
/* ---- coups & assassination: both are telegraphed in stages you can counter ---- */
function coupWatch() {
  const pr = S.pres;
  if (!pr || pr.plot) return;
  const risk =
    (100 - pr.app) / 300 +
    (pr.c.mil > 60 ? 0.01 : 0) +
    (pr.c.unrest > 60 ? 0.03 : 0) +
    (C(S.loc).gov === 'J' ? 0.03 : 0) -
    (pr.guard || 0) * 0.03;
  if (chance(risk * 0.12)) {
    pr.plot = { st: 0, kind: chance(0.7) ? 'coup' : 'hit' };
    warn('rumours');
    later('plot', 2, {}, 1);
  }
}
CQ.plot = it => {
  const pr = S.pres;
  if (!pr || !pr.plot) return;
  const p = pr.plot,
    coup = p.kind === 'coup',
    noun = coup ? 'a coup' : 'an assassination';
  const stages = [
    [
      'Whispers in the corridors',
      `Your staff hear talk of ${noun}.`,
      [
        ['Order quiet inquiries', { I: 0 }, 2],
        ['Reshuffle the guard', {}, 1],
        ['Ignore it', {}, 0],
      ],
    ],
    [
      'A source gives names',
      'An informant offers a list.',
      [
        ['Arrest the ringleaders', { m: -4, pub: -3 }, 3],
        ['Bribe the wavering', { cash: -20000 }, 2],
        ['Hide in the residence', {}, 1],
        ['Do nothing', {}, 0],
      ],
    ],
    [
      'It is tonight',
      'You have hours.',
      [
        ['Rally loyal units', {}, 3],
        ['Leave the capital', {}, 2],
        ['Trust your guards', {}, 1],
        ['Stay put', {}, 0],
      ],
    ],
  ];
  const sg = stages[p.st];
  return {
    icon: '⚠️',
    title: sg[0],
    body: '<p>' + esc(sg[1]) + '</p>',
    choices: sg[2].map(ch => ({
      t: ch[0],
      big: 1,
      do: () => {
        fx(ch[1]);
        p.prep = (p.prep || 0) + ch[2];
        warn(sg[0]);
        p.st++;
        if (p.st < 3) {
          later('plot', between(1, 2), {});
          return 'You will not be caught off guard by this again.';
        }
        const ok = p.prep + (S.stats.L - 50) / 25 + (pr.guard || 0) >= 5 || chance(0.1);
        pr.plot = null;
        if (ok) {
          fx({ pub: 3, pol: 5, app: 3 });
          return 'The plot fails. Your preparation paid off.';
        }
        if (coup) {
          if (p.prep >= 3) {
            const was = S.loc;
            endTerm('Overthrown in a coup. You escaped into exile.');
            S.job = 'Exile';
            S.cash = Math.round(S.cash * 0.3);
            S.loc = pick(WORLD.filter(c => c.gov === 'R' && c.n !== was)).n;
            fx({ hap: -20, pub: -15 });
            return 'The army takes the palace. You escape with a fraction of your fortune.';
          }
          S.pres = null;
          die('Overthrown', 'The coup succeeded. Warning signs you saw: ' + (S.flags.warn || []).join(', ') + '.');
          return '';
        }
        die('Assassinated', 'Your preparation was not enough: ' + p.prep + ' of 5 needed.');
        return '';
      },
    })),
  };
};
/* ---- elections & leaving office ---- */
function presElection() {
  const pr = S.pres,
    c = C(S.loc);
  S.flags.elecPending = 0;
  if (['O', 'J', 'T'].includes(c.gov) || S.flags.emperor) {
    pr.mo = 0;
    pr.term++;
    logAdd('Sham election: you won 94%.', 'w');
    return;
  }
  if (pr.lim && pr.term >= pr.lim && !S.flags.noLimit) {
    queueScene(
      {
        icon: '🏛️',
        title: 'Your term limit is up',
        body: '<p>You cannot run again.</p>',
        choices: [
          {
            t: 'Leave office',
            big: 1,
            do: () => {
              endTerm('You served ' + pr.term + ' term(s) and left office.');
              return 'You hand over power peacefully.';
            },
          },
        ],
      },
      { k: 'elec' },
    );
    return;
  }
  const opp = mkNpc({ cn: S.loc, role: 'Opposition leader', cat: 'rival', age: between(42, 66), bond: -30 });
  queueScene(
    {
      icon: '🗳️',
      title: 'Election year',
      body: `<p>Approval: ${Math.round(pr.app)}%. Your opponent is ${esc(opp.name)}.</p>`,
      choices: [
        { t: 'Honest campaign', sub: money(8000), off: S.cash < 8000, big: 1, do: () => elec(opp, 8000, 0) },
        { t: 'Big spending, heavy ads', sub: money(40000), off: S.cash < 40000, big: 1, do: () => elec(opp, 40000, 0) },
        { t: 'Rig it', sub: 'illegal · risky', big: 1, do: () => elec(opp, 5000, 1) },
      ],
    },
    { k: 'elec' },
  );
}
function elec(opp, cost, rig) {
  const pr = S.pres;
  S.cash -= cost;
  let sup = pr.app + cost / 4000 + (S.stats.C - 50) / 10 + R(14) - 7,
    op = 45 + R(14);
  if (rig) {
    if (chance(0.5)) {
      sup += 20;
      fx({ m: -10 });
      S.flags.rigged = 1;
      later('rigExposed', between(6, 30), {}, 0.5);
    } else {
      sup -= 10;
      fx({ m: -10, pub: -10 });
      warn('rigging exposed');
    }
  }
  if (sup > op) {
    pr.mo = 0;
    pr.term++;
    fx({ pol: 5, hap: 8 });
    logAdd('Re-elected.', 'g');
    return `You win, ${Math.round(sup)} to ${Math.round(op)}.`;
  }
  endTerm(`You lost the election, ${Math.round(sup)} to ${Math.round(op)}.`);
  return `You lose, ${Math.round(sup)} to ${Math.round(op)}. You are no longer president.`;
}
CQ.rigExposed = it => ({
  icon: '⚖️',
  title: 'Election fraud exposed',
  body: '<p>An investigation proves the last vote was manipulated.</p>',
  choices: [
    {
      t: 'Resign',
      do: () => {
        if (S.pres) endTerm('Resigned over election fraud.');
        return 'You are out.';
      },
    },
    {
      t: 'Fight',
      do: () => {
        fx({ app: -10, pub: -12 });
        return 'A constitutional crisis begins.';
      },
    },
  ],
});
function endTerm(msg) {
  logAdd(msg, 'w');
  S.pres = null;
  S.job = 'Former President';
  S.flags.formerPres = 1;
  S.rank = 3;
  S.ap = 3;
}

PA(
  'guards',
  'Hire bodyguards',
  'power',
  { P: 0.5, L: 0.5 },
  1,
  30000,
  { guard: 1, pol: 1 },
  { app: -1 },
  ['A loyal detail surrounds you.', 'Vetting takes months.', 'The detail leaks to the press.'],
  { cool: 12 },
);
PA(
  'emperor',
  'Proclaim yourself Emperor',
  'power',
  { P: 0.8, I: 0.2 },
  3,
  0,
  { emperor: 1, pol: 4, m: -12 },
  { app: -20, 'c.unrest': 20 },
  ['The crown is yours. No more elections.', 'The army wavers.', 'Riots in the capital.'],
  { cool: 60 },
);
ACTIONS.termlimit.when = () => !!S.pres && !S.flags.noLimit;
ACTIONS.emperor.when = () => !!S.pres && !!S.flags.noLimit && !S.flags.emperor;
YEAR_HOOKS.push(() => {
  const pr = S.pres;
  if (pr && pr.guard && chance(0.04 + (pr.app < 25 ? 0.06 : 0))) {
    pr.guard = 0;
    S.news.unshift({ t: S.t, h: 'A presidential bodyguard betrays ' + S.name, k: 'bad' });
    logAdd('Your bodyguard was bought. The detail is dissolved.', 'b');
    fx({ m: 0, app: -3 });
  }
});

function streetsScene() {
  const pr = S.pres;
  queueScene(
    {
      icon: '🔥',
      title: 'The streets decide',
      body: '<p>Mass protests surround the palace. Even your guards are wavering.</p>',
      choices: [
        {
          t: 'Resign',
          big: 1,
          do: () => {
            endTerm('You resigned to avoid bloodshed.');
            return 'You leave office, alive.';
          },
        },
        {
          t: 'Crack down',
          big: 1,
          do: () => {
            fx({ m: -15, pub: -15, und: 4 });
            pr.c.rights = clamp(pr.c.rights - 20);
            pr.c.unrest = clamp(pr.c.unrest - 30);
            return 'Order returns. The country does not forget.';
          },
        },
      ],
    },
    { k: 'streets' },
  );
}
REDO.streets = streetsScene;
