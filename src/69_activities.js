/* ===== activities: playground, part-time jobs, boxing, bank robbery, achievements ===== */
/* shortcut: prison is a lock on activities and lost job/rank; add a prison life screen when that feature is built */
const inside = () => S.flags.inside > S.t;
const loot = (a, b) => Math.round(between(a, b) / 100) * 100;
Object.assign(SK, {
  hide: {
    t: 'Hide and seek',
    icon: '🙈',
    win: 'Nobody finds you. You are a legend of the playground.',
    lose: 'Found in seconds. Still fun.',
    steps: [
      [
        'The counting starts. Where do you go?',
        [
          ['Behind the curtain', 'L'],
          ['Under the stairs', 'S'],
          ['Trick them with your shoes', 'I'],
        ],
      ],
      [
        'Footsteps come close.',
        [
          ['Hold your breath', 'H'],
          ['Sneak to a new spot', 'S'],
          ['Make a noise far away', 'I'],
        ],
      ],
      [
        'Home base is right there.',
        [
          ['Dash for it', 'S'],
          ['Wait a little more', 'L'],
          ['Ask a friend to distract', 'C'],
        ],
      ],
    ],
    end: w => (fx(w ? { hap: 6, S: 1 } : { hap: 3 }), ''),
  },
  tower: {
    t: 'Build a tower',
    icon: '🧱',
    win: 'It is taller than you.',
    lose: 'It falls. The noise is magnificent.',
    steps: [
      [
        'First blocks.',
        [
          ['Wide base', 'I'],
          ['Favourite colours first', 'C'],
          ['Just stack', 'L'],
        ],
      ],
      [
        'It starts to lean.',
        [
          ['Straighten it', 'S'],
          ['Add support', 'I'],
          ['Ignore it', 'L'],
        ],
      ],
      [
        'One block left.',
        [
          ['Place it gently', 'S'],
          ['Stand on a box', 'P'],
          ['Let a friend do it', 'C'],
        ],
      ],
    ],
    end: w => (fx(w ? { I: 2, hap: 4 } : { hap: 2 }), ''),
  },
  share: {
    t: 'Sharing toys',
    icon: '🧸',
    win: 'You made a friend.',
    lose: 'Tears, then snacks.',
    steps: [
      [
        'Someone wants your toy.',
        [
          ['Offer a turn', 'C'],
          ['Offer a different toy', 'I'],
          ['Hold tight', 'P'],
        ],
      ],
      [
        'They look sad.',
        [
          ['Play together', 'C'],
          ['Count turns', 'I'],
          ['Walk away', 'S'],
        ],
      ],
      [
        'Tidy-up time.',
        [
          ['Help them', 'C'],
          ['Race to finish', 'S'],
          ['Hide the best one', 'L'],
        ],
      ],
    ],
    end: w => (fx(w ? { C: 2, hap: 4 } : { hap: 1 }), ''),
  },
  delivery: {
    t: 'Delivery shift',
    icon: '🛵',
    win: 'On time, with tips.',
    lose: 'Late twice. No tips.',
    steps: [
      [
        'Three orders at once.',
        [
          ['Plan the route', 'I'],
          ['Go as fast as you can', 'S'],
          ['Guess a shortcut', 'L'],
        ],
      ],
      [
        'The address does not exist.',
        [
          ['Call the customer', 'C'],
          ['Ask a shopkeeper', 'C'],
          ['Search the street', 'S'],
        ],
      ],
      [
        'It starts to rain.',
        [
          ['Wrap the food', 'I'],
          ['Push through', 'H'],
          ['Wait it out', 'L'],
        ],
      ],
    ],
    end: w => pays(w ? loot(300, 700) : loot(100, 250)),
  },
  shop: {
    t: 'Shop shift',
    icon: '🛒',
    win: 'The manager is impressed.',
    lose: 'A long day.',
    steps: [
      [
        'A queue builds up.',
        [
          ['Work fast', 'S'],
          ['Chat them happy', 'C'],
          ['Open a second till', 'I'],
        ],
      ],
      [
        'A customer argues about a price.',
        [
          ['Explain calmly', 'C'],
          ['Check the system', 'I'],
          ['Refuse', 'P'],
        ],
      ],
      [
        'Closing time.',
        [
          ['Count carefully', 'I'],
          ['Clean everything', 'H'],
          ['Leave early', 'L'],
        ],
      ],
    ],
    end: w => pays(w ? loot(250, 600) : loot(150, 250)),
  },
  cafe: {
    t: 'Café shift',
    icon: '☕',
    win: 'Regulars ask for you.',
    lose: 'You spill the large one.',
    steps: [
      [
        'The machine hisses.',
        [
          ['Follow the manual', 'I'],
          ['Improvise', 'L'],
          ['Ask for help', 'C'],
        ],
      ],
      [
        'A tray of six cups.',
        [
          ['Steady hands', 'S'],
          ['Two trips', 'I'],
          ['Show off', 'P'],
        ],
      ],
      [
        'A complaint.',
        [
          ['Apologise sincerely', 'C'],
          ['Offer a pastry', 'L'],
          ['Stand your ground', 'P'],
        ],
      ],
    ],
    end: w => pays(w ? loot(250, 650) : loot(150, 250)),
  },
  heist: {
    t: 'Bank robbery',
    icon: '💰',
    win: 'You get away clean.',
    lose: 'Sirens. It is over.',
    steps: [
      [
        'Pick your crew.',
        [
          ['Old friends', 'C'],
          ['A proven professional', 'I'],
          ['Go alone', 'L'],
        ],
      ],
      [
        'Choose a disguise.',
        [
          ['Maintenance uniforms', 'I'],
          ['Masks and speed', 'S'],
          ['Act like customers', 'C'],
        ],
      ],
      [
        'The getaway.',
        [
          ['A quiet side street', 'I'],
          ['Floor it', 'S'],
          ['Split up and pray', 'L'],
        ],
      ],
    ],
    end: w => heistEnd(w),
  },
});
const pays = n => {
  /* the same year, the same boss: each extra shift is worth less */
  const sh = S.flags.sh && S.flags.sh.y === age() ? S.flags.sh : (S.flags.sh = { y: age(), n: 0 });
  n = Math.round((n * Math.pow(0.55, sh.n++)) / 10) * 10;
  earn(n);
  if (age() < 24) bump('shift');
  return '<div>You are paid ' + money(n) + '.</div>';
};
function heistEnd(win) {
  crime();
  if (win) {
    const n = loot(40000, 400000);
    S.dirty = (S.dirty || 0) + n;
    fx({ und: 10, m: -12 });
    X().heists = (X().heists || 0) + 1;
    later('arrest_you', between(3, 18), { n }, 0.25);
    return `<div>${money(n)} in dirty cash.</div>`;
  }
  if (chance(0.3)) {
    const h = between(10, 30);
    fx({ H: -h, m: -10 });
    return `<div>You are hurt fleeing and get nothing. Health -${h}.</div>`;
  }
  return charge(between(24, 72));
}
function jail(mo) {
  S.flags.served = 1;
  S.flags.inside = S.t + mo;
  S.job = 'Unemployed';
  S.rank = 0;
  fx({ pub: -20, und: 6, hap: -20, m: -6 });
  S.news.unshift({ t: S.t, h: S.name + ' sentenced to ' + mo + ' months', k: 'bad' });
  logAdd('You were sentenced to ' + mo + ' months.', 'b');
  return `<div>Sentenced to ${mo} months. You lose your job.</div>`;
}
CQ.arrest_you = it =>
  inside()
    ? null
    : {
        icon: '🚔',
        title: 'They found you',
        body: '<p>Months later, a serial number gives you away.</p>',
        choices: [
          { t: 'Turn yourself in', big: 1, do: () => jail(18) },
          {
            t: 'Buy your way out',
            sub: money(Math.round(it.pl.n * 0.6)),
            off: S.cash + (S.dirty || 0) < Math.round(it.pl.n * 0.6),
            big: 1,
            do: () => {
              pay(Math.round(it.pl.n * 0.6), true);
              return 'The file disappears.';
            },
          },
          { t: 'Deny everything', big: 1, do: () => (chance(0.4) ? 'The evidence is thin. You walk.' : charge(48)) },
        ],
      };
/* each entry: [id, label, note, min age, max age] */
const ACTV = [
  ['hide', 'Hide and seek', '', 3, 11],
  ['tower', 'Build a tower', '', 3, 11],
  ['share', 'Share toys', '', 3, 9],
  ['delivery', 'Delivery shift', 'paid', 16, 70],
  ['shop', 'Shop shift', 'paid', 14, 70],
  ['cafe', 'Café shift', 'paid', 14, 70],
  ['heist', 'Rob a bank', 'prison risk', 18, 70],
];
function actvHTML() {
  if (inside()) return prisonCard();
  const a = age(),
    l = ACTV.filter(x => a >= x[3] && a <= x[4] && (!shut() || x[4] < 18)),
    o = ONE.filter(oneOpen);
  return `<div class="card"><h3>Activities</h3><div class="grid2">${l.map(x => btn('actv', x[0], x[1], x[2] || '1 AP')).join('')}${o.map(x => btn('one', x[0], x[1], x[2] || '1 AP')).join('')}</div>${PUR.some(purOpen) ? btn('careers', '', '🏅 Careers and hobbies', 'Sport, arts, service, law and more', 'pri') : ''}</div>`;
}
ACT.actv = id => {
  const x = ACTV.find(v => v[0] === id);
  if (!x || inside() || age() < x[3] || age() > x[4] || (shut() && x[4] >= 18)) return;
  if (S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const sc = scnChain(id);
  queueScene(sc, sc.re0);
  render();
  save();
};

Object.assign(SK, {
  sport: {
    t: 'Sports match',
    icon: '⚽',
    win: 'Your side wins and you are carried off.',
    lose: 'A narrow loss. Next week.',
    steps: [
      [
        'Kick-off.',
        [
          ['Attack early', 'P'],
          ['Hold the shape', 'I'],
          ['Run at them', 'S'],
        ],
      ],
      [
        'Level at half time.',
        [
          ['Rally the team', 'C'],
          ['Push harder', 'H'],
          ['Try something odd', 'L'],
        ],
      ],
      [
        'Last minute, the ball is yours.',
        [
          ['Shoot', 'P'],
          ['Pass', 'I'],
          ['Dribble through', 'S'],
        ],
      ],
    ],
    end: w => (fx(w ? { P: 2, S: 2, hap: 6 } : { S: 1, hap: -1 }), ''),
  },
  grill: {
    t: 'Interrogation',
    icon: '🔦',
    win: 'They have nothing that sticks. You walk out.',
    lose: 'They catch a contradiction.',
    steps: [
      [
        '"Where were you that week?"',
        [
          ['Answer exactly', 'I'],
          ['Keep it vague', 'S'],
          ['Charm them', 'C'],
        ],
      ],
      [
        '"Someone says you knew."',
        [
          ['Ask who', 'I'],
          ['Stay calm', 'S'],
          ['Get angry', 'P'],
        ],
      ],
      [
        '"Last chance to add anything."',
        [
          ['Say nothing', 'S'],
          ['Tell your side', 'C'],
          ['Gamble on a bluff', 'L'],
        ],
      ],
    ],
    end: w => (fx(w ? { m: -2 } : { pub: -10, und: 3 }), ''),
  },
});
ACTV.push(['sport', 'Sports match', 'team game', 6, 35]);
/* ---- heirs: a living child can carry the family on ---- */
const heirs = () => {
  const all = Object.values(S.ppl).filter(n => n.alive && !n.pr),
    kids = all.filter(n => n.role === 'Child');
  /* a president with no children may still name family or a minister */
  return !S.pres || kids.length ? kids : all.filter(n => isKin(n) || n.cab || n.id === S.spouse);
};
const heirBtns = () =>
  heirs()
    .map(k =>
      btn(
        'heir',
        k.id,
        (S.pres ? 'Crown ' : 'Continue as ') + esc(k.name),
        'age ' + k.age + (S.pres ? ' · becomes the next president' : ' · inherits what is left'),
        'pri',
      ),
    )
    .join('');
ACT.heir = id => {
  const old = S,
    k = old.ppl[id],
    payout = ((old.flags.x || {}).ins || {}).l ? 500000 : 0;
  if (!k || !old.dead || !k.alive) return;
  const x = old.flags.x || {};
  const estate = Math.max(0, Math.round((old.cash + (x.sav || 0) - (old.debt || 0)) * 0.8)) + payout,
    inv = x.inv || [],
    sp = old.spouse && old.ppl[old.spouse];
  S = newState({ name: k.name, gender: k.g, look: k.look, looks: clamp(40 + between(0, 40)), country: old.loc });
  S.lookLocked = true;
  const c0 = old.flags.chain || { gen: 1, trans: 0, art: [] };
  S.flags.chain = Object.assign({}, c0, { gen: c0.gen + 1, passed: c0.passed || estate >= 5e8 });
  S.ach = old.ach;
  S.y0 = old.y0 + Math.max(0, Math.floor(old.t / 12) - k.age);
  S.t = k.age * 12;
  initLang(old.loc);
  const late = mkNpc({
    cn: old.loc,
    age: old.dead.age,
    role: old.gender === 'f' ? 'Mother' : 'Father',
    cat: 'memorial',
    bond: 70,
  });
  late.name = old.name;
  late.first = old.name.split(' ')[0];
  NameDeck.claim(late);
  late.alive = false;
  S.fam = [late.id];
  if (sp && sp.alive) {
    const m = mkNpc({ cn: old.loc, age: sp.age, g: sp.g, role: sp.g === 'f' ? 'Mother' : 'Father', cat: 'parent', bond: 60 });
    m.name = sp.name;
    m.first = sp.first;
    NameDeck.claim(m);
    m.look = sp.look;
    S.fam.push(m.id);
  }
  S.cash = estate;
  X().inv = inv;
  S.job = k.age < 18 ? 'Student' : 'Unemployed';
  logAdd('You carry on after ' + old.name + '. Estate after tax: ' + money(estate) + '.', 'g');
  closeSheet();
  TAB = 'life';
  save();
  render();
  if (old.pres) succeed(old);
};

/* the office, army and conquests pass to the heir */
function succeed(old) {
  closeSheet();
  S.world = old.world;
  S.occ = old.occ;
  S.realm = old.realm;
  if (old.flags.emperor) S.flags.emperor = old.flags.emperor;
  startPres();
  Object.assign(S.pres, { tr: old.pres.tr, power: old.pres.power, laws: old.pres.laws, c: old.pres.c });
  save();
  render();
}
