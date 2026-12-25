/* ===== making a child (a small aiming game), and the children who grow up around you ===== */
const pregs = () => {
  const x = X();
  x.pregs = x.pregs || [];
  if (x.preg) {
    x.pregs.push(x.preg);
    delete x.preg;
  }
  return x.pregs;
};
/* a man can be expecting with several women at once; a woman carries one at a time */
const canConceive = n =>
  adultPair(n) &&
  n.g !== S.gender &&
  (S.gender === 'f' ? age() < 50 && !pregs().length : n.age < 50) &&
  !pregs().some(p => p.who === n.id);

let CELL = null;
function startCell(n, note) {
  CELL = { id: n.id, tries: 3, x: 15, dir: 1, shot: null };
  sheet(
    `<h2>🧬 Make a baby</h2>${note ? `<p class="sm">${esc(note)}</p>` : ''}<p class="sm mut" id="cellSay" role="status">Shoot when the egg is about to pass the middle. 3 tries.</p><div class="cellbox" data-a="cellShoot"><i id="egg" aria-label="egg"></i><i id="sperm" aria-label="sperm"></i></div>${btn('cellShoot', '', 'Shoot', '', 'pri')}${btn('cellStop', '', 'Give up')}`,
    { lock: true },
  );
  cellPaint();
}
function cellPaint() {
  if (!CELL || !$('#egg')) return;
  $('#egg').style.left = CELL.x + '%';
  $('#sperm').style.bottom = (CELL.shot === null ? 4 : 4 + CELL.shot * 76) + '%';
}
function cellEnd(hit) {
  const n = S.ppl[CELL.id];
  CELL = null;
  if (hit && n && canConceive(n)) {
    pregs().push({ due: S.t + 9, who: n.id });
    logAdd('A baby is on the way with ' + n.name + '.', 'g');
  }
  save();
  render();
  sheet(
    `<h2>${hit ? '✨ It took' : 'Not this time'}</h2><p>${hit ? 'A positive test. The baby arrives in 9 months.' : 'The egg drifted away.'}</p>${btn('closeSheet', '', 'Continue', '', 'pri')}`,
  );
}
/* dt in seconds; the shot takes 0.6s to reach the egg */
function cellTick(dt) {
  const c = CELL;
  if (!c) return;
  c.x += c.dir * 55 * dt;
  if (c.x > 90 || c.x < 10) {
    c.dir *= -1;
    c.x = clamp(c.x, 10, 90);
  }
  if (c.shot !== null) {
    c.shot += dt / 0.6;
    if (c.shot >= 1) {
      if (Math.abs(c.x - 50) <= 11) return cellEnd(true);
      c.shot = null;
      if (--c.tries <= 0) return cellEnd(false);
      $('#cellSay') && ($('#cellSay').textContent = `Missed. ${c.tries} ${c.tries === 1 ? 'try' : 'tries'} left.`);
    }
  }
  cellPaint();
}
ACT.cellShoot = () => {
  if (!CELL) return;
  if (rigged()) return cellEnd(true);
  if (CELL.shot === null) CELL.shot = 0;
};
ACT.cellStop = () => CELL && cellEnd(false);
setInterval(() => {
  if (CELL && !document.hidden && $('#egg')) cellTick(0.04);
}, 40);

MONTH_HOOKS.push(() => {
  if (!S) return;
  for (const p of pregs().filter(p => S.t >= p.due)) {
    pregs().splice(pregs().indexOf(p), 1);
    const other = S.ppl[p.who],
      k = mkNpc({ age: 0, cat: 'family', role: 'Child', bond: 70 });
    k.name = k.first + ' ' + S.name.split(' ').slice(-1)[0];
    k.nw = 0;
    k.other = p.who;
    S.fam.push(k.id);
    fx({ hap: 8 });
    logAdd('Your child is born: ' + k.name + (other ? ', with ' + other.first : '') + '.', 'g');
  }
});

/* ---- your children, for the rest of their lives ---- */
const myKids = () => Object.values(S.ppl).filter(k => k.alive && k.role === 'Child' && k.cat === 'family');
const raised = (k, v) => (k.up = clamp((k.up ?? 40) + v));
const JOBS_LOW = ['street magician', 'unpaid influencer', 'professional couch tester', 'seller of suspicious perfume'];
const JOBS_MID = ['nurse', 'teacher', 'chef', 'mechanic', 'police officer', 'game developer'];
const JOBS_HIGH = ['surgeon', 'senator', 'airline captain', 'tech founder', 'supreme court lawyer'];
/* [id, label, youngest, oldest, note] */
const KIDDO = [
  ['play', '🧸 Play together', 1, 12],
  ['teach', '📚 Teach them something', 4, 25],
  ['allow', '💵 Give money', 6, 30, '$100'],
  ['hug', '🫂 Say you are proud', 0, 120],
  ['help', '🙏 Ask them for help', 20, 120, 'what they can spare'],
];
function childButtons(n) {
  if (n.role !== 'Child' || n.cat !== 'family') return '';
  const done = n.did || {};
  return `<div class="mt">${n.job && n.age >= 18 ? `<p class="sm mut">Works as a ${esc(n.job)}.</p>` : ''}${KIDDO.filter(
    ([id, , a, b]) => n.age >= a && n.age <= b && done[id] !== age(),
  )
    .map(([id, label, , , sub]) => btn('kiddo', n.id + '|' + id, label, sub || 'once a year'))
    .join('')}</div>`;
}
ACT.kiddo = v => {
  const [id, what] = v.split('|'),
    k = S.ppl[id],
    row = KIDDO.find(r => r[0] === what);
  if (!k || !row || k.role !== 'Child' || k.age < row[2] || k.age > row[3]) return;
  k.did = k.did || {};
  if (k.did[what] === age()) return;
  if (what === 'allow' && !pay(100)) return;
  k.did[what] = age();
  k.bond = clamp(k.bond + 8, -100, 100);
  let say;
  if (what === 'play') {
    raised(k, 4);
    fx({ hap: 6 });
    say = pick(['Again! Again!', 'You are bad at hiding.', 'I win. I always win.']);
  } else if (what === 'teach') {
    raised(k, 10);
    say = pick(['Oh! I get it now.', 'Why did nobody tell me this?', 'Can we do one more?']);
  } else if (what === 'allow') {
    raised(k, -2);
    say = 'Best parent in the world. Today.';
  } else if (what === 'hug') {
    raised(k, 5);
    say = k.age < 2 ? 'Ba!' : pick(['...stop, you will make me cry.', 'I know. Say it again though.']);
  } else {
    const gift = k.bond > 40 ? Math.round((k.up ?? 40) ** 2 * between(2, 8)) : 0;
    if (gift) earn(gift);
    say = gift ? `Take this. ${money(gift)}. No arguing.` : 'Now you remember my number?';
  }
  save();
  render();
  chatSheet(k, [npcLine(k, say)]);
};
/* [youngest, oldest, title, what happens, [choice, result, bond, upbringing, cost, effects] x2] */
const KIDEV = [
  [
    0,
    3,
    'has a fever',
    'It is 3 a.m. and the thermometer is not joking.',
    ['Rush to the doctor', 'A long night. They are fine.', 8, 3, 500],
    ['Wait it out', 'It passes, slowly. They remember who held them.', 2, -4],
  ],
  [
    3,
    7,
    'drew you',
    'The drawing shows you with three arms.',
    ['Frame it', 'They beam for a week.', 10, 4],
    ['“That is not how arms work”', 'The crayons are put away for a while.', -8, -3],
  ],
  [
    6,
    12,
    'got into a fight at school',
    'The principal wants a word.',
    ['Hear their side first', 'They were defending a friend.', 8, 6],
    ['Ground them', 'Quiet house. Cold dinner.', -6, 2],
  ],
  [
    13,
    17,
    'sneaked out at night',
    'The window is open and the bed is full of pillows.',
    ['Wait up and talk', 'An honest talk, for once.', 6, 8],
    ['Lock the windows', 'They find another window.', -10, -2],
  ],
  [
    13,
    19,
    'wants to quit school',
    '“I have a plan.” There is no plan.',
    ['Back them', 'They are grateful and unprepared.', 8, -8],
    ['Insist they finish', 'They finish, loudly.', -4, 10],
  ],
  [
    18,
    35,
    'needs money for a business',
    'The pitch involves a food cart and great confidence.',
    ['Invest', 'It actually works. They send some back.', 12, 8, 5000, { biz: 3 }],
    ['Refuse', 'They build it anyway, without you.', -6, 3],
  ],
  [
    18,
    45,
    'was arrested',
    'One phone call, and they used it on you.',
    ['Pay bail', 'They cry in the car.', 10, 4, 2000],
    ['Let them learn', 'They learn. They also remember.', -15, 6],
  ],
  [
    28,
    80,
    'brings someone to meet you',
    'A tiny someone. You are a grandparent.',
    ['Hold the baby', 'Something in you goes soft.', 10, 2, 0, { hap: 15 }],
    ['“I am too young for this”', 'They laugh, mostly.', -4, 0, 0, { hap: 5 }],
  ],
];
function kidScene(k, [, , title, text, ...opts]) {
  return {
    icon: '🧒',
    title: `${k.first} (${k.age}) ${title}`,
    body: `<p>${text}</p>`,
    choices: opts.map(([t, result, bond, up, cost, eff]) => ({
      t: t + (cost ? ' (' + money(cost) + ')' : ''),
      do: () => {
        if (cost && !pay(cost)) return 'You cannot cover it. They notice.';
        k.bond = clamp(k.bond + bond, -100, 100);
        raised(k, up);
        fx(eff || {});
        if (title.startsWith('brings')) {
          const g = mkNpc({ age: 0, cat: 'family', role: 'Grandchild', bond: 60 });
          S.fam.push(g.id);
        }
        return result;
      },
    })),
  };
}
YEAR_HOOKS.push(() => {
  let asked = 0;
  for (const k of myKids()) {
    if (!k.job && k.age >= 21) {
      const up = k.up ?? 40;
      k.job = pick(up >= 70 ? JOBS_HIGH : up >= 35 ? JOBS_MID : JOBS_LOW);
      logAdd(k.name + ' starts work as a ' + k.job + '.', up >= 35 ? 'g' : 'n');
    }
    /* a grown child who is close sends something home */
    if (k.age >= 25 && k.bond > 60 && chance(0.2)) {
      const gift = Math.round((k.up ?? 40) ** 2 * between(3, 12));
      earn(gift);
      logAdd(k.first + ' sends you ' + money(gift) + '.', 'g');
    }
    const fit = KIDEV.filter(e => k.age >= e[0] && k.age <= e[1]);
    /* a big family must not bury the year in questions */
    if (asked < 3 && fit.length && chance(0.35)) {
      asked++;
      queueScene(kidScene(k, pick(fit)));
    }
  }
});
