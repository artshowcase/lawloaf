/* ===== boxing: a gym, a ranking ladder and fights you throw punch by punch. State lives in X().box so a reload resumes the fight ===== */
const BSK = [
  ['pow', 'Power', 'Heavy bag'],
  ['spd', 'Speed', 'Speed bag'],
  ['sta', 'Stamina', 'Roadwork'],
  ['tec', 'Technique', 'Sparring'],
];
/* [label, note, damage, stamina cost, accuracy] */
const BMV = {
  jab: ['Jab', 'quick, cheap', 6, 5, 0.8],
  hook: ['Hook', 'solid damage', 13, 13, 0.6],
  upper: ['Uppercut', 'big, risky', 21, 20, 0.42],
  guard: ['Guard', 'block and breathe', 0, -12, 0],
  slip: ['Slip', 'dodge and counter', 0, 6, 0],
};
const BSTYLE = {
  Slugger: { jab: 2, hook: 4, upper: 3, guard: 1, slip: 0 },
  Counter: { jab: 2, hook: 2, upper: 1, guard: 2, slip: 4 },
  Swarmer: { jab: 5, hook: 4, upper: 1, guard: 0, slip: 1 },
  Technician: { jab: 4, hook: 2, upper: 1, guard: 2, slip: 2 },
};
const bx = () => {
  const b = (X().box = X().box || {});
  b.w = b.w || 0;
  b.l = b.l || 0;
  b.ko = b.ko || 0;
  b.pro = b.pro || 0;
  b.title = b.title || 0;
  if (b.rank == null) b.rank = 10;
  if (!b.sk)
    b.sk = {
      pow: Math.round(20 + S.stats.P * 0.3),
      spd: Math.round(20 + S.stats.S * 0.3),
      sta: Math.round(20 + S.stats.H * 0.3),
      tec: Math.round(20 + S.stats.I * 0.3),
    };
  return b;
};
const boxRounds = () => (bx().pro ? 5 : 3);
/* the fighter holding the spot above you; the same one until you beat them */
function boxRival() {
  const b = bx(),
    pos = Math.max(1, b.rank === 0 ? 1 : b.rank - 1 + (b.rank === 1 ? 1 : 0)),
    r = hrand(S.id + 'box' + b.pro + pos),
    g = S.gender === 'f' ? 'f' : 'm',
    p = NAMES[C(S.loc).nm] || NAMES.en,
    at = a => a[Math.floor(r() * a.length)];
  const lvl = (b.pro ? 48 : 26) + (10 - pos) * (b.pro ? 4.6 : 4.2),
    sk = {};
  for (const [k] of BSK) sk[k] = Math.round(clamp(lvl + r() * 14 - 7, 15, 97));
  return {
    pos,
    g,
    name: at(p[g]) + ' ' + at(p.l),
    style: at(Object.keys(BSTYLE)),
    sk,
    rec: `${Math.round(3 + (10 - pos) * 2.5 + r() * 3)}-${Math.floor(r() * 4)}`,
  };
}
function boxHome() {
  const b = bx(),
    o = boxRival(),
    fit = S.stats.H >= 25,
    can = age() <= (b.pro ? 40 : 45) && fit;
  sheet(`<h2>🥊 ${b.pro ? 'Professional' : 'Amateur'} boxing</h2><div class="mut sm">Record ${b.w}-${b.l}, ${b.ko} KO · ${b.title ? '👑 champion' : b.rank < 10 ? 'ranked #' + b.rank : 'unranked'}</div>
  <div class="card"><h3>Your corner</h3>${BSK.map(([k, n]) => meter(b.sk[k], n)).join('')}<div class="grid">${BSK.map(([k, n, d]) => btn('boxTrain', k, d, n + ' · 1 AP')).join('')}</div></div>
  <div class="card"><h3>${b.rank === 0 ? 'Title defence' : o.pos === 1 ? 'Title fight' : 'Next opponent: #' + o.pos}</h3><b>${esc(o.name)}</b><div class="mut sm">${o.style} · ${o.rec}</div>${BSK.map(([k, n]) => `<div class="rowx sm"><span>${n}</span><span>you ${b.sk[k]} · them ${o.sk[k]}</span></div>`).join('')}
   ${can ? btn('boxStart', '', b.pro ? 'Sign the fight' : 'Step into the ring', boxRounds() + ' rounds · 1 AP', 'pri') : `<div class="sm bad">${fit ? 'You are too old to compete.' : 'Too hurt to fight. Recover first.'}</div>`}</div>
  ${!b.pro && b.w >= 5 && age() >= 18 ? btn('boxPro', '', 'Turn professional', 'purses, harder hits, new rankings') : ''}${b.pro ? btn('boxRetire', '', 'Retire from boxing') : ''}`);
}
const boxOk = () => !S.ended && !inside() && age() >= 12;
ACT.boxOpen = () => {
  if (!boxOk()) return;
  bx().fight ? boxDraw() : boxHome();
};
ACT.boxTrain = k => {
  if (!boxOk() || bx().fight || !BSK.some(s => s[0] === k)) return;
  if (S.ap < 1) return toast('No AP left this year');
  if (S.stats.H < 25) return toast('Too hurt to train');
  S.ap--;
  const b = bx(),
    g = Math.max(1, Math.round(between(4, 8) * (1 - b.sk[k] / 110)));
  b.sk[k] = clamp(b.sk[k] + g);
  fx(k === 'tec' && chance(0.25) ? { H: -3 } : { H: 1 });
  toast(BSK.find(s => s[0] === k)[1] + ' +' + g);
  save();
  render();
  boxHome();
};
ACT.boxStart = () => {
  const b = bx();
  if (!boxOk() || b.fight || S.stats.H < 25 || age() > (b.pro ? 40 : 45)) return;
  if (S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const o = boxRival();
  o.look = lookRandom(o.g);
  b.fight = {
    o,
    rd: 1,
    ex: 0,
    me: { hp: 100, st: 100 },
    op: { hp: 100, st: 100 },
    dmg: [0, 0],
    card: [0, 0],
    log: ['The bell rings.'],
    corner: 0,
    adv: 0,
  };
  save();
  render();
  boxDraw();
};
function boxPick(f) {
  const w = BSTYLE[f.o.style],
    tired = f.op.st < 25;
  return wpick(Object.keys(BMV), m => (tired && m === 'guard' ? 8 : f.op.st < BMV[m][3] ? 0.1 : w[m] + 0.1));
}
/* one punch: returns damage dealt by attacker A with move m into defender D with move d */
function boxHit(A, a, m, D, d, adv) {
  const [, , dmg, cost, acc] = BMV[m];
  if (!dmg) return 0;
  const p = clamp(acc + (a.spd - D.spd) / 220 + (a.tec - D.tec) / 220 + adv - (d === 'slip' ? 0.4 : 0), 0.08, 0.95);
  if (!chance(p)) return 0;
  return Math.round(dmg * (0.45 + a.pow / 110) * (A.st < cost ? 0.45 : 1) * (d === 'guard' ? 0.35 : 1) * (0.85 + rnd() * 0.3));
}
ACT.boxMove = m => {
  const b = bx(),
    f = b.fight;
  if (!f || f.corner || !BMV[m]) return;
  if (X().alwaysWin) {
    f.op.hp = 0;
    return boxEnd(true, true);
  }
  const om = boxPick(f),
    me = b.sk,
    op = f.o.sk;
  let mine = boxHit(f.me, me, m, op, om, f.adv),
    theirs = boxHit(f.op, op, om, me, m, 0),
    note = '';
  if (m === 'slip' && BMV[om][2] && !theirs) {
    mine = Math.round(5 + me.tec / 12);
    note = ' You slip and counter.';
  }
  if (om === 'slip' && BMV[m][2] && !mine) {
    theirs = Math.round(5 + op.tec / 12);
    note = ' They slip and counter.';
  }
  const spend = (x, mv, sta) => (x.st = clamp(x.st - BMV[mv][3] + sta / 25));
  spend(f.me, m, me.sta);
  spend(f.op, om, op.sta);
  f.op.hp = Math.max(0, f.op.hp - mine);
  f.me.hp = Math.max(0, f.me.hp - theirs);
  f.dmg[0] += mine;
  f.dmg[1] += theirs;
  f.ex++;
  const said = (mv, d) => (d ? d + ' damage' : BMV[mv][2] ? 'missed' : 'no punch');
  f.log.unshift(`${BMV[m][0]}: ${said(m, mine)}. They ${BMV[om][0].toLowerCase()}: ${said(om, theirs)}.${note}`);
  f.log.length = Math.min(f.log.length, 4);
  if (!f.me.hp || !f.op.hp) return boxEnd(!f.op.hp && (f.me.hp > 0 || mine >= theirs), true);
  if (f.ex >= 4) {
    const [x, y] = f.dmg;
    f.card[0] += x >= y ? 10 : 9;
    f.card[1] += y >= x ? 10 : 9;
    f.log.unshift(`Round ${f.rd} ends. Judges: ${f.card[0]}-${f.card[1]}.`);
    if (f.rd >= boxRounds()) return boxEnd(f.card[0] > f.card[1] || (f.card[0] === f.card[1] && f.me.hp >= f.op.hp), false);
    f.corner = 1;
    f.adv = 0;
  }
  save();
  boxDraw();
};
ACT.boxCorner = k => {
  const f = bx().fight;
  if (!f || !f.corner) return;
  const rest = (x, s) => (x.st = clamp(x.st + 22 + s / 4));
  rest(f.me, bx().sk.sta);
  rest(f.op, f.o.sk.sta);
  f.op.hp = Math.min(100, f.op.hp + 4);
  if (k === 'breathe') {
    f.me.st = clamp(f.me.st + 30);
    f.log = ['You get your wind back.'];
  } else if (k === 'cut') {
    f.me.hp = Math.min(100, f.me.hp + 16);
    f.log = ['The cutman patches you up.'];
  } else {
    f.adv = 0.12;
    f.log = ['Your coach spots a gap in their guard.'];
  }
  f.rd++;
  f.ex = 0;
  f.dmg = [0, 0];
  f.corner = 0;
  save();
  boxDraw();
};
function boxDraw() {
  const b = bx(),
    f = b.fight;
  if (!f) return boxHome();
  const side = (look, name, x) =>
    `<div class="fighter">${avatarHTML({ look, age: Math.max(14, age()) }, 72)}<b class="sm">${esc(name)}</b>${meter(x.hp, 'Health', x.hp < 35 ? 'bad' : '')}${meter(x.st, 'Stamina')}</div>`;
  sheet(
    `<h2>Round ${f.rd} of ${boxRounds()}</h2><div class="row">${side(S.look, S.name.split(' ')[0], f.me)}${side(f.o.look, f.o.name.split(' ')[0], f.op)}</div>
  ${f.rd === 1 && !f.ex ? (f.say = f.say || taunt(f.o.name, 'pre')) : ''}
  <div class="card sm" aria-live="polite">${f.log.map(esc).join('<br>')}</div>
  ${
    f.corner
      ? `<h3>In your corner</h3>${btn('boxCorner', 'breathe', 'Breathe', 'recover stamina')}${btn('boxCorner', 'cut', 'See the cutman', 'recover health')}${btn('boxCorner', 'coach', 'Listen to your coach', 'better accuracy next round')}`
      : `<div class="grid">${Object.entries(BMV)
          .map(([k, v]) => btn('boxMove', k, v[0], v[1] + (v[3] > 0 ? ' · ' + v[3] + ' stamina' : '')))
          .join('')}</div>${btn('boxQuit', '', 'Throw in the towel', 'counts as a loss')}`
  }`,
    { lock: true },
  );
}
ACT.boxQuit = () => {
  if (bx().fight) boxEnd(false, false);
};
function boxEnd(win, ko) {
  const b = bx(),
    f = b.fight,
    o = f.o,
    hurt = Math.round((100 - f.me.hp) / (b.pro ? 7 : 12)) + (!win && ko ? 5 : 0);
  b.fight = null;
  fx({ H: -hurt });
  if (f.tour) return tourEnd(win, ko, o, hurt);
  let t = '';
  if (win) {
    b.w++;
    if (ko) b.ko++;
    fx({ P: 1, S: 1, fame: b.pro ? 3 : 1, hap: 6 });
    const champ = o.pos === 1 && !b.title;
    if (b.rank > 0) b.rank = o.pos === 1 ? 0 : o.pos;
    if (champ) {
      b.title = 1;
      fx({ fame: 15 });
      t = '<b>You are the champion.</b> ';
      S.news.unshift({ t: S.t, h: S.name + ' wins the ' + (b.pro ? 'world' : 'amateur') + ' boxing title', k: 'good' });
    }
  } else {
    b.l++;
    fx({ hap: -5 });
    if (b.rank === 0) {
      b.rank = 1;
      b.title = 0;
      t = 'You lose the belt. ';
    } else b.rank = Math.min(10, b.rank + 1);
  }
  if (b.pro) {
    const purse = Math.round(((1500 + Math.pow(11 - o.pos, 2) * 900) * (win ? 2 : 1)) / 100) * 100;
    earn(purse);
    t += 'Purse ' + money(purse) + '. ';
  }
  logAdd(`Boxing: ${win ? 'beat' : 'lost to'} ${o.name}${ko ? ' by knockout' : ''}.`, win ? 'g' : 'b');
  save();
  render();
  sheet(
    `<h2>${win ? 'You win' : 'You lose'}${ko ? ' by knockout' : ''}</h2><div class="card">${t}${f.card[0] ? 'Scorecard ' + f.card[0] + '-' + f.card[1] + '. ' : ''}Health -${hurt}. Record ${b.w}-${b.l}.</div>${taunt(o.name, win ? 'lost' : 'won')}${btn('boxOpen', '', 'Back to the gym', '', 'pri')}${btn('closeSheet', '', 'Leave')}`,
    { lock: true },
  );
}
ACT.boxPro = () => {
  const b = bx();
  if (b.pro || b.fight || b.w < 5 || age() < 18) return;
  Object.assign(b, { pro: 1, w: 0, l: 0, ko: 0, rank: 10, title: 0 });
  logAdd('You turned professional.', 'g');
  save();
  render();
  boxHome();
};
ACT.boxRetire = () => {
  const b = bx();
  if (b.fight) return;
  Object.assign(b, { pro: 0, w: 0, l: 0, ko: 0, rank: 10 });
  logAdd('You retired from professional boxing.', '');
  save();
  closeSheet();
  render();
};
function boxCard() {
  if (inside() || age() < 12) return '';
  const b = bx();
  return `<div class="card"><h3>🥊 Boxing</h3><div class="sm mut">${b.w + b.l ? `${b.w}-${b.l}${b.title ? ' · champion' : b.rank < 10 ? ' · #' + b.rank : ''}` : 'A gym down the road is taking new fighters.'}</div>${btn('boxOpen', '', b.fight ? 'Resume your fight' : 'Go to the gym', '')}</div>`;
}
