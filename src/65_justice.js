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
function npcCrimes() {
  if (!chance(0.07)) return;
  const pool = Object.values(S.ppl).filter(
    n =>
      n.alive &&
      !n.jail &&
      n.age >= 16 &&
      n.cat !== 'memorial' &&
      n.cat !== 'parent' &&
      ['cruel', 'greedy', 'ambitious', 'lazy'].includes(n.trait),
  );
  if (!pool.length) return;
  const n = pick(pool),
    cr = pick(CRIMES);
  const id = S.uid++;
  (S.court = S.court || {})[id] = { id, who: n.id, crime: cr[0], sev: cr[1], ev: between(20, 70), st: 0, t: S.t };
  later('crimeSeen', between(0, 2), { cid: id }, 1);
}
CQ.crimeSeen = it => {
  const c = S.court && S.court[it.pl.cid],
    n = c && S.ppl[c.who];
  if (!c || !n || !n.alive || age() < 10) return;
  const close = n.cat === 'friend' || n.cat === 'family' || n.cat === 'work';
  return {
    icon: '👀',
    title: 'You learn something',
    body: `<p>${esc(n.name)} (${esc(n.role)}) has committed <b>${esc(c.crime)}</b>. You are one of the few who know.</p>${close ? '<p class="mut sm">They are someone you know.</p>' : ''}`,
    choices: [
      {
        t: age() < 18 ? 'Tell a grown-up' : 'Report to the police',
        do: () => {
          n.bond -= 25;
          remember(n, 'reported you', -25);
          fx({ m: 4, pub: 2 });
          later('arrest', between(1, 3), { cid: c.id });
          return age() < 18 ? 'They take it to the police.' : 'The police open a file.';
        },
      },
      {
        t: 'Stay silent',
        do: () => {
          fx({ m: -2 });
          if (chance(0.3)) later('complicit', between(4, 18), { cid: c.id });
          return 'You say nothing. It may not stay quiet.';
        },
      },
      {
        t: 'Help cover it up',
        sub: money(2000),
        off: S.cash < 2000,
        big: 1,
        do: () => {
          S.cash -= 2000;
          c.ev = Math.max(0, c.ev - 30);
          n.bond += 18;
          n.fear -= 5;
          remember(n, 'covered for you', 20);
          fx({ m: -6, und: 3 });
          later('complicit', between(3, 14), { cid: c.id }, 0.5);
          return 'The evidence goes missing.';
        },
      },
      {
        t: 'Blackmail them',
        big: 1,
        do: () => {
          if (chance(0.6)) {
            const g = between(2000, 9000);
            S.cash += g;
            fx({ m: -8, und: 4 });
            n.bond -= 30;
            n.fear += 25;
            remember(n, 'blackmailed you', -30);
            return 'They pay ' + money(g) + '. They will remember it.';
          }
          fx({ m: -6, pub: -3 });
          n.bond -= 40;
          later('reported', 2, { who: n.id }, 0.8);
          return 'They refuse, and threaten to report you.';
        },
      },
    ].filter((c, i) => age() >= 18 || i < 2),
  };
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
  if (age() < 10) {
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
