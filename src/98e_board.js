/* ===== challenge + leaderboard: collect all 100 feats in one life. One entry per player, their best clean life. ===== */
const GOAL = 100; // the honorary 101st is a birth lottery, not something you can do
const CLAUDE_RUN = { name: 'Claude (bot run)', country: 'Italy', age: 100, feats: 20, worth: -676829, dead: false };
let BOARD = null,
  boardAt = 0,
  boardSent = '',
  boardMineRead = false,
  boardT = 0;
const boardLocal = () => {
  try {
    return JSON.parse(lsGet('ll2_board') || 'null');
  } catch (e) {
    return null;
  }
};
const better = (a, b) => !b || a.feats > b.feats || (a.feats === b.feats && a.age >= b.age);
/* counted per life; achievements themselves are kept per account */
function lifeTick() {
  if (!S || S.cheat) return;
  const f = (S.feats = S.feats || {});
  for (let i = 0; i < GOAL; i++) if (!f[i] && ACH[i][2]()) f[i] = 1;
  const e = {
    name: S.name,
    country: S.loc,
    age: age(),
    feats: Object.keys(f).length,
    worth: Math.round(netWorth()),
    dead: !!S.dead,
  };
  if (better(e, boardLocal())) lsSet('ll2_board', JSON.stringify(e));
  boardPush();
}
function boardPush() {
  if (!DB || !cloudOK || !UID) return;
  clearTimeout(boardT);
  boardT = setTimeout(async () => {
    try {
      const doc = DB.doc('board/' + UID);
      if (!boardMineRead) {
        const old = await doc.get(); // a better life from another device wins
        boardMineRead = true;
        if (old.exists && !better(boardLocal(), old.data())) lsSet('ll2_board', JSON.stringify(old.data()));
      }
      const mine = lsGet('ll2_board');
      if (!mine || mine === boardSent) return;
      await doc.set(JSON.parse(mine));
      boardSent = mine;
      boardAt = 0;
    } catch (e) {} // read-only visitors and offline play keep the local entry
  }, 3000);
}
async function boardLoad() {
  if (!DB || !cloudOK || Date.now() - boardAt < 20000) return;
  boardAt = Date.now();
  try {
    const q = await DB.collection('board').orderBy('feats', 'desc').limit(100).get();
    BOARD = q.docs.map(d => ({ ...d.data(), me: d.id === UID }));
    if (TAB === 'board' && !_sheetOpen) render();
  } catch (e) {}
}
function boardRow(r, rank) {
  const c = C(String(r.country));
  return `<div class="rowx${r.me ? ' me-row' : ''}"><b style="min-width:30px">${rank}</b><span style="flex:1;min-width:0">${c ? flag(c.iso) + ' ' : ''}<b>${esc(String(r.name).slice(0, 30))}</b>${r.me ? ' (you)' : ''}<small class="mut" style="display:block">age ${Number(r.age) || 0}${r.dead ? ' · died' : ''} · ${money(Number(r.worth) || 0)}</small></span><b>${Number(r.feats) || 0}/${GOAL}</b></div>`;
}
VIEW.board = el => {
  lifeTick();
  boardLoad();
  const mine = boardLocal();
  const list = (BOARD && BOARD.slice()) || [];
  if (mine && !list.some(r => r.me)) list.push({ ...mine, me: true });
  list.sort((a, b) => b.feats - a.feats || b.age - a.age || b.worth - a.worth);
  const now = S.cheat ? null : Object.keys(S.feats || {}).length;
  el.innerHTML = `<div class="card"><h3>The 100 challenge</h3><p class="sm">Get all ${GOAL} achievements in one life. Die first and you lose.</p>${now === null ? '<p class="sm bad">This life used cheats, so it is not ranked.</p>' : meter(now, 'This life', 'good')}</div>
  <div class="card"><h3>Leaderboard</h3>${list.map((r, i) => boardRow(r, i + 1)).join('') || '<p class="sm mut">No ranked players yet.</p>'}<p class="sm mut">${BOARD ? 'Every player’s best life.' : 'Only this device here. The shared board works on the claude.ai page when signed in.'}</p></div>
  <div class="card"><h3>For comparison</h3>${boardRow(CLAUDE_RUN, '🤖')}<p class="sm mut">Not a player: Claude’s automated test life, played with the normal buttons.</p></div>`;
};
const verdictHTML = () => {
  lifeTick();
  if (S.cheat) return '';
  const n = Object.keys(S.feats || {}).length;
  return `<div class="card mt"><b>${n >= GOAL ? 'Challenge won' : 'Challenge lost'}</b><p class="sm">${n} of ${GOAL} achievements in this life.</p></div>`;
};
/*DEV*/
/* every dev and admin shortcut takes the life off the board, not just the ones that remember to say so */
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-a]');
    if (S && b && /^(dev(Cash|Age|Pres|Bar|Crisis)|adm[A-Z]|cheat[A-Z])/.test(b.dataset.a)) S.cheat = true;
  },
  true,
);
/*ENDDEV*/
MONTH_HOOKS.push(lifeTick);
document.addEventListener('click', lifeTick);
