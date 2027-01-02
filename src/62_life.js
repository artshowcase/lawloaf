/* ===== life loop: age up, school, bar exam, careers, elections ===== */
const JOBINC = { Child: 0, Student: 0, Hustler: 22000, Lawyer: 62000, Mayor: 95000, Senator: 174000, President: 400000 };
const LADDER = [
  ['Lawyer', 0, 0],
  ['Mayor', 25, 1],
  ['Senator', 30, 2],
  ['President', 35, 3],
];
const LIVING = 30000; // a year of living in a rich country; econ() scales it
function stageName(a) {
  return a < 5
    ? 'Early childhood'
    : a < 11
      ? 'Elementary school'
      : a < 14
        ? 'Middle school'
        : a < 18
          ? 'High school'
          : a < 22
            ? 'University'
            : a < 24
              ? 'Law school'
              : 'Career';
}
function seedFamily() {
  const c = S.country;
  const m = mkNpc({
      cn: c,
      g: 'f',
      age: between(24, 38),
      role: 'Mother',
      cat: 'parent',
      bond: 60,
      trait: pick(['kind', 'loyal', 'proud', 'paranoid']),
    }),
    f = mkNpc({
      cn: c,
      g: 'm',
      age: between(26, 42),
      role: 'Father',
      cat: 'parent',
      bond: 55,
      trait: pick(['loyal', 'ambitious', 'lazy', 'proud']),
    });
  f.name = f.first + ' ' + S.name.split(' ').slice(-1)[0];
  m.name = m.first + ' ' + S.name.split(' ').slice(-1)[0];
  S.fam = [m.id, f.id];
  if (chance(0.55)) {
    const s = mkNpc({ cn: c, age: between(0, 6), role: 'Sibling', cat: 'family', bond: 40 });
    s.name = s.first + ' ' + S.name.split(' ').slice(-1)[0];
  }
}
function milestone(a) {
  const ms = {
    5: [
      '🎒',
      'You start school',
      'Your first day. What kind of kid are you?',
      [
        ['Make friends', { C: 5 }],
        ['Impress the teacher', { I: 5 }],
        ['Stay out of the way', { S: 2, hap: 2 }],
      ],
      () => {
        mkNpc({ cn: S.country, age: 6, role: 'Classmate', cat: 'contact' });
        mkNpc({ cn: S.country, age: 35, role: 'Teacher', cat: 'contact', g: 'f' });
      },
    ],
    11: [
      '📘',
      'Middle school',
      'New building, new rules.',
      [
        ['Honor student', { I: 6 }],
        ['Class clown', { C: 6 }],
        ['Athlete', { S: 6, H: 3 }],
        ['Schemer', { m: -3, I: 3, und: 1 }],
      ],
    ],
    14: [
      '🏫',
      'High school',
      'The years that decide a lot.',
      [
        ['Debate team', { P: 6, I: 2 }],
        ['Student government', { C: 6, pol: 3 }],
        ['Honor roll', { I: 7 }],
        ['Troublemaker', { m: -4, P: 3, und: 2 }],
      ],
    ],
    18: [
      '🎓',
      'You finish school',
      'What now?',
      [
        ['Go to university', { I: 6 }, 'uni'],
        ['Skip college and hustle', { und: 3, m: -2 }, 'hustle'],
      ],
    ],
    22: [
      '🎓',
      'What next?',
      'Law is one road. There are others.',
      [
        ['Law school', { I: 6 }, 'law'],
        ['Another degree', { I: 4, C: 2 }, 'degree'],
        ['Start working', { C: 3, cash: 2000 }, 'work'],
      ],
    ],
    24: ['📜', 'Bar exam day', 'The exam decides whether you may practice.', [['Walk into the hall', { S: 1 }, 'bar']]],
  };
  /* a year off pushes the later steps back */
  if (a >= 22) a -= S.flags.gap || 0;
  const m = a >= 18 || !S.flags.gap ? ms[a] : null;
  if (!m || (S.flags.done || {})[a]) return false;
  if (a >= 22) (S.flags.done = S.flags.done || {})[a] = 1;
  if ((a === 22 || a === 24) && (S.job === 'Hustler' || (X().doc || {}).on)) return false;
  if (a === 24 && S.flags.barPassed) return false;
  /* no bar exam for someone who chose another road */
  if (a === 24 && S.flags.law === 0) {
    if (S.job === 'Student') S.job = 'Unemployed';
    return false;
  }
  if (a === 24) S.job = 'Law graduate';
  queueScene({
    icon: m[0],
    title: m[1],
    body: '<p>' + m[2] + '</p>',
    choices: m[3].map(ch => ({
      t: ch[0],
      big: 0,
      do: () => {
        fx(ch[1]);
        const x = ch[2];
        if (x === 'law') {
          S.flags.law = 1;
          S.job = 'Student';
        } else if (x === 'degree') {
          S.flags.law = 0;
          S.edu = 1;
          S.job = 'Student';
        } else if (x === 'work') {
          S.flags.law = 0;
          S.job = 'Unemployed';
        } else if (x === 'uni') {
          S.job = 'Student';
          S.edu = 1;
        } else if (x === 'hustle') {
          S.job = 'Hustler';
        } else if (x === 'bar') {
          startBar();
        }
        logAdd(m[1] + ': ' + ch[0] + '.');
        return '';
      },
    })),
  });
  if (m[4]) m[4]();
  return true;
}
/* ---- bar exam ---- */
let BARQ = null;
function startBar() {
  BARQ = { qs: shuffle(BAR).slice(0, 10), i: 0, ok: 0 };
  queueScene({
    icon: '📜',
    title: 'Bar exam',
    body: '<p>Ten questions. Six right to pass.</p>',
    choices: [
      {
        t: 'Take the exam honestly',
        do: () => {
          barQ();
          return '';
        },
      },
      {
        t: 'Bribe an examiner',
        sub: money(5000) + ' · illegal',
        off: S.cash < 5000,
        big: 1,
        do: () => {
          S.cash -= 5000;
          if (chance(0.35 + C(S.loc).corr / 200)) {
            fx({ m: -8, und: 3 });
            S.flags.cheated = 1;
            return passBar('A folded envelope and a nod. You pass without opening the book.');
          }
          fx({ m: -6, pub: -6 });
          S.flags.barBanTill = S.t + 24;
          logAdd('You were caught bribing a bar examiner.', 'b');
          return 'You are caught. You are banned for two years.';
        },
      },
    ],
  });
}
function barQ() {
  const q = BARQ.qs[BARQ.i],
    opts = shuffle(q[1].map((t, i) => ({ t, ok: i === q[2] })));
  queueScene({
    icon: '📝',
    title: `Question ${BARQ.i + 1} of 10`,
    body: `<p><b>${esc(q[0])}</b></p>`,
    choices: opts.map(o => ({
      t: o.t,
      do: () => {
        if (o.ok) BARQ.ok++;
        BARQ.i++;
        if (BARQ.i < 10) {
          barQ();
          return '';
        }
        return barDone();
      },
    })),
  });
}
function barDone() {
  const ok = BARQ.ok;
  if (ok >= 6) return passBar(`You scored ${ok}/10 and passed.`);
  S.flags.barBanTill = S.t + 12;
  bump('barFail');
  fx({ hap: -8 });
  logAdd(`Failed the bar (${ok}/10).`, 'b');
  return `You scored ${ok}/10. You can retake it in a year.`;
}
function passBar(t) {
  S.flags.barPassed = 1;
  S.job = 'Lawyer';
  S.rank = 0;
  fx({ hap: 10, pub: 3, pol: 3 });
  logAdd('You passed the bar and became a lawyer.', 'g');
  S.news.unshift({ t: S.t, h: S.name + ' admitted to the bar' });
  for (let i = 0; i < 3; i++) mkNpc({ cn: S.loc, role: pick(['Colleague', 'Paralegal', 'Partner']), cat: 'work' });
  return t;
}
ACT.retakeBar = () => {
  if (S.flags.barBanTill > S.t) {
    toast('Not yet: ' + Math.ceil((S.flags.barBanTill - S.t) / 12) + ' yr');
    return;
  }
  startBar();
};
/* ---- law cases ---- */
defAction({
  id: 'case',
  name: 'Take a court case',
  cat: 'work',
  when: () => S.job === 'Lawyer' || S.rank > 0,
  ap: 1,
  skill: { I: 0.5, P: 0.3, C: 0.2 },
  cool: 0,
  outcomes: [
    {
      k: 'great',
      w: 20,
      t: 'You win a headline case.',
      fx: { cash: 9000, pub: 5, pol: 2 },
      news: ['Rising lawyer wins big case', 'Courtroom upset: defense stuns prosecutors', '{S} dazzles jury'],
    },
    { k: 'good', w: 35, t: 'A solid win.', fx: { cash: 5000, pub: 2 } },
    { k: 'mixed', w: 25, t: 'A settlement, nobody happy.', fx: { cash: 2000 } },
    { k: 'bad', w: 15, t: 'You lose and the client is furious.', fx: { pub: -3, cash: 500, hap: -3 } },
    {
      k: 'disaster',
      w: 5,
      t: 'You miss a deadline. The firm is sued.',
      fx: { pub: -8, cash: -4000 },
      later: [['reported', 4, { who: null }, 0]],
    },
  ],
});
defAction({
  id: 'study',
  name: 'Study hard',
  cat: 'school',
  when: () => age() >= 5 && (S.job === 'Student' || age() < 18),
  ap: 1,
  skill: { I: 1 },
  outcomes: [
    { k: 'great', w: 20, t: 'Everything clicks.', fx: { I: 4, hap: 1 } },
    { k: 'good', w: 50, t: 'A productive session.', fx: { I: 3 } },
    { k: 'mixed', w: 25, t: 'You drift.', fx: { I: 1 } },
    { k: 'bad', w: 5, t: 'You burn out.', fx: { hap: -4, H: -1 } },
  ],
});
defAction({
  id: 'network',
  name: 'Network at an event',
  cat: 'work',
  when: () => age() >= 18,
  ap: 1,
  skill: { C: 0.7, P: 0.3 },
  outcomes: [
    {
      k: 'great',
      w: 15,
      t: 'You meet someone who matters.',
      fx: { pol: 4, biz: 3 },
      fn: () => mkNpc({ cn: S.loc, role: pick(['Judge', 'Donor', 'Editor', 'Councilor']), cat: 'contact', bond: 25 }),
    },
    {
      k: 'good',
      w: 40,
      t: 'Useful conversations.',
      fx: { pol: 2, biz: 1 },
      fn: () => mkNpc({ cn: S.loc, role: 'Contact', cat: 'contact' }),
    },
    { k: 'mixed', w: 35, t: 'Small talk and warm wine.', fx: { hap: 1 } },
    { k: 'bad', w: 10, t: 'You say something dumb.', fx: { pub: -2 } },
  ],
});
defAction({
  id: 'hustle',
  name: 'Run a hustle',
  cat: 'crime',
  when: () => age() >= 16,
  ap: 1,
  skill: { I: 0.4, P: 0.3, L: 0.3 },
  outcomes: [
    { k: 'great', w: 12, t: 'A clean score.', fx: { cash: 3000, dirty: 2500, und: 3, m: -3 } },
    { k: 'good', w: 35, t: 'Easy money.', fx: { cash: 1200, dirty: 1000, und: 2, m: -3 } },
    { k: 'mixed', w: 25, t: 'Barely worth it.', fx: { cash: 200, m: -1 } },
    { k: 'bad', w: 20, t: 'A rival crew shakes you down.', fx: { cash: -1000, und: -1, hap: -3 } },
    {
      k: 'disaster',
      w: 8,
      t: 'Police pick you up.',
      fx: { cash: -3000, pub: -6, m: -2 },
      later: [['reported', 2, { who: null }, 0.8]],
    },
  ],
});
defAction({
  id: 'exercise',
  name: 'Exercise and eat well',
  cat: 'good',
  when: () => age() >= 10,
  ap: 1,
  skill: { S: 0.6, I: 0.4 },
  outcomes: [
    { k: 'great', w: 20, t: 'You feel stronger every week.', fx: { H: 4, S: 2, hap: 2 } },
    { k: 'good', w: 55, t: 'A solid routine.', fx: { H: 2, S: 1 } },
    { k: 'mixed', w: 20, t: 'You skip half the sessions.', fx: { H: 1 } },
    { k: 'bad', w: 5, t: 'You strain a muscle.', fx: { H: -1, hap: -2 } },
  ],
});
defAction({
  id: 'checkup',
  name: 'Medical checkup',
  cat: 'good',
  when: () => age() >= 25,
  ap: 1,
  cash: 400,
  cool: 12,
  skill: { I: 0.5 },
  outcomes: [
    { k: 'good', w: 70, t: 'Your doctor gives you a clean bill and a few tips.', fx: { H: 3 } },
    { k: 'mixed', w: 25, t: 'Minor warnings. You adjust your habits.', fx: { H: 2, hap: -1 } },
    { k: 'great', w: 5, t: 'They catch something early.', fx: { H: 6 } },
  ],
});
defAction({
  id: 'charity',
  name: 'Volunteer for a cause',
  cat: 'good',
  when: () => age() >= 12,
  ap: 1,
  skill: { C: 0.5, P: 0.2, I: 0.3 },
  outcomes: [
    { k: 'great', w: 20, t: 'Your efforts inspire the neighbourhood.', fx: { m: 5, pub: 4, hap: 4 } },
    { k: 'good', w: 55, t: 'A good day.', fx: { m: 3, pub: 2, hap: 2 } },
    { k: 'mixed', w: 25, t: 'Tiring but fine.', fx: { m: 1 } },
  ],
});
CQ.reported0 = CQ.reported;
CQ.reported = it => {
  if (!it.pl.who) {
    return {
      icon: '🚔',
      title: 'Police interest',
      body: '<p>A detective wants a word.</p>',
      choices: [
        {
          t: 'Hire a lawyer',
          sub: money(2500),
          off: S.cash < 2500,
          big: 1,
          do: () => {
            S.cash -= 2500;
            fx({ pub: -2 });
            return 'Quietly resolved.';
          },
        },
        {
          t: 'Talk to them yourself',
          big: 1,
          do: () => {
            if (chance(0.5)) {
              return 'They leave unconvinced but empty-handed.';
            }
            fx({ pub: -8, cash: -3000 });
            return 'You are charged and fined.';
          },
        },
      ],
    };
  }
  return CQ.reported0(it);
};
/* ---- the yearly loop ---- */
const WK = ['A quiet year.', 'Rumours circle.', 'A busy season.', 'Work follows you home.'];
let RECAP = null;
const snap = () => ({ c: S.cash, h: S.hap, m: S.m, st: Object.assign({}, S.stats), t: S.t, rep: Object.assign({}, S.rep) });
function makeRecap(o, a) {
  const d = { cash: Math.round(S.cash - o.c), hap: S.hap - o.h, m: S.m - o.m };
  for (const k in o.st) d[k] = S.stats[k] - o.st[k];
  for (const k in o.rep) d[k] = S.rep[k] - o.rep[k];
  const bag = [];
  for (const k in d) {
    const v = Math.round(d[k]);
    if (v && (k === 'cash' ? Math.abs(v) >= 100 : Math.abs(v) >= 2)) bag.push({ k, v });
  }
  return { a, bag, lines: S.log.filter(x => x.t > o.t).slice(0, 5) };
}
ACT.ageUp = () => {
  if (S.ended || _sheetOpen) return;
  if (S.pres) {
    presMonth();
    return;
  }
  const a0 = age(),
    o = snap();
  S.ap = 3 + (S.stats.S > 70 ? 1 : 0);
  for (let i = 0; i < 12; i++) {
    S.t++;
    tickQ();
    npcCrimes();
  }
  const a = age();
  yearEnd(a);
  RECAP = makeRecap(o, a);
  save();
  yearFx(a0, a);
  if (!_sheetOpen) render();
};
function yearEnd(a) {
  const c = C(S.loc);
  S.cash += (JOBINC[S.job] || 0) * econ() * (1 + S.rep.biz / 300);
  if (a >= 18 && S.job !== 'Student') {
    const due = LIVING * econ() * (0.4 + 0.6 * (a > 22));
    if (S.cash < due) {
      S.hap = clamp(S.hap - 4);
      logAdd('Money was tight. You went without this year.', 'w');
    }
    S.cash -= Math.min(due, Math.max(0, S.cash));
  }
  if (S.job === 'Student' && a >= 18) queueScene(schoolBill((LIVING * 0.3 + 2000) * econ()));
  if (a > 40) fx({ H: -(a - 40) / 18 - R(2) });
  S.hap = clamp(S.hap + between(-4, 3));
  YEAR_HOOKS.forEach(h => h(a));
  npcYear();
  if (!milestone(a)) {
    const pool = EV.filter(e => a >= e[0] && a <= e[1] && (S.deeds['ev_' + e[2]] || -99) < a - 8);
    if (pool.length && chance(0.75)) eventScene(pick(pool), a);
  }
  if (a >= 25 && S.job === 'Lawyer' && S.rank === 0 && !S.flags.mayorHint) {
    S.flags.mayorHint = 1;
    S.thoughts.unshift('You could run for mayor now.');
  }
  healthTick(a);
  if (chance(0.5))
    S.news.unshift({
      t: S.t,
      h: pick([
        'Local courts clear backlog',
        'Markets wobble on rate talk',
        'New privacy rules debated',
        'Storm season hits the coast',
        'Cabinet shuffle rumoured',
        'Crime figures released',
      ]),
    });
  if (S.news.length > 40) S.news.length = 40;
}
function eventScene(e, a) {
  S.deeds['ev_' + e[2]] = a;
  const re = { k: 'ev', e: e[2], a };
  /* a classmate, rumour or spark is someone your own age, never your parent */
  const n = Object.values(S.ppl).filter(
    x =>
      x.alive &&
      !x.pr &&
      !['parent', 'family', 'staff', 'memorial'].includes(x.cat) &&
      S.spouse !== x.id &&
      Math.abs(x.age - a) <= Math.max(2, a / 4) &&
      (e[2] !== 'love' || x.age >= 18),
  );
  const nm = n.length ? pick(n).first : e[4].startsWith('{n}') ? 'Someone' : 'someone';
  queueScene(
    {
      icon: '📌',
      title: e[3],
      body: '<p>' + esc(e[4].replace('{n}', nm)) + '</p>',
      choices: e[5].map((c, i) => ({
        t: c[0],
        do: () => {
          const ef = fx(c[1]);
          logAdd(e[3] + ': ' + c[0] + '.');
          if (c[1].dirty) S.flags.dirtyYr = a;
          const k = SCENEMAP[e[2] + ':' + i],
            tx = c[2] + '<div class="mt">' + chips(ef) + '</div>';
          return k ? { text: tx, next: scnChain(k) } : tx;
        },
      })),
    },
    re,
  );
}
/* death is never a surprise: frailty and illness announce themselves a year or more ahead */
function healthTick(a) {
  const H = S.stats.H;
  if (S.flags.ill) {
    const st = S.flags.ill;
    if (st === 1 && S.t - S.flags.illT >= 10) {
      S.flags.ill = 2;
      warn('diagnosis');
      diagScene();
    } else if (st === 3 && S.t - S.flags.illT >= 22) {
      die('Illness', 'You were warned: ' + (S.flags.warn || []).join(', ') + '.');
    }
    return;
  }
  if (a >= 35 && H < 55 && chance((60 - H) / 160)) {
    S.flags.ill = 1;
    S.flags.illT = S.t;
    S.flags.cancer = 0; // until the diagnosis says otherwise
    warn('symptoms');
    sickScene();
  }
  if (a >= 88 && chance(((a - 85) / 30) * (H >= 90 ? 0.25 : 1))) {
    warn('frail');
    queueScene({
      icon: '🕰️',
      title: 'You feel very old',
      body: '<p>Each morning takes more out of you.</p>',
      choices: [
        {
          t: 'Put your affairs in order',
          do: () => {
            S.flags.frail = (S.flags.frail || 0) + 1;
            return 'You write letters and settle debts.';
          },
        },
      ],
    });
    if ((S.flags.frail || 0) >= 2 && chance(0.6)) die('Old age', 'You lived a long life.');
  }
}
/* ---- elections ---- */
const exPres = () => !!S.flags.formerPres && !S.pres;
function eligible() {
  const nx = LADDER[S.rank + 1];
  return nx && !shut() && !exPres() && age() >= nx[1] && S.job !== 'Student' && S.flags.barPassed ? nx : null;
}
ACT.runFor = () => {
  const nx = eligible();
  if (!nx) return;
  const rival = mkNpc({ cn: S.loc, role: 'Rival candidate', cat: 'rival', age: between(35, 65), bond: -30 });
  const dict = DICT(C(S.loc));
  const way = (t, price, style, note) => ({
    t,
    sub: money(cost(price)) + (note || ''),
    off: S.cash < cost(price),
    big: 1,
    do: () => election(nx, rival, cost(price), style),
  });
  queueScene({
    icon: '🗳️',
    title: (dict ? 'Rise to ' : 'Run for ') + jobTitle(nx[0]),
    body: dict
      ? `<p>Nobody votes on this in ${esc(S.loc)}. ${esc(rival.name)} wants the same chair. Who do you work on?</p>`
      : `<p>Your rival is ${esc(rival.name)}. How do you campaign?</p>`,
    choices: dict
      ? [
          way('Show total loyalty', 1500, 'ground'),
          way('Buy the right people', 10000, 'ads'),
          way('Frame your rival', 3000, 'smear', ' · risky'),
          { t: 'Not yet' },
        ]
      : [
          way('Grassroots tour', 1500, 'ground'),
          way('Big ad buy', 10000, 'ads'),
          way('Smear the rival', 3000, 'smear', ' · risky'),
          { t: 'Not yet' },
        ],
  });
};
function election(nx, rival, cost, style) {
  S.cash -= cost;
  S.ap = Math.max(0, S.ap - 1);
  let sup =
    40 +
    looksMod() * 4 +
    (S.stats.C + S.stats.P) / 6 +
    S.rep.pub / 5 +
    S.rep.pol / 6 +
    (S.m > 20 ? 4 : 0) +
    cost / econ() / 1500 +
    (style === 'ground' ? S.stats.C / 20 : style === 'ads' ? 4 : 3);
  let opp = 45 + rival.respect / 5 + R(14) + LADDER.indexOf(nx) * 2;
  if (style === 'smear') {
    if (chance(0.4)) {
      sup += 8;
      opp -= 9;
      fx({ m: -6, pub: -6 });
    } else {
      sup -= 6;
      fx({ m: -6, pub: -10 });
      warn('smear backfired');
    }
  }
  const win = sup + R(16) - 8 > opp;
  S.flags.lastElection = { sup: Math.round(sup), opp: Math.round(opp) };
  if (win) {
    S.rank = LADDER.indexOf(nx);
    S.job = nx[0];
    fx({ pub: 5, pol: 6, hap: 10 });
    logAdd('You are now ' + jobTitle(nx[0]) + '.', 'g');
    S.news.unshift({ t: S.t, h: S.name + (DICT(C(S.loc)) ? ' appointed ' : ' elected ') + jobTitle(nx[0]) });
    if (nx[0] === 'President') {
      startPres();
      return 'You are the ' + jobTitle('President') + '. The country is yours to run.';
    }
    return `You win with ${Math.round(sup)} to ${Math.round(opp)}. You are now ${jobTitle(nx[0])}.`;
  }
  fx({ pub: -3, hap: -8 });
  logAdd('You lost the race for ' + jobTitle(nx[0]) + '.', 'b');
  return `You lose, ${Math.round(sup)} to ${Math.round(opp)}. Rebuild and try again.`;
}

function diagScene() {
  const cancer = chance(0.3);
  S.flags.cancer = cancer ? 1 : 0;
  queueScene(
    {
      icon: '🩺',
      title: cancer ? 'It is cancer' : 'A serious diagnosis',
      body: cancer
        ? '<p>The doctors say it is cancer, and treatable if you act now. Chemotherapy will take your hair until you recover.</p>'
        : '<p>The doctors say your condition is serious but treatable if you act now.</p>',
      choices: [
        {
          t: 'Start full treatment',
          sub: money(cost(20000)),
          off: S.cash < cost(20000),
          big: 1,
          do: () => {
            S.cash -= cost(20000);
            S.flags.ill = 0;
            fx({ H: 10 });
            return 'Treatment works. You recover slowly.';
          },
        },
        {
          t: 'Cheaper treatment',
          sub: money(cost(6000)),
          off: S.cash < cost(6000),
          big: 1,
          do: () => {
            S.cash -= cost(6000);
            S.flags.ill = chance(0.6) ? 0 : 3;
            return S.flags.ill ? 'It helps, but not enough.' : 'You recover.';
          },
        },
        {
          t: 'Ignore it',
          big: 1,
          do: () => {
            S.flags.ill = 3;
            return 'You carry on, trying not to think about it.';
          },
        },
      ],
    },
    { k: 'diag' },
  );
}
REDO.diag = diagScene;

function sickScene() {
  queueScene(
    {
      icon: '🤒',
      title: 'You feel unwell',
      body: '<p>Tired, short of breath, losing weight. It might be nothing.</p>',
      choices: [
        {
          t: 'See a doctor now',
          sub: money(1500),
          big: 1,
          do: () => {
            S.cash -= 1500;
            S.flags.ill = 0;
            fx({ H: 4 });
            return 'They catch it early and give you a plan.';
          },
        },
        { t: 'Wait and see', do: () => 'You tell yourself it will pass.' },
      ],
    },
    { k: 'sick' },
  );
}
REDO.sick = sickScene;
