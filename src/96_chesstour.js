/* ===== chess tournaments: clocks, a rating and the CM / NM / IM / GM titles ===== */
/* [name, minutes, seconds added per move, first prize] */
const CTC = [
  ['Speed', 1, 1, 15000],
  ['Blitz', 3, 2, 30000],
  ['Rapid', 10, 5, 60000],
];
const CTITLE = [
  [2500, 'GM', 'Grandmaster'],
  [2350, 'IM', 'International Master'],
  [2150, 'NM', 'National Master'],
  [2000, 'CM', 'Candidate Master'],
];
const chRating = () => X().chR || 1800;
const chTitle = () => X().chTitle || '';
const ctLevel = r => (r < 2100 ? 0 : r < 2350 ? 1 : 2);
const ctPrize = (tc, place) => Math.round(CTC[tc][3] * ([1, 0.4, 0.2][place - 1] || 0) * (age() < 18 ? 0.1 : 1));
const ctOk = () => chessOk() && !inside() && age() >= 8;
const ctLive = () => chess() && chess().tour && !chess().over;
const chClock = s => Math.floor(Math.max(0, s) / 60) + ':' + String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0');
function ctSheet(note) {
  const t = X().ctour,
    head = `<h2>♟️ Chess tournament</h2>${note || ''}<p class="mut sm">Rating ${chRating()}${chTitle() ? ' · ' + chTitle() : ''}. Titles: CM 2000, NM 2150, IM 2350, GM 2500.</p>`;
  if (!t)
    return sheet(
      head +
        '<p>Four games against the clock. Win a point, draw half. Top three get paid.</p>' +
        CTC.map((c, i) =>
          btn('ctJoin', i + '', `${c[0]} · ${c[1]} min +${c[2]}s`, `1st prize ${money(ctPrize(i, 1))} · 1 AP`),
        ).join('') +
        btn('closeSheet', '', 'Close'),
    );
  const table = [{ name: 'You', r: chRating(), pts: t.pts }, ...t.rivals].sort((a, b) => b.pts - a.pts || b.r - a.r);
  sheet(
    `${head}<h3>${CTC[t.tc][0]} · round ${t.rd + 1} of 4</h3><ol class="stand">${table.map(p => `<li class="${p.name === 'You' ? 'me' : ''}"><span>${esc(p.name)} <small>${p.r}</small></span><b>${p.pts}</b></li>`).join('')}</ol><p class="mut sm">Next: ${esc(t.opp.name)}, rated ${t.opp.r}. Your clock only runs while the board is open.</p>${btn('ctPlay', '', ctLive() ? 'Back to your game' : 'Play round ' + (t.rd + 1), '', 'pri')}${btn('ctLeave', '', 'Withdraw')}${btn('closeSheet', '', 'Close')}`,
  );
}
function ctOpp(t) {
  const r = t.rivals[t.rd % t.rivals.length];
  return { name: r.name, r: r.r };
}
ACT.ctOpen = () => ctOk() && ctSheet();
ACT.ctJoin = i => {
  if (!ctOk() || X().ctour || !CTC[+i]) return;
  if (S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const rivals = Array.from({ length: 7 }, () => {
    const p = NAMES[C(S.loc).nm] || NAMES.en;
    return { name: pick(p[pick(['m', 'f'])]) + ' ' + pick(p.l), r: chRating() + between(-150, 120), pts: 0 };
  });
  const t = { tc: +i, rd: 0, pts: 0, rivals };
  t.opp = ctOpp(t);
  X().ctour = t;
  save();
  render();
  ctSheet();
};
ACT.ctPlay = () => {
  const t = X().ctour;
  if (!ctOk() || !t) return;
  if (ctLive()) return ACT.chResume();
  const [, min] = CTC[t.tc];
  CHGEN++;
  CHHOLD = null;
  X().chess = { fen: CH_START, lvl: ctLevel(t.opp.r), over: '', last: [], tour: 1, t: [min * 60, min * 60], inc: CTC[t.tc][2] };
  CHSEL = -1;
  CHPRO = null;
  CHBUSY = 0;
  save();
  chDraw();
};
ACT.ctLeave = () => {
  if (!X().ctour) return;
  if (ctLive()) chEnd('resign');
  delete X().ctour;
  save();
  render();
  ctSheet('<p>You withdrew.</p>');
};
askFirst('ctLeave', () => 'Withdraw? A game in progress counts as a loss.');
/* score: 1 win, 0.5 draw, 0 loss */
function ctScore(score) {
  const x = X(),
    t = x.ctour;
  if (!t) return;
  const expect = 1 / (1 + 10 ** ((t.opp.r - chRating()) / 400));
  x.chR = Math.round(chRating() + 64 * (score - expect));
  const got = CTITLE.find(k => x.chR >= k[0]);
  const had = CTITLE.find(k => k[1] === chTitle());
  if (got && (!had || got[0] > had[0])) {
    x.chTitle = got[1];
    fx({ fame: 8, hap: 10, I: 2 });
    logAdd('You earned the chess title ' + got[2] + ' (' + got[1] + ').', 'g');
    publish(S.name + ' is now a chess ' + got[2], 'home', 'good');
    toast('New title: ' + got[1] + ' ' + got[2]);
  }
  t.pts += score;
  for (const r of t.rivals) r.pts += pick([0, 0.5, 1]);
  t.rd++;
  if (t.rd < 4) {
    t.opp = ctOpp(t);
    return;
  }
  const place = 1 + t.rivals.filter(r => r.pts > t.pts).length,
    prize = ctPrize(t.tc, place);
  if (prize) earn(prize);
  if (place === 1) fx({ fame: 5, hap: 10 });
  x.ctLast = `You finished ${['1st', '2nd', '3rd'][place - 1] || place + 'th'} with ${t.pts}/4.${prize ? ' Prize ' + money(prize) + '.' : ''}`;
  logAdd(CTC[t.tc][0] + ' chess tournament. ' + x.ctLast, place <= 3 ? 'g' : 'n');
  delete x.ctour;
}
/* the clock only runs while it is your move and the board is on screen */
let CTLAST = Date.now();
setInterval(() => {
  const now = Date.now(),
    dt = (now - CTLAST) / 1000;
  CTLAST = now;
  const c = S && chess();
  if (!c || c.over || CHBUSY || document.hidden || !_sheetOpen || !$('#chbox') || !chLoad(c.fen).w) return;
  if (!c.t) {
    c.u = c.u || [0, 0];
    c.u[0] += Math.min(dt, 1);
    $('#chme').textContent = chClock(c.u[0]);
    return;
  }
  c.t[0] -= Math.min(dt, 1);
  if (c.t[0] <= 0) {
    c.t[0] = 0;
    CHSEL = -1;
    CHPRO = null;
    chEnd('flag');
    save();
    return chDraw();
  }
  $('#chme').textContent = chClock(c.t[0]);
}, 250);
