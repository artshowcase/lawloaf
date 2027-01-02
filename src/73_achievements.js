/* ===== achievements: 100 in five tiers plus one honour. Icons are atlas 'ach', in list order ===== */
/* counters: cnt() lasts one life, chain() follows the family and new bodies */
const cnt = () => (X().c = X().c || {});
const bump = (k, n = 1) => (cnt()[k] = (cnt()[k] || 0) + n);
const chain = () => (S.flags.chain = S.flags.chain || { gen: 1, trans: 0, art: [] });
const n0 = k => cnt()[k] || 0;
const owned = f => (X().inv || []).filter(f).length;
const inCat = (...c) => owned(e => e.k === 's' && c.includes(AL[e.i][0]));
const path = id => (X().path || {})[id] || { lv: -1, w: 0 };
const folk = f => Object.values(S.ppl).filter(f).length;
const nw = () => netWorth();
const president = () => !!S.pres;
/* [name, how to get it, test]. Position decides tier and icon, so keep the order */
const ACH = [
  ['First Day on the Job', 'Complete your first year of life.', () => age() >= 1],
  ['Law Student', 'Reach law school.', () => (age() >= 22 && S.job === 'Student') || S.flags.barPassed],
  ['Bar Exam Survivor', 'Pass the bar exam.', () => S.flags.barPassed],
  ['Junior Associate', 'Land your first legal job.', () => S.flags.barPassed && S.job !== 'Student'],
  ['First Paycheck', 'Have $1,000.', () => S.cash >= 1000],
  ['Objection!', 'Win a court case.', () => n0('wins') >= 1],
  ['Overruled', 'Lose a court case.', () => n0('losses') >= 1],
  ['Side Hustle', 'Work a shift before you are 24.', () => n0('shift') >= 1],
  ['Networking', 'Know 5 friends or work contacts.', () => folk(n => n.alive && (n.cat === 'friend' || n.cat === 'work')) >= 5],
  ['Rookie Mistake', 'Be fined or reprimanded.', () => n0('fined') >= 1],
  ['Starter Wheels', 'Buy a car.', () => inCat('Cars') >= 1],
  ['First Lease', 'Get an apartment.', () => inCat('Apartments') >= 1],
  ['Homeowner', 'Buy a house.', () => inCat('Houses') >= 1],
  ['Suit Up', 'Buy a luxury suit.', () => n0('suit') >= 1],
  ['Paper Pusher', 'Finish 10 cases or filings.', () => n0('filings') >= 10],
  ['Sweetheart', 'Start a romance.', () => S.spouse || folk(n => n.rel === 'dating') >= 1],
  ['Tied the Knot', 'Get married.', () => !!S.spouse],
  ['New Generation', 'Have a child.', () => folk(n => n.role === 'Child') >= 1],
  ['Gym Rat', 'Health above 80.', () => age() >= 10 && S.stats.H > 80],
  ['Bookworm', 'Intellect above 80.', () => S.stats.I > 80],
  ['Smooth Talker', 'Looks or Charm above 80.', () => S.looks > 80 || S.stats.C > 80],
  ['Happy Camper', 'Reach 100 Happiness.', () => S.hap >= 100],
  ['Dirty Money', 'Accept a bribe.', () => n0('took') >= 1],
  ['Clean Hands', 'Refuse a bribe.', () => n0('refused') >= 1],
  ['Five-Figure Club', 'Net worth $50,000.', () => nw() >= 5e4],
  ['Six-Figure Club', 'Net worth $100,000.', () => nw() >= 1e5],
  ['Public Defender', 'Take a pro bono case.', () => n0('probono') >= 1],
  ['Out of Pocket', 'Make someone swear or snap.', () => (cnt().swore || []).length >= 1],
  ['Fresh Start', 'Begin a second life.', () => achMeta().lives >= 2],
  ['Circle of Life', 'Die of old age.', () => S.dead && S.dead.cause === 'Old age' && age() >= 75],
  /* rare 31-55 */
  ['Ace the Bar', 'Pass first time with 95+ Intellect.', () => S.flags.barPassed && !n0('barFail') && S.stats.I >= 95],
  ['Senior Partner', 'Be made partner.', () => S.flags.partner],
  ['Solo Practice', 'Open your own law firm.', () => S.flags.ownFirm],
  ['Prosecutor', 'Join the prosecutor’s office.', () => S.flags.prosecutor],
  ['Your Honor', 'Become a district judge.', () => path('judge').lv >= 1],
  ['Winning Streak', 'Win 10 cases in a row.', () => n0('streak') >= 10],
  ['Millionaire', 'Net worth $1,000,000.', () => nw() >= 1e6],
  [
    'Track Day',
    'Win a street race or buy an exotic car.',
    () => owned(e => e.k === 'h') || path('race').w > 0 || path('race').lv > 0,
  ],
  ['Garage Collector', 'Own 5 vehicles at once.', () => owned(e => e.k === 'h') + inCat('Cars', 'Yachts', 'Jets') >= 5],
  ['Mansion Living', 'Buy a mansion.', () => inCat('Mansions') >= 1],
  ['Art Enthusiast', 'Own a piece of fine art.', () => owned(e => e.k === 'a') >= 1],
  ['Shady Dealer', 'Buy from the black market.', () => n0('black') > 0],
  ['Acquitted', 'Win a defence at trial.', () => n0('defWins') >= 1],
  ['Put Away', 'Convict a serious criminal as prosecutor.', () => n0('bosses') >= 1],
  ['Heartbreaker', 'Divorce 3 times.', () => n0('divorces') >= 3],
  ['Big Family', 'Have 5 children.', () => folk(n => n.role === 'Child') >= 5],
  ['Public Enemy', 'Public reputation or morality at rock bottom.', () => S.rep.pub <= 5 || S.m <= -95],
  ['Saint of the Court', 'Public reputation and morality at the top.', () => S.rep.pub >= 98 && S.m >= 95],
  ['Workaholic', 'Work overtime 10 years running.', () => n0('ot') >= 10],
  ['Behind Bars', 'Go to prison.', () => S.flags.served],
  ['Beat the Rap', 'Defend yourself and walk free.', () => n0('selfWin') >= 1],
  ['Media Darling', 'Reach 95 fame.', () => (S.fame || 0) >= 95],
  ['Mayor', 'Win the mayor’s race.', () => S.rank >= 1],
  ['Governor', 'Win the state race for Senator.', () => S.rank >= 2],
  ['Legacy Continues', 'Carry on as your child.', () => chain().gen >= 2],
  /* legendary 56-75 */
  ['Supreme Justice', 'Reach the Supreme Court.', () => path('judge').lv >= 3],
  ['Chief Justice', 'Become Chief Justice.', () => path('judge').lv >= 4],
  ['Mr./Madam President', 'Win the presidency.', president],
  ['Two-Term Leader', 'Win a second term.', () => S.pres && S.pres.term >= 2],
  ['Deca-Millionaire', 'Net worth $10,000,000.', () => nw() >= 1e7],
  ['Hecto-Millionaire', 'Net worth $100,000,000.', () => nw() >= 1e8],
  ['Hypercar Owner', 'Buy a hypercar.', () => owned(e => e.k === 'h') >= 1],
  ['Private Aviation', 'Buy a private jet.', () => inCat('Jets') >= 1],
  ['Superyacht', 'Buy a yacht.', () => inCat('Yachts') >= 1],
  ['Master Thief of Art', 'Get a Legendary black-market piece.', () => owned(e => e.k === 'a' && e.r >= 3) >= 1],
  ['Vault Keeper', 'Own 20 assets at once.', () => (X().inv || []).length >= 20],
  ['Undefeated', 'Win 50 cases without a loss.', () => n0('wins') >= 50 && !n0('losses')],
  ['Kingmaker', 'Be President with no morals left.', () => S.pres && S.m <= -90],
  ["The People's Champion", 'Be President with spotless morality.', () => S.pres && S.m >= 90],
  ['Centenarian', 'Reach 100.', () => age() >= 100],
  ["Isekai'd", 'Transmigrate after death.', () => chain().trans >= 1],
  ['Dynasty Builder', 'Three generations of one family.', () => chain().gen >= 3],
  ['Untouchable', '10 crimes, never convicted.', () => n0('crimes') >= 10 && !S.flags.served],
  ['Pardon Power', 'Pardon someone as President.', () => n0('pardons') >= 1],
  ['Courtroom Legend', 'Win 100 cases.', () => n0('wins') >= 100],
  /* mythic 76-90 */
  ['Billionaire', 'Net worth $1 billion.', () => nw() >= 1e9],
  [
    'Hypercar Fleet',
    'Own 5 different hypercars.',
    () => new Set((X().inv || []).filter(e => e.k === 'h').map(e => e.i)).size >= 5,
  ],
  ['Mythic Curator', 'Own 3 Mythic pieces.', () => owned(e => e.k === 'a' && e.r === 4) >= 3],
  ['Triple Crown', 'Supreme Court justice, then President.', () => S.pres && path('judge').lv >= 3],
  ['Prison to President', 'Serve time, then lead the country.', () => S.pres && S.flags.served],
  ['Generational Wealth', 'Leave your child $500 million.', () => chain().passed],
  ['Five-Star Dynasty', 'Five generations of one family.', () => chain().gen >= 5],
  ['Black Market Kingpin', 'Spend $100 million on the black market.', () => n0('black') >= 1e8],
  ['Teardown', 'Make 20 different people swear or snap.', () => (cnt().swore || []).length >= 20],
  ['Immortal Lawyer', 'Live to 115.', () => age() >= 115],
  [
    'Full Vault',
    'Own every art rarity and one other asset.',
    () => new Set((X().inv || []).filter(e => e.k === 'a').map(e => e.r)).size >= 5 && owned(e => e.k !== 'a') >= 1,
  ],
  ['Zero to Hero', 'Start with every talent under 60 and become President.', () => S.pres && S.flags.humble],
  ['Otherworldly Ruler', 'Be President again in a new body.', () => S.pres && chain().trans >= 1 && chain().wasPres],
  ['The Syndicate', 'Pay a judge, a prosecutor and a politician in one year.', () => (cnt().pay || { s: [] }).s.length >= 3],
  [
    'Flawless Career',
    'At 80: Health, Happiness, Intellect and morality 90+, Looks 80+.',
    () => age() >= 80 && S.stats.H >= 90 && S.hap >= 90 && S.stats.I >= 90 && S.m >= 90 && S.looks >= 80,
  ],
  /* impossible 91-100 */
  ['Trillionaire', 'Net worth $1 trillion.', () => nw() >= 1e12],
  [
    'The Best Save in History',
    'Win 200 cases, be Chief Justice and President, die a billionaire.',
    () => S.dead && n0('wins') >= 200 && path('judge').lv >= 4 && chain().wasPres && nw() >= 1e9,
  ],
  ['Ten-Generation Empire', 'Ten generations of one family.', () => chain().gen >= 10],
  ['Black Market Monopoly', 'Collect all 50 art pieces.', () => chain().art.length >= ART.length],
  ['True Immortal', 'Live to 125.', () => age() >= 125],
  ['Teflon Don', '50 crimes, 10 arrests, no prison.', () => n0('crimes') >= 50 && n0('arrests') >= 10 && !S.flags.served],
  ['Speedrun to the Top', 'President before 36.', () => S.pres && age() < 36],
  ['Rags to Trillions', '$100 billion without one dirty deal.', () => nw() >= 1e11 && !S.flags.dirtyEver && !n0('crimes')],
  ['Multiverse Traveler', 'Transmigrate 5 times.', () => chain().trans >= 5],
  ['Civilized God', 'Unlock the other 99.', () => ACH.slice(0, 99).every((_, i) => achStore()[i])],
  /* the honour, outside the hundred */
  ['Honorable: One in a Trillion', 'Be born with 100/100 Looks. The odds are 1 in 1,000,000,000,000.', () => S.looks === 100],
];
const TIERS = [
  ['Common', 0, 30],
  ['Rare', 30, 55],
  ['Legendary', 55, 75],
  ['Mythic', 75, 90],
  ['Impossible', 90, 100],
  ['Honorable', 100, 101],
];
const tierOf = i => TIERS.find(t => i >= t[1] && i < t[2])[0];

/* unlocked ones belong to the account, not to one life */
const achKey = () => 'civ_ach_' + slug(ACC);
function achMeta() {
  try {
    return Object.assign({ got: {}, lives: 0 }, JSON.parse(lsGet(achKey()) || '{}'));
  } catch (e) {
    return { got: {}, lives: 0 };
  }
}
const achSave = m => lsSet(achKey(), JSON.stringify(m));
const achStore = () => Object.assign({}, (S && S.ach) || {}, achMeta().got);
function achTick() {
  if (!S) return;
  if (S.pres) chain().wasPres = 1;
  const m = achMeta(),
    got = achStore(),
    fresh = [];
  ACH.forEach(([, , test], i) => {
    if (!(i in got) && test()) {
      got[i] = m.got[i] = age();
      fresh.push(i);
    }
  });
  for (const i in got) (S.ach = S.ach || {})[i] = m.got[i] = got[i];
  achSave(m);
  fresh.slice(0, 3).forEach((i, n) => setTimeout(() => achPop(i), n * 500));
  if (fresh.length) {
    logAdd('Achievement: ' + fresh.map(i => ACH[i][0]).join(', ') + '.', 'g');
    sfx('chime');
    if (TAB === 'me') render();
  }
}
function achPop(i) {
  const e = document.createElement('div');
  e.className = 'toast ach';
  e.innerHTML = `${spr('ach', i, 44)}<span><small>${tierOf(i)} achievement</small><b>${esc(ACH[i][0])}</b></span>`;
  $('#toastRoot').appendChild(e);
  setTimeout(() => e.remove(), 3200);
}
MONTH_HOOKS.push(() => {
  if (!S.ended) achTick();
});
document.addEventListener('click', () => {
  if (S && !S.ended) achTick();
});

/* ---- the list ---- */
function achHTML() {
  const g = achStore(),
    n = Object.keys(g).filter(i => +i < 100).length;
  return `<div class="card"><h3>Achievements ${n}/100${100 in g ? ' + the honour' : ''}</h3>${meter(n, 'Collected')}${btn('achOpen', 'Common', 'View achievements', '', 'pri')}</div>`;
}
ACT.achOpen = tier => {
  const g = achStore(),
    t = TIERS.find(x => x[0] === tier) || TIERS[0];
  sheet(`<h2>Achievements</h2><div class="pills achtabs">${TIERS.map(x => `<button class="${x === t ? 'on' : ''}" data-a="achOpen" data-p="${x[0]}">${x[0]}</button>`).join('')}</div>
  <div class="achgrid">${ACH.slice(t[1], t[2])
    .map((a, k) => {
      const i = t[1] + k;
      return `<button class="ach1 ${i in g ? '' : 'locked'}" data-a="achInfo" data-p="${i}" aria-label="${esc(a[0])}${i in g ? ', unlocked' : ', locked'}">${spr('ach', i, 72)}<small>${esc(a[0])}</small></button>`;
    })
    .join('')}</div>`);
};
ACT.achInfo = i => {
  i = +i;
  const g = achStore();
  sheet(
    `<div class="c">${spr('ach', i, 150, i in g ? '' : 'greyed')}<h2>${esc(ACH[i][0])}</h2><div class="sm mut">${tierOf(i)}${i < 100 ? ' · ' + (i + 1) + '/100' : ' · 1 in a trillion'}</div><p>${esc(ACH[i][1])}</p><p class="${i in g ? 'good' : 'mut'}">${i in g ? 'Unlocked at age ' + g[i] : 'Locked'}</p></div>${btn('achOpen', tierOf(i), '← Back')}`,
  );
};

/* ---- the things some achievements need that the game did not have yet ---- */
function crime() {
  bump('crimes');
  S.flags.dirtyEver = 1;
  if (age() >= 18 && chance(0.25)) later('charged', between(2, 14));
}
function verdictOn(win) {
  if (win) {
    bump('wins');
    bump('streak');
  } else {
    bump('losses');
    cnt().streak = 0;
  }
}
function onAct(a, k) {
  const good = k === 'great' || k === 'good',
    bad = k === 'bad' || k === 'disaster';
  if (a.id === 'case' || a.id === 'probono') {
    if (good || bad) verdictOn(good);
    if (bad) bump('fined');
    bump('filings');
    if (a.id === 'probono') bump('probono');
    if (good && a.id === 'case' && S.flags.prosecutor && k === 'great') bump('bosses');
  }
  if (a.id === 'filing') bump('filings');
  if (a.cat === 'crime') crime();
  if (a.id === 'overtime' && cnt().otAge !== age()) {
    cnt().ot = cnt().otAge === age() - 1 ? n0('ot') + 1 : 1;
    cnt().otAge = age();
  }
}
CQ.charged = () =>
  inside()
    ? null
    : (bump('arrests'),
      {
        icon: '🚔',
        title: 'You are charged',
        body: '<p>Something you did has caught up with you.</p>',
        choices: [
          {
            t: 'Defend yourself',
            sub: 'Depends on your Intellect',
            big: 1,
            do: () =>
              chance(clamp(0.2 + S.stats.I / 160 + (S.flags.barPassed ? 0.15 : 0), 0.15, 0.85))
                ? (bump('selfWin'), 'Not guilty. You argued it yourself.')
                : jail(between(6, 30)),
          },
          {
            t: 'Hire a top lawyer',
            sub: money(20000),
            off: S.cash < 20000,
            big: 1,
            do: () => {
              S.cash -= 20000;
              return chance(0.85) ? 'The case is dropped.' : jail(between(6, 18));
            },
          },
          { t: 'Plead guilty', big: 1, do: () => jail(between(4, 12)) },
        ],
      });
/* someone tries to buy you now and then */
YEAR_HOOKS.push(a => {
  if (a >= 18 && S.job !== 'Student' && !inside() && chance(0.15)) later('envelope', between(1, 11));
});
CQ.envelope = () => {
  const amt = Math.round(clamp(netWorth() * 0.02, 500, 2e6) / 100) * 100;
  return {
    icon: '✉️',
    title: 'An envelope',
    body: `<p>Someone slides ${money(amt)} across the table. “For a small favour.”</p>`,
    choices: [
      {
        t: 'Take it',
        do: () => {
          S.dirty += amt;
          fx({ m: -6, und: 3 });
          bump('took');
          crime();
          return 'It goes in your coat. They will be back.';
        },
      },
      {
        t: 'Refuse',
        do: () => {
          fx({ m: 3, pub: 1 });
          bump('refused');
          return 'They take it back, unsmiling.';
        },
      },
    ],
  };
};
const OFFICIALS = [
  ['judge', 'a judge', 25000],
  ['prosecutor', 'a prosecutor', 15000],
  ['politician', 'a politician', 40000],
];
ACT.payOff = () =>
  sheet(
    `<h2>Pay off an official</h2><p class="sm mut">Illegal. It may come back to you.</p>${OFFICIALS.map(([k, n, c]) => btn('payGo', k, 'Pay ' + n, money(c))).join('')}`,
  );
ACT.payGo = k => {
  const o = OFFICIALS.find(x => x[0] === k);
  if (!o || age() < 18 || inside() || !pay(o[2], true)) return;
  const c = cnt();
  if (!c.pay || c.pay.y !== age()) c.pay = { y: age(), s: [] };
  if (!c.pay.s.includes(k)) c.pay.s.push(k);
  fx({ und: 4, m: -4, pol: 2 });
  crime();
  save();
  render();
  toast('Done. Nobody saw. Probably.');
};
const lawyering = () => S.flags.barPassed && !S.pres && !inside();
defAction({
  id: 'filing',
  name: 'File routine paperwork',
  cat: 'work',
  when: lawyering,
  ap: 1,
  skill: { I: 1 },
  outcomes: [
    { k: 'good', w: 90, t: 'Filed on time.', fx: { cash: 800 } },
    { k: 'mixed', w: 10, t: 'Sent back once, then accepted.', fx: { cash: 500 } },
  ],
});
defAction({
  id: 'probono',
  name: 'Take a pro bono case',
  cat: 'work',
  when: lawyering,
  ap: 1,
  skill: { I: 0.5, C: 0.5 },
  outcomes: [
    { k: 'good', w: 65, t: 'You win it for someone who could not pay.', fx: { m: 5, pub: 4 } },
    { k: 'mixed', w: 20, t: 'A settlement they can live with.', fx: { m: 3 } },
    { k: 'bad', w: 15, t: 'You lose, but you tried.', fx: { m: 2, hap: -3 } },
  ],
});
defAction({
  id: 'overtime',
  name: 'Work 60-hour weeks',
  cat: 'work',
  when: () => age() >= 18 && !inside() && !S.pres,
  ap: 1,
  skill: { S: 1 },
  outcomes: [
    { k: 'good', w: 70, t: 'The extra hours pay.', fx: { cash: 6000, H: -2, hap: -2 } },
    { k: 'mixed', w: 30, t: 'Long nights, little to show.', fx: { cash: 2000, H: -3, hap: -3 } },
  ],
});
/* career moves, shown on the Work tab */
CARDS.push(() => {
  if (!lawyering()) return '';
  return `<div class="card"><h3>Career moves</h3>${S.flags.partner ? '<div class="sm good">You are a partner.</div>' : btn('mkPartner', '', 'Ask to be made partner', 'needs 5 case wins and age 28')}${btn('switchSide', '', S.flags.prosecutor ? 'Return to private practice' : 'Join the prosecutor’s office')}${btn('payOff', '', 'Pay off an official', 'illegal')}</div>`;
});
ACT.mkPartner = () => {
  if (!lawyering() || S.flags.partner) return;
  if (age() < 28 || n0('wins') < 5) return toast('Not yet: you need 5 case wins and age 28');
  S.flags.partner = 1;
  fx({ biz: 8, cash: 25000, hap: 8 });
  logAdd('You were made partner.', 'g');
  save();
  render();
};
ACT.switchSide = () => {
  if (!lawyering()) return;
  S.flags.prosecutor = S.flags.prosecutor ? 0 : 1;
  logAdd(S.flags.prosecutor ? 'You joined the prosecutor’s office.' : 'You returned to private practice.');
  save();
  render();
};
/* a new body: the person you were is gone, the memory is not */
ACT.transmigrate = () => {
  const old = S;
  if (!old || !old.dead || !old.dead.trans) return;
  const c = old.flags.chain || { gen: 1, trans: 0, art: [] },
    g = chance(0.5) ? 'm' : 'f',
    years = between(16, 24),
    name = makeName(C(old.loc).nm, g).full;
  S = newState({ name, gender: g, look: lookRandom(g), looks: between(1, 99), country: old.loc });
  S.lookLocked = true;
  S.t = years * 12;
  S.y0 = old.y0 + Math.floor(old.t / 12) - years;
  S.job = years < 18 ? 'Student' : 'Unemployed';
  S.flags.chain = Object.assign({}, c, { gen: 1, trans: c.trans + 1, passed: c.passed });
  S.ach = old.ach;
  initLang(old.loc);
  seedFamily();
  logAdd('You wake up as ' + name + ', and remember being ' + old.name + '.', 'g');
  closeSheet();
  TAB = 'life';
  save();
  render();
  achTick();
};
