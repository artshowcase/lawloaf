/* ===== investigators, the handler, a plotter who wants you gone, and the people you owe back ===== */
const bub = (t, me) => bubbleHTML({ t, en: t, lang: 'en' }, me);
const grown = () => age() >= 18;
const probe = () => (X().probe = X().probe || { heat: 0, seen: 0, hand: 0 });
function caseNames() {
  const p = probe();
  if (!p.det) {
    const nm = C(S.loc).nm;
    p.det = makeName(nm, 'm').full;
    p.pro = makeName(nm, 'f').full;
  }
  return p;
}
function addHeat(n) {
  const p = probe();
  p.heat = clamp(p.heat + n);
}
function dirtySigns() {
  const x = X(),
    p = probe(),
    crimes = (x.c || {}).crimes || 0;
  let h = (crimes - (p.crimes || 0)) * 12;
  p.crimes = crimes;
  if ((S.dirty || 0) > 0) h += 8;
  if (S.rep.und >= 30) h += 6;
  if (x.tax === 'evade') h += 12;
  if (x.tax === 'offshore') h += 3;
  /* a shady name alone does not open a file */
  return h <= (S.rep.und >= 30 ? 6 : 0) ? 0 : h;
}
YEAR_HOOKS.push(a => {
  if (a < 18) return void (probe().crimes = (X().c || {}).crimes || 0);
  if (inside()) return;
  const p = probe(),
    h = dirtySigns();
  /* investigators only follow a corrupt president */
  if (!S.pres) return void (p.heat = p.seen = p.hand = 0);
  addHeat(h > 0 ? h : -6);
  if (p.heat < p.seen) p.seen = p.heat;
  if (p.heat >= 100) later('indict', 1, {});
  else if (p.heat >= 30 && p.heat > p.seen) later('probeBeat', between(1, 10), {});
});
/* the next unheard popout at or below the current heat */
/* the handler calls as the heat passes each of these */
const HAND_AT = [25, 35, 45, 55, 65, 72, 80, 88, 94].map(n => [n]);
const nextAt = (list, from, to) => {
  const c = list.filter(l => l[0] > from && l[0] <= to);
  return c.length ? c[c.length - 1] : null;
};
CQ.probeBeat = () => {
  const p = caseNames();
  if (!S.pres || inside() || p.heat < 10) return;
  const th = say(null, 'X_WATCH'),
    hd = nextAt(HAND_AT, p.hand, p.heat),
    det = chance(0.5),
    bark = say(null, det ? 'X_DET' : 'X_PRO'),
    comeback = say(null, 'X_BACK');
  p.seen = p.heat;
  const face = `<p class="mut sm">Heat ${Math.round(p.heat)}%</p><div class="meter bad"><i style="width:${p.heat}%"></i></div><p><i>(${esc(th)})</i></p><div class="sm mut">${det ? 'Detective ' + esc(p.det) : 'Prosecutor ' + esc(p.pro)} · ${esc(bark[0])}</div>${bub(bark)}`;
  if (hd) {
    p.hand = hd[0];
    const msg = say(null, 'X_HAND'),
      order = say(null, 'X_ORDER');
    return {
      icon: '📟',
      title: 'Burner phone',
      body: `<div class="sm mut">HANDLER</div>${bub(msg)}`,
      choices: [
        {
          t: 'Reply',
          sub: order,
          do: () => {
            addHeat(-between(4, 9));
            S.dirty = Math.round((S.dirty || 0) * 0.9);
            return bub(order, 1) + '<p class="mut">The trail cools a little. It costs you some of the dirty money.</p>';
          },
        },
        { t: 'Ignore the message', do: () => (addHeat(5), 'You put the phone face down. They keep digging.') },
      ],
    };
  }
  return {
    icon: '🕵️',
    title: 'They are looking at you',
    body: face,
    choices: [
      { t: 'Answer back', sub: comeback, do: () => (addHeat(3), fx({ fame: 1 }), bub(comeback, 1)) },
      {
        t: 'Lie low this year',
        sub: money(3000),
        off: S.cash < 3000,
        do: () => ((S.cash -= 3000), addHeat(-12), 'Quiet suits, quiet phone, quiet bank. It works.'),
      },
      { t: 'Say nothing', do: () => 'Silence is also an answer. They write it down.' },
    ],
  };
};
CQ.indict = () => {
  const p = caseNames();
  if (!S.pres || inside() || p.heat < 100) return;
  const pro = say(null, 'X_PRO'),
    court = say(null, 'X_COURT');
  const finish = defence => {
    const win = chance(clamp(defence + S.stats.I / 400, 0.05, 0.8));
    p.heat = win ? 35 : 0;
    p.seen = p.hand = 0;
    if (win) {
      fx({ fame: 6, pub: -4 });
      publish(S.name + ' walks free after sensational trial', 'home', 'neutral');
      return bub(say(null, 'X_BACK'), 1) + '<p class="good">Not guilty. This time.</p>';
    }
    const mo = between(24, 96);
    addFoe(p.pro, 'put you in prison');
    addFoe(p.det, 'built the case against you');
    publish(S.name + ' convicted and led away', 'home', 'bad');
    if (S.pres) endTerm('A court removed you from office for corruption.');
    return (
      `<p><i>(${esc(say(null, 'X_COURT'))})</i></p>` +
      bub(say(null, 'X_PRO')) +
      jail(mo) +
      `<p><i>(${esc(say(null, 'X_COURT'))})</i></p>`
    );
  };
  return {
    icon: '⚖️',
    title: 'Indictment',
    body: `<p><i>(${esc(court)})</i></p><div class="sm mut">Prosecutor ${esc(p.pro)}</div>${bub(pro)}`,
    choices: [
      {
        t: 'Best defence money buys',
        sub: money(100000),
        off: S.cash < 100000,
        big: 1,
        do: () => ((S.cash -= 100000), finish(0.6)),
      },
      { t: 'Defend yourself', sub: 'your Intellect decides', big: 1, do: () => finish(0.2) },
    ],
  };
};

/* ---- the plotter ---- */
const villain = () => say(null, 'X_HIM');
function plotter() {
  return X().plot;
}
YEAR_HOOKS.push(a => {
  const x = X();
  if (a < 20 || x.plot || inside() || !(S.pres || S.fame >= 20 || tl() > 0) || !chance(0.3)) return;
  x.plot = { name: makeName(C(S.loc).nm, 'm').full, power: between(20, 45), known: 0, lk: lookRandom('m') };
});
YEAR_HOOKS.push(() => {
  const p = plotter();
  if (!p) return;
  p.power += between(8, 20);
  if (p.power < 100) return later('omen', between(1, 8), {});
  const loss = Math.round(Math.max(0, S.cash) * 0.4);
  S.cash -= loss;
  fx({ pub: -18, pol: -12, hap: -10 });
  publish(p.name + ' brings down ' + S.name + ' in a public scandal', 'home', 'bad');
  logAdd(p.name + ' struck. You lost ' + money(loss) + ' and much of your name.', 'b');
  addFoe(p.name, 'ruined your name');
  delete X().plot;
});
CQ.omen = () => {
  const p = plotter();
  /* one warning every few years; the plot itself goes on */
  if (!p || inside() || S.t - (X().omenAt ?? -99) < 48) return;
  X().omenAt = S.t;
  p.known = 1;
  const face = avatarHTML({ look: p.lk, age: 44, g: 'm' }, 80);
  return {
    icon: '👁️',
    title: 'You sense someone moving against you',
    body: `<div class="c">${face}</div><p>${esc(p.name)} has been asking about your money, your friends and your sleep.</p><p class="mut sm">Their plot: ${Math.min(99, p.power)}% ready.</p>`,
    choices: [
      {
        t: 'Look down on him',
        big: 1,
        do: () => {
          p.power = Math.max(5, p.power - between(15, 35));
          fx({ P: 2, fame: 1 });
          return bub(say(null, 'X_DOWN'), 1) + bub(villain());
        },
      },
      {
        t: 'Crush him with money',
        sub: money(50000),
        off: S.cash < 50000,
        big: 1,
        do: () => {
          S.cash -= 50000;
          delete X().plot;
          fx({ und: 4, pol: 2 });
          return bub(villain()) + '<p class="good">His backers vanish. He is finished.</p>';
        },
      },
      { t: 'Watch and wait', do: () => 'You let him think you have not noticed.' },
    ],
  };
};

/* ---- grudges: track down whoever did you dirty ---- */
const foes = () => (X().foes = X().foes || []);
function addFoe(name, why) {
  if (!foes().some(f => f.name === name)) foes().push({ id: S.uid++, name, why, found: 0, done: '' });
}
const PAYBACK = [
  ['shout', 'Tell them exactly what you think', 0],
  ['expose', 'Leak their secrets to the press', 2000],
  ['drain', 'Ruin them financially', 10000],
  ['frame', 'Frame them', 20000],
  ['beat', 'Send people to rough them up', 8000],
  ['vanish', 'Make them disappear', 75000],
];
function grudgeSheet(note) {
  const l = foes();
  sheet(
    `<h2>🗡️ Grudges</h2>${note || ''}${
      l
        .map(
          f =>
            `<div class="card"><b>${esc(f.name)}</b><div class="sm mut">${esc(f.why)}</div>${f.done ? `<div class="sm good">${esc(f.done)}</div>` : !f.found ? btn('hunt', f.id, 'Track them down', money(2000) + ' · 1 AP') : PAYBACK.map(p => btn('payback', f.id + '|' + p[0], p[1], p[2] ? money(p[2]) : '', p[0] === 'vanish' ? 'warn' : '')).join('')}</div>`,
        )
        .join('') || '<p class="mut">Nobody has crossed you. Yet.</p>'
    }${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.grudges = () => grudgeSheet();
ACT.hunt = id => {
  const f = foes().find(f => f.id === +id);
  if (!f || f.found || !grown() || inside()) return;
  if (S.ap < 1) return toast('No AP left this year');
  if (!pay(2000)) return;
  S.ap--;
  f.found = chance(clamp(0.45 + S.rep.und / 200 + S.stats.L / 500, 0.3, 0.9)) ? 1 : 0;
  save();
  grudgeSheet(f.found ? `<p class="good">Found ${esc(f.name)}.</p>` : '<p class="bad">The trail goes cold. Try again.</p>');
};
ACT.payback = v => {
  const [id, k] = v.split('|'),
    f = foes().find(f => f.id === +id),
    p = PAYBACK.find(p => p[0] === k);
  if (!f || !f.found || f.done || !p || !grown() || inside() || (p[2] && !pay(p[2]))) return;
  let m;
  if (k === 'shout') {
    m = bub('You did me dirty. I want you to remember my face.', 1) + bub(villain());
    fx({ hap: 3 });
  } else if (k === 'expose') {
    publish(f.name + ' exposed: secrets all over the front page', 'home', 'neutral');
    fx({ pub: 2, hap: 6 });
    m = '<p>By morning everyone knows. They move towns.</p>';
  } else if (k === 'drain') {
    fx({ und: 4, m: -6, hap: 6 });
    m = '<p>Accounts frozen, loans called in, car gone.</p>';
  } else if (k === 'frame') {
    fx({ und: 8, m: -14, hap: 4 });
    addHeat(18);
    m = '<p>The police find exactly what you left for them.</p>';
  } else if (k === 'beat') {
    fx({ und: 8, m: -12 });
    addHeat(14);
    m = bub('Please! Tell your boss I get the message!') + '<p>It is done. You do not feel as good as you expected.</p>';
  } else {
    fx({ und: 16, m: -35, hap: -6 });
    addHeat(35);
    S.flags.kills = (S.flags.kills || 0) + 1;
    m = '<p>Nobody ever finds them. Somebody will ask, though.</p>';
  }
  f.done = p[1] + ': done.';
  logAdd('You settled a score with ' + f.name + '.', 'w');
  save();
  grudgeSheet(m);
};
