/* ===== the games card and the boxing tournament ===== */
function gamesCard() {
  if (inside() || age() < 6) return '';
  const b = age() >= 12 ? bx() : null;
  return `<div class="card"><h3>🎮 Games</h3><div class="grid2">${b ? btn('boxOpen', '', '🥊 Boxing', b.fight ? 'fight in progress' : b.w + '-' + b.l) + btn('tourOpen', '', '🏆 Boxing tournament', b.tour ? TROUND[b.tour.rd] + ' next' : (b.cups || 0) + ' cups') : ''}${btn('chess', '', '♟️ Chess', 'play the computer')}${age() >= 8 ? btn('ctOpen', '', '♟️ Chess tournament', (chTitle() ? chTitle() + ' · ' : '') + 'rating ' + chRating()) : ''}${age() >= 18 ? btn('casino', '', '🎰 Casino', 'slots, cards, roulette') : ''}${cheatsOn() ? btn('cheats', '', '🏆 Winning panel', X().alwaysWin ? 'always win is on' : 'admin') : ''}</div></div>`;
}
const TROUND = ['Quarter-final', 'Semi-final', 'Final'];
const TPRIZE = () => (age() < 18 ? 0 : bx().pro ? 250000 : 25000);
function newEntrant(level) {
  const g = S.gender === 'f' ? 'f' : 'm',
    p = NAMES[C(S.loc).nm] || NAMES.en,
    sk = {};
  for (const [k] of BSK) sk[k] = Math.round(clamp(level + between(-7, 7), 15, 97));
  return { g, name: pick(p[g]) + ' ' + pick(p.l), style: pick(Object.keys(BSTYLE)), sk, lv: level };
}
function tourSheet(note) {
  const b = bx(),
    t = b.tour;
  if (b.fight) return boxDraw();
  if (!t)
    return sheet(
      `<h2>🏆 Boxing tournament</h2>${note || ''}<p>Eight fighters. Three wins in a row takes the cup.</p><p class="mut sm">${TPRIZE() ? 'Prize ' + money(TPRIZE()) : 'Junior cup: glory only'} · cups won: ${b.cups || 0}</p>${btn('tourJoin', '', 'Enter the tournament', '1 AP', 'pri')}${btn('closeSheet', '', 'Close')}`,
    );
  const row = (a, z, done) =>
    `<div class="match${done ? ' done' : ''}"><span class="${done === 1 ? 'won' : ''}">${esc(a)}</span><i>vs</i><span class="${done === 2 ? 'won' : ''}">${esc(z)}</span></div>`;
  sheet(
    `<h2>🏆 Boxing tournament</h2>${note || ''}${t.hist.map((h, i) => `<h3>${TROUND[i]}</h3>${h.map(m => row(m[0], m[1], m[2])).join('')}`).join('')}<h3>${TROUND[t.rd]}</h3>${row('You', t.opp.name)}${t.others.map(m => row(m[0].name, m[1].name)).join('')}<p class="mut sm">Your opponent: ${t.opp.style}, rated ${t.opp.lv}.</p>${btn('tourFight', '', 'Fight', TROUND[t.rd], 'pri')}${btn('tourLeave', '', 'Withdraw')}${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.tourOpen = () => boxOk() && tourSheet();
ACT.tourJoin = () => {
  const b = bx();
  if (!boxOk() || b.tour || b.fight) return;
  if (S.stats.H < 25) return toast('Too hurt to fight. Recover first.');
  if (S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const mine = Math.round(BSK.reduce((s, [k]) => s + b.sk[k], 0) / 4),
    f = Array.from({ length: 7 }, () => newEntrant(clamp(mine + between(-14, 6), 20, 85)));
  b.tour = {
    rd: 0,
    opp: f[0],
    others: [
      [f[1], f[2]],
      [f[3], f[4]],
      [f[5], f[6]],
    ],
    hist: [],
  };
  save();
  render();
  tourSheet();
};
ACT.tourFight = () => {
  const b = bx(),
    t = b.tour;
  if (!boxOk() || !t || b.fight) return;
  if (S.stats.H < 25) return toast('Too hurt to fight. Recover first.');
  const o = Object.assign({ pos: 10, rec: '' }, t.opp, { look: lookRandom(t.opp.g) });
  b.fight = {
    o,
    rd: 1,
    ex: 0,
    me: { hp: 100, st: 100 },
    op: { hp: 100, st: 100 },
    dmg: [0, 0],
    card: [0, 0],
    log: [TROUND[t.rd] + '. The bell rings.'],
    corner: 0,
    adv: 0,
    tour: 1,
  };
  save();
  boxDraw();
};
ACT.tourLeave = () => {
  delete bx().tour;
  save();
  render();
  tourSheet('<p>You withdrew.</p>');
};
askFirst('tourLeave', () => 'Withdraw from the tournament?');
/* called by the fight when a tournament bout ends */
function tourEnd(win, ko, o, hurt) {
  const b = bx(),
    t = b.tour;
  let msg;
  win ? b.w++ : b.l++;
  if (win && ko) b.ko++;
  if (!win || !t) {
    delete b.tour;
    fx({ hap: -6 });
    msg = '<h2>Knocked out of the tournament</h2>';
  } else if (t.rd === 2) {
    delete b.tour;
    b.cups = (b.cups || 0) + 1;
    fx({ fame: 12, hap: 15, P: 2 });
    if (TPRIZE()) earn(TPRIZE());
    publish(S.name + ' wins a boxing tournament', 'home', 'good');
    msg = '<h2 class="c">🏆 Champion!</h2>' + (TPRIZE() ? '<p>Prize ' + money(TPRIZE()) + '.</p>' : '');
  } else {
    const winners = t.others.map(([x, y]) => (rnd() * (x.lv + y.lv) < x.lv ? [x, y, 1] : [x, y, 2]));
    t.hist.push([['You', o.name, 1], ...winners.map(([x, y, w]) => [x.name, y.name, w])]);
    const left = winners.map(([x, y, w]) => (w === 1 ? x : y));
    t.rd++;
    t.opp = left.shift();
    t.others = left.length === 2 ? [left] : [];
    msg = '<h2>You advance</h2>';
    fx({ H: Math.round(hurt / 2) });
  }
  logAdd(`Tournament: ${win ? 'beat' : 'lost to'} ${o.name}${ko ? ' by knockout' : ''}.`, win ? 'g' : 'b');
  save();
  render();
  sheet(
    `${msg}<p class="mut sm">Health -${hurt}.</p>${taunt(o.name, win ? 'lost' : 'won')}${btn('tourOpen', '', b.tour ? 'See the bracket' : 'Done', '', 'pri')}`,
    {
      lock: true,
    },
  );
}
