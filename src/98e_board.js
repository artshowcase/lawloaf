/* ===== challenge + leaderboard: collect all 100 feats in one life. One entry per player, their best clean life. ===== */
const GOAL = 100; // the honorary 101st is a birth lottery, not something you can do
/* Claude's two lives, played through the game's own actions; real results, listed like any player */
const CLAUDE_LIVES = [
  { name: 'Claude', country: 'Italy', age: 100, feats: 20, worth: -676829, dead: false },
  { name: 'Claude 2', country: 'Uganda', age: 40, feats: 29, worth: 1953561, dead: true },
  { name: 'Claude 3', country: 'Vanuatu', age: 103, feats: 76, worth: 3.8188e21, dead: true },
];
let BOARD = null,
  boardAt = 0,
  boardSent = '',
  boardT = 0,
  OWNER = null, // true only for the person who owns the claude.ai page
  giftAt = 0,
  SENT = {}; // owner only: when each player was last sent money
const DAY = 864e5;
const hoursLeft = id => Math.ceil((DAY - (Date.now() - (SENT[id] || 0))) / 36e5);
/* everyone on the board has a short id, taken from their claude.ai account id */
const shortId = id =>
  String(id || '')
    .slice(-6)
    .toUpperCase();
/* the page owner's default account is the dev one and is never listed; their other accounts play like anyone's */
/* every account is recorded; cheated ones and the owner's dev account show only in the owner's player panel */
const ranked = r => !r.cheat && !r.dev;
const marked = list => {
  if (OWNER === true && list.main) list.main = { ...list.main, dev: true };
  return list;
};
const boardLocal = () => {
  try {
    return JSON.parse(lsGet('civ_board') || '{}').list || {};
  } catch (e) {
    return {};
  }
};
/* one row per game account, built from its saved life; `best` remembers earlier lives */
function boardEntry(s, acct, old) {
  const feats = Object.keys(s.feats || {}).length;
  return {
    acct,
    name: s.name,
    country: s.loc,
    age: Math.floor(s.t / 12),
    feats,
    best: Math.max(feats, (old && old.best) || 0),
    worth: Math.round(s === S ? netWorth() : (s.cash || 0) - (s.debt || 0)),
    dead: !!s.dead,
    cheat: !!s.cheat,
  };
}
/* every game account ever saved on this device, not only the one being played */
function boardScan(list) {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k.startsWith('civ_') || k.endsWith('_bak') || k === KEY()) continue;
      let o;
      try {
        o = JSON.parse(localStorage.getItem(k));
      } catch (e) {
        continue;
      }
      if (o && o.stats && o.name && typeof o.t === 'number') list[k.slice(4)] = boardEntry(o, k.slice(4), list[k.slice(4)]);
    }
  } catch (e) {}
}
/* counted per life; achievements themselves are kept per account */
function lifeTick() {
  if (!S) return;
  const f = (S.feats = S.feats || {});
  if (!S.cheat) for (let i = 0; i < GOAL; i++) if (!f[i] && ACH[i][2]()) f[i] = 1;
  const list = boardLocal(),
    k = slug(ACC);
  list[k] = boardEntry(S, String(ACC), list[k]);
  lsSet('civ_board', JSON.stringify({ list }));
  boardPush();
}
function boardPush() {
  if (!DB || !cloudOK || !UID || OWNER === null) return;
  clearTimeout(boardT);
  boardT = setTimeout(async () => {
    try {
      const doc = DB.doc('board/' + UID),
        old = await doc.get(),
        list = { ...((old.exists && old.data().list) || {}), ...boardLocal() };
      boardScan(list);
      const out = JSON.stringify({ list: marked(list) });
      if (out === boardSent) return;
      await doc.set(JSON.parse(out));
      boardSent = out;
      boardAt = 0;
    } catch (e) {} // read-only visitors and offline play keep the local entry
  }, 3000);
}
async function boardLoad() {
  if (!DB || !cloudOK || Date.now() - boardAt < 20000) return;
  boardAt = Date.now();
  try {
    const q = await DB.collection('board').limit(200).get();
    BOARD = q.docs.flatMap(d => Object.values(d.data().list || {}).map(r => ({ ...r, id: d.id, me: d.id === UID })));
    if (OWNER === true) {
      const g = await DB.collection('gifts').limit(200).get();
      SENT = Object.fromEntries(g.docs.map(d => [d.id, Number(d.data().at) || 0]));
    }
    if (TAB === 'board' && !_sheetOpen) render();
  } catch (e) {}
}
/* money sent by the page owner. Recorded as received before it is paid, so it cannot be collected twice. */
async function giftCheck() {
  if (!DB || !cloudOK || !UID || !S || S.dead || Date.now() - giftAt < 30000) return;
  giftAt = Date.now();
  try {
    const g = await DB.doc('gifts/' + UID).get();
    if (!g.exists) return;
    const mine = DB.doc('data/users/' + UID + '/gift'),
      had = await mine.get(),
      due = Number(g.data().total) - ((had.exists && Number(had.data().claimed)) || 0);
    if (!(due > 0) || !S || S.dead) return;
    await mine.set({ claimed: Number(g.data().total) });
    S.cash += due;
    logAdd('A gift arrived: ' + money(due) + '.', 'g');
    toast('🎁 You were sent ' + money(due));
    save();
    render();
  } catch (e) {}
}
const GIFTS = [1e4, 1e6, 1e9];

/* owner only: everyone who has an account here, ranked or not */
function playersSheet(note = '') {
  if (OWNER !== true) return;
  const mine = marked(boardLocal());
  boardScan(mine);
  const here = Object.values(marked(mine)).map(r => ({ ...r, id: UID, me: true })),
    rows = here.concat((BOARD || []).filter(r => !r.me || !here.some(l => slug(l.acct) === slug(r.acct)))),
    ids = [...new Set(rows.map(r => r.id))];
  sheet(`<h2>🛠️ All players</h2>${note}<p class="sm mut">${rows.length} account(s), ${ids.length} player(s). Money goes to the life that player has open. One gift per player a day.</p>
  ${ids
    .map(id => {
      const accts = rows.filter(r => r.id === id),
        wait = id ? hoursLeft(id) : 0;
      return `<div class="card"><p><b>${accts[0].me ? 'You' : 'Player'}</b> <span class="mut sm">ID ${esc(shortId(id) || 'not signed in')}</span></p>${accts
        .map(r => {
          const c = C(String(r.country)),
            why = r.dev ? 'your dev account' : r.cheat ? 'used cheats' : '';
          return `<p class="sm">${c ? flag(c.iso) + ' ' : ''}<b>${esc(String(r.name).slice(0, 30))}</b> <span class="mut">account ${esc(String(r.acct).slice(0, 20))} · age ${Number(r.age) || 0} · ${money(Number(r.worth) || 0)} · ${Number(r.feats) || 0}/${GOAL}${r.dead ? ' · died' : ''}${why ? ' · not ranked: ' + why : ''}</span></p>`;
        })
        .join(
          '',
        )}${id ? `<div class="grid">${GIFTS.map(v => `<button class="btn" data-a="give" data-p="${esc(id)}|${v}" ${wait > 0 ? 'disabled' : ''}>${money(v)}<small>${wait > 0 ? 'in ' + wait + 'h' : 'send'}</small></button>`).join('')}</div>` : ''}</div>`;
    })
    .join('')}
  ${BOARD ? '' : '<p class="sm bad">Only your own device is shown. Open the claude.ai page signed in to see other players.</p>'}`);
}
ACT.playersOpen = async () => {
  if (OWNER !== true) return;
  playersSheet();
  boardAt = 0;
  await boardLoad();
  if (/All players/.test($('#sheetRoot').textContent)) playersSheet();
};
ACT.giveOpen = id => {
  if (OWNER !== true) return;
  sheet(
    `<h2>Send money</h2><p class="sm mut">To player ID ${esc(shortId(id))}. It arrives in the life they are playing.</p>${GIFTS.map(v => btn('give', id + '|' + v, 'Send ' + money(v))).join('')}${btn('closeSheet', '', 'Cancel')}`,
  );
};
ACT.give = async p => {
  const [id, v] = p.split('|');
  if (OWNER !== true || !DB || !GIFTS.includes(+v)) return;
  const panel = /All players/.test($('#sheetRoot').textContent);
  closeSheet();
  try {
    const doc = DB.doc('gifts/' + id),
      g = await doc.get(),
      old = (g.exists && g.data()) || {};
    // checked against the stored time, so a second tab or phone cannot skip the wait
    SENT[id] = Number(old.at) || 0;
    if (hoursLeft(id) > 0) toast('This player can be sent money again in ' + hoursLeft(id) + 'h.');
    else {
      SENT[id] = Date.now();
      await doc.set({ total: (Number(old.total) || 0) + +v, at: SENT[id] });
      toast('Sent ' + money(+v));
    }
    render();
    if (panel) playersSheet();
  } catch (e) {
    toast('Could not send it. Try again.');
  }
};
function boardRow(r, rank) {
  const c = C(String(r.country)),
    feats = Number(r.feats) || 0,
    best = Number(r.best) || feats,
    state = best >= GOAL ? 'complete' : r.dead ? 'died, challenge lost' : 'not complete yet';
  return `<div class="rowx${r.me ? ' me-row' : ''}"><b style="min-width:30px">${rank}</b><span style="flex:1;min-width:0">${c ? flag(c.iso) + ' ' : ''}<b>${esc(String(r.name).slice(0, 30))}</b>${r.me ? ' (you)' : ''}<small class="mut" style="display:block">${state} · age ${Number(r.age) || 0} · ${money(Number(r.worth) || 0)}${r.acct ? ' · account ' + esc(String(r.acct).slice(0, 20)) : ''}${r.id ? ' · ID ' + esc(shortId(r.id)) : ''}${best > feats ? ' · best ' + best : ''}</small>${OWNER === true && r.id && !r.me ? `<button class="btn" data-a="giveOpen" data-p="${esc(r.id)}" ${hoursLeft(r.id) > 0 ? 'disabled' : ''}>💰 Send money${hoursLeft(r.id) > 0 ? `<small>again in ${hoursLeft(r.id)}h</small>` : ''}</button>` : ''}</span><b>${feats}/${GOAL}</b></div>`;
}
VIEW.board = el => {
  lifeTick();
  boardLoad();
  let local = boardLocal();
  boardScan(local);
  local = Object.values(marked(local))
    .filter(ranked)
    .map(r => ({ ...r, id: UID, me: true }));
  const others = (BOARD || []).filter(r => ranked(r) && (!r.me || !local.some(l => slug(l.acct) === slug(r.acct))));
  const rank = r => Number(r.best) || Number(r.feats) || 0;
  const list = CLAUDE_LIVES.concat(local, others).sort((a, b) => rank(b) - rank(a) || b.age - a.age || b.worth - a.worth);
  const now = S.cheat ? null : Object.keys(S.feats || {}).length;
  el.innerHTML = `<div class="card"><h3>The 100 challenge</h3><p class="sm">Get all ${GOAL} achievements in one life. Die first and you lose.</p>${now === null ? '<p class="sm bad">This life used cheats, so it is not ranked.</p>' : meter(now, 'This life', 'good')}${UID ? `<p class="sm mut">Your player ID: <b>${esc(shortId(UID))}</b></p>` : ''}${OWNER === true ? btn('playersOpen', '', '🛠️ All players', 'every account, and send money · only you see this', 'pri') : ''}</div>
  <div class="card"><h3>Leaderboard</h3>${list.map((r, i) => boardRow(r, i + 1)).join('')}<p class="sm mut">${BOARD ? 'Everyone who has played on this page, finished or not.' : 'Other players show up on the claude.ai page when signed in.'}</p></div>`;
};
async function boardStart() {
  if (!window.claude || !DB || !cloudOK) return;
  if (OWNER === null) {
    try {
      const u = await claude.use('user');
      OWNER = !!(u && (await u.isOwner()));
    } catch (e) {
      if (OWNER === null) return;
    }
    document.body.classList.toggle('nodev', !OWNER);
    lifeTick();
    boardPush();
    if (TAB === 'board' && S && !_sheetOpen) render();
  }
  giftCheck();
}
setInterval(boardStart, 4000);
const verdictHTML = () => {
  lifeTick();
  if (S.cheat) return '';
  const n = Object.keys(S.feats || {}).length;
  return `<div class="card mt"><b>${n >= GOAL ? 'Challenge won' : 'Challenge lost'}</b><p class="sm">${n} of ${GOAL} achievements in this life.</p></div>`;
};
/*DEV*/
/* every dev and admin shortcut takes the life off the board, not just the ones that remember to say so.
   On claude.ai only the page owner may use them: hidden and blocked until the page knows who is looking. */
const DEVACT = /^(dev[A-Z]|adm[A-Z]|cheat)/;
if (window.claude) document.body.classList.add('nodev');
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-a]');
    if (!b || !DEVACT.test(b.dataset.a)) return;
    if (document.body.classList.contains('nodev')) return e.stopImmediatePropagation();
    if (S && !/Open$|^cheats$/.test(b.dataset.a)) S.cheat = true;
  },
  true,
);
/*ENDDEV*/
MONTH_HOOKS.push(lifeTick);
document.addEventListener('click', lifeTick);
