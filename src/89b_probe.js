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
  return h;
}
YEAR_HOOKS.push(a => {
  if (a < 18 || inside()) return;
  const p = probe(),
    h = dirtySigns();
  addHeat(h > 0 ? h : -6);
  if (p.heat < p.seen) p.seen = p.heat;
  if (p.heat >= 100) later('indict', 1, {});
  else if (p.heat >= 10 && p.heat > p.seen) later('probeBeat', between(1, 10), {});
});
/* the next unheard popout at or below the current heat */
const nextAt = (list, from, to) => {
  const c = list.filter(l => l[0] > from && l[0] <= to);
  return c.length ? c[c.length - 1] : null;
};
CQ.probeBeat = () => {
  const p = caseNames();
  if (inside() || p.heat < 10) return;
  const th = nextAt(PSC.thought, p.seen, p.heat) || PSC.thought.filter(l => l[0] <= p.heat).pop(),
    hd = nextAt(PSC.hand, p.hand, p.heat),
    det = chance(0.5),
    bark = pick(det ? PSC.det : PSC.pro),
    say = fresh('pr_say', PSC.spoken);
  p.seen = p.heat;
  const face = `<p class="mut sm">Heat ${Math.round(p.heat)}%</p><div class="meter bad"><i style="width:${p.heat}%"></i></div>${th ? `<p><i>(${esc(th[1])})</i></p>` : ''}<div class="sm mut">${det ? 'Detective ' + esc(p.det) : 'Prosecutor ' + esc(p.pro)} · ${esc(bark[0])}</div>${bub(bark[1])}`;
  if (hd) {
    p.hand = hd[0];
    return {
      icon: '📟',
      title: 'Burner phone',
      body: `<div class="sm mut">HANDLER</div>${bub(hd[1])}`,
      choices: [
        {
          t: 'Reply',
          sub: hd[2],
          do: () => {
            addHeat(-between(4, 9));
            S.dirty = Math.round((S.dirty || 0) * 0.9);
            return bub(hd[2], 1) + '<p class="mut">The trail cools a little. It costs you some of the dirty money.</p>';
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
      { t: 'Answer back', sub: say[1], do: () => (addHeat(3), fx({ fame: 1 }), bub(say[1], 1)) },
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
  if (inside() || p.heat < 100 || S.pres) return;
  const pro = fresh('pr_pro', PSC.pro),
    court = PSC.court[0];
  const finish = defence => {
    const win = chance(clamp(defence + S.stats.I / 400, 0.05, 0.8));
    p.heat = win ? 35 : 0;
    p.seen = p.hand = 0;
    if (win) {
      fx({ fame: 6, pub: -4 });
      publish(S.name + ' walks free after sensational trial', 'home', 'neutral');
      return bub(fresh('pr_say', PSC.spoken)[1], 1) + '<p class="good">Not guilty. This time.</p>';
    }
    const mo = between(24, 96);
    addFoe(p.pro, 'put you in prison');
    addFoe(p.det, 'built the case against you');
    publish(S.name + ' convicted and led away', 'home', 'bad');
    return (
      `<p><i>(${esc(PSC.court[1][1])})</i></p>` +
      bub(PSC.pro[PSC.pro.length - 1][1]) +
      jail(mo) +
      `<p><i>(${esc(PSC.court[3][1])})</i></p>`
    );
  };
  return {
    icon: '⚖️',
    title: 'Indictment',
    body: `<p><i>(${esc(court[1])})</i></p><div class="sm mut">Prosecutor ${esc(p.pro)}</div>${bub(pro[1])}`,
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
const VILLAIN = L(`God damn it! This is not over yet, you corrupted tyrant!
You think that crown of yours is screwed on? I brought a screwdriver!
I will be back, and I will bring a better speech!
Laugh now, your highness of parking tickets!
You looked DOWN on me? From THAT height?
My mother said you were trouble. My mother is never right, until today!
I spent three years on this plan. THREE. I have a binder!
Curse you and your reasonably priced lawyers!
The people will hear of this! Two of them. Possibly three.
You haven't won. You've only delayed my magnificent entrance.
I had you! I had you right there! The printer jammed!
Enjoy your throne of paperwork, you fraud!
One day your own shadow will file against you!
I am not crying. This is the rage leaking out.
You fiend! You absolute velvet-gloved fiend!
Kneel? I will sooner kiss a tax auditor!
Your reign ends the day I find my other shoe!
I know what you did in the spring of that year! ...Which year was it?
You bought the judge, the jury and the good chairs!
History will call you a villain. I will write that history. In pen!
Smirk all you like. Smirks age badly!
I have friends in low places, and they are VERY low!
You call me trash? Trash that will haunt your recycling!
I'll burn your name off every door in this city!
This is why nobody invites you to anything!
You tyrant! You peacock! You... notary!
Every king has a last morning. Set your alarm!
I will sell my house to ruin yours!
You may have the law, but I have spite, and spite never sleeps!
Do you know how long I practised in the mirror for this?
The mirror agreed with me!
Fine! FINE! But my cousin is coming, and he's worse!
You cannot silence a man who never knew when to shut up!
I curse your coffee to be lukewarm forever!
You'll see me again. In court, in the papers, in your dreams!
I trusted you once. That was a Tuesday. Never again!
All that power and still no heart. Disgusting.
You think fear is loyalty? Ask your own guards!
Strike me down and three interns rise in my place!
I'm not finished! I haven't even done my gesture!
You'll regret leaving me breathing!
May every one of your pens run dry!
I saw the real you. It was smaller than the statue!
The city was mine before you learned to spell it!
Keep your mercy. It smells like cheap cologne!
Today you win. Tomorrow I learn accounting!
You monster. You calm, well-dressed monster.
I rehearsed losing too. It went better than this!
Remember my face. No, the other side, it's better.
This isn't surrender. I'm relocating my revenge!`);
const LOOKDOWN = L(`I looked down on him and realised he's trash.
I looked at him the way you look at a receipt you don't need.
So this is the great threat. I've had worse headaches.
I studied his shoes and knew the whole story.
He wanted a war. He brought a folding chair.
I didn't even stand up. He wasn't worth the knees.`);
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
  if (!p || inside()) return;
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
          return bub(fresh('v_me', LOOKDOWN), 1) + bub(fresh('v_him', VILLAIN));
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
          return bub(fresh('v_him', VILLAIN)) + '<p class="good">His backers vanish. He is finished.</p>';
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
    m = bub('You did me dirty. I want you to remember my face.', 1) + bub(fresh('v_him', VILLAIN));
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
