/* ===== justice: npcs commit crimes, the case runs arrest -> trial -> verdict -> sentence ===== */
const CRIMES = [
  ['pickpocketing', 1],
  ['fraud', 3],
  ['assault', 3],
  ['embezzlement', 4],
  ['bribery', 3],
  ['arson', 5],
  ['drug dealing', 4],
  ['smuggling', 4],
];
/* one open case per person, and five quiet years after it */
const crimeBusy = id => Object.values(S.court || {}).some(c => c.who === id && (c.st < 3 || S.t - c.t < 60));
function npcCrimes() {
  /* what nobody uncovers within two years goes cold */
  for (const c of Object.values(S.court || {})) if (c.st === 0 && S.t - c.t > 24) c.st = 3;
  if (!chance(0.07)) return;
  const pool = Object.values(S.ppl).filter(
    n =>
      n.alive &&
      !n.jail &&
      n.age >= 16 &&
      n.cat !== 'memorial' &&
      n.cat !== 'parent' &&
      !crimeBusy(n.id) &&
      ['cruel', 'greedy', 'ambitious', 'lazy'].includes(n.trait),
  );
  if (!pool.length) return;
  const n = pick(pool),
    cr = pick(CRIMES),
    id = S.uid++;
  (S.court = S.court || {})[id] = { id, who: n.id, crime: cr[0], sev: cr[1], ev: between(20, 70), st: 0, t: S.t };
  /* no pop-up: you find out by spying. The police sometimes get there first */
  if (chance(0.25)) later('arrest', between(6, 20), { cid: id });
}
CQ.crimeSeen = () => null;
/* ---- watching people, and reporting what you catch ---- */
const reward = c => cost(2000 * c.sev);
const caseOf = id => Object.values(S.court || {}).find(c => c.who === id && c.st === 0 && !c.mine);
ACT.spyOn = id => {
  const n = S.ppl[id];
  if (!n || !n.alive || n.jail || inside() || age() < 10) return;
  if (n.spied !== S.t) {
    if (S.ap < 1) return toast('No AP left this year');
    S.ap--;
    n.spied = S.t;
    save();
    render();
  }
  const c = caseOf(n.id);
  sheet(
    c
      ? `<h2>🔭 Caught in the act</h2><p>You follow ${esc(n.first)} and see it: <b>${esc(c.crime)}</b>.</p>${btn('spyReport', c.id + '', age() < 18 ? 'Tell a grown-up' : 'File a police report', 'reward ' + money(reward(c)) + ' if convicted', 'pri')}${age() >= 18 ? btn('spyBlack', c.id + '', 'Blackmail them', 'risky') : ''}${btn('closeSheet', '', 'Keep quiet')}`
      : `<h2>🔭 Nothing suspicious</h2><p>You watch ${esc(n.first)} for a while. Shopping, work, a long phone call. Try again another year.</p>${btn('closeSheet', '', 'Go home')}`,
  );
};
ACT.spyReport = cid => {
  const c = (S.court || {})[cid],
    n = c && S.ppl[c.who];
  if (!n || c.mine || c.st !== 0) return;
  c.mine = 1;
  c.ev = Math.min(90, c.ev + 20);
  n.bond -= 25;
  remember(n, 'reported you', -25);
  fx({ pub: 2 });
  later('arrest', between(1, 3), { cid: c.id });
  logAdd(`You reported ${n.name} for ${c.crime}.`, 'n');
  save();
  closeSheet();
  toast('Report filed. The police open a file.');
};
ACT.spyBlack = cid => {
  const c = (S.court || {})[cid],
    n = c && S.ppl[c.who];
  if (!n || age() < 18 || c.mine || c.st !== 0) return;
  c.st = 3;
  if (chance(0.6)) {
    const g = between(2000, 9000);
    S.cash += g;
    fx({ m: -8, und: 4 });
    n.bond -= 30;
    remember(n, 'blackmailed you', -30);
    logAdd(`${n.name} paid you ${money(g)} to stay quiet.`, 'n');
  } else {
    fx({ m: -6, pub: -3 });
    n.bond -= 40;
    later('reported', 2, { who: n.id }, 0.8);
    logAdd(`${n.name} refused to pay and threatened to report you.`, 'b');
  }
  save();
  render();
  closeSheet();
};
const spyChatSheet = chatSheet;
chatSheet = function (n, lines, res) {
  spyChatSheet(n, lines, res);
  if (age() >= 10 && n.age >= 10 && n.alive && !n.jail && !inside())
    $('#sheetRoot .grid')?.insertAdjacentHTML(
      'beforebegin',
      btn('spyOn', n.id, '🔭 Spy on them', n.spied === S.t ? 'already watched' : '1 AP'),
    );
};
CQ.complicit = it => {
  const c = (S.court || {})[it.pl.cid];
  if (!c) return;
  return {
    icon: '⚖️',
    title: 'Questions about what you knew',
    body: `<p>Investigators ask why you never came forward about the ${esc(c.crime)}.</p>`,
    choices: [
      {
        t: 'Sit for a full interview',
        sub: 'three questions',
        do: () => ({ text: 'They start the recorder.', next: sceneAt('grill', 0, { s: 0 }) }),
      },
      {
        t: 'Admit it and cooperate',
        do: () => {
          fx({ pub: -3, m: 3 });
          bump('fined');
          return 'A reprimand and a warning.';
        },
      },
      {
        t: 'Lie',
        big: 1,
        do: () => {
          if (chance(0.5)) {
            return 'They buy it.';
          }
          fx({ pub: -9, pol: -6, m: -3 });
          return 'The lie unravels in public.';
        },
      },
    ],
  };
};
CQ.arrest = it => {
  const c = (S.court || {})[it.pl.cid],
    n = c && S.ppl[c.who];
  if (!c || !n) return;
  c.st = 1;
  S.news.unshift({ t: S.t, h: n.name + ' arrested over ' + c.crime, k: 'bad' });
  logAdd(n.name + ' was arrested for ' + c.crime + '.', 'b');
  later('trial', between(2, 6), { cid: c.id });
  return null;
};
CQ.trial = it => {
  const c = (S.court || {})[it.pl.cid],
    n = c && S.ppl[c.who];
  if (!c || !n) return;
  /* older saves queued several cases for one person: only the first one stands */
  if (Object.values(S.court).some(o => o !== c && o.who === c.who && o.id < c.id && (o.st < 3 || Math.abs(c.t - o.t) < 60))) {
    delete S.court[c.id];
    return null;
  }
  c.st = 2;
  const lawyer = S.flags.barPassed && !S.pres;
  const verdict = def => {
    const corr = C(S.loc).corr / 100,
      pc = profile(S.loc).courts === 'independent' ? 1 : 0.5;
    let g = clamp(((c.ev + (def ? -S.stats.I / 3 : S.stats.I / 3)) / 100) * (0.6 + 0.4 * pc) + (1 - pc) * 0.2, 0.05, 0.95);
    const guilty = chance(g);
    if (def) {
      verdictOn(!guilty);
      if (!guilty) bump('defWins');
    }
    c.st = 3;
    if (guilty) {
      const mo = c.sev * 6 + R(6);
      n.jail = S.t + mo;
      if (c.mine) {
        S.cash += reward(c);
        logAdd(`The court paid you ${money(reward(c))} for reporting ${n.name}.`, 'g');
      }
      S.news.unshift({ t: S.t, h: n.name + ' sentenced to ' + mo + ' months for ' + c.crime, k: 'neutral' });
      logAdd(n.name + ' was convicted of ' + c.crime + '.', 'g');
      if (def) return `You lose. ${n.name} gets ${mo} months.`;
      return `Guilty. ${n.name} gets ${mo} months.`;
    }
    S.news.unshift({ t: S.t, h: n.name + ' cleared of ' + c.crime, k: 'neutral' });
    if (def) {
      n.bond += 25;
      fx({ pub: 3, cash: 3000 });
      return 'Not guilty. They are very grateful.';
    }
    fx({ pub: -2 });
    return 'Not guilty. The case collapses.';
  };
  /* other people's trials are news, not your problem */
  if (age() < 10 || (!c.mine && !['family', 'parent'].includes(n.cat) && S.spouse !== n.id)) {
    verdict(false);
    return null;
  }
  if (!lawyer)
    return {
      icon: '🏛️',
      title: 'Trial: ' + n.name,
      body: `<p>${esc(n.name)} stands trial for ${esc(c.crime)}.</p>`,
      choices: [{ t: 'Watch the verdict', do: () => verdict(false) }],
    };
  return {
    icon: '🏛️',
    title: 'Trial: ' + n.name,
    body: `<p>${esc(n.name)} faces ${esc(c.crime)} charges. You are a lawyer. Will you get involved?</p>`,
    choices: [
      {
        t: 'Defend them',
        sub: 'Fee ' + money(4000),
        do: () => {
          S.cash += 4000;
          return verdict(true);
        },
      },
      {
        t: 'Join the prosecution',
        do: () => {
          fx({ pub: 2 });
          const r = verdict(false);
          verdictOn(n.jail > S.t);
          if (n.jail > S.t && c.sev >= 4) bump('bosses');
          return r;
        },
      },
      { t: 'Stay out of it', do: () => verdict(false) },
    ],
  };
};
/* the president can also reach into the courts */
ACT.pardon = id => {
  const n = S.ppl[id];
  if (!n || !n.jail) return;
  n.jail = 0;
  n.bond += 30;
  bump('pardons');
  fx({ m: -3, pub: -4 });
  toast('Pardoned');
  save();
  ACT.chat(id);
};
