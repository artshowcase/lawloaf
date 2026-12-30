/* ===== chess: full rules (castling, en passant, promotion, mate, stalemate, draws) against the computer ===== */
const CH_START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0';
function chLoad(fen) {
  const [rows, turn, castle, ep, half] = fen.split(' '),
    b = [];
  for (const ch of rows.replace(/\//g, ''))
    if (+ch) for (let i = 0; i < +ch; i++) b.push('');
    else b.push(ch);
  return { b, w: turn === 'w', c: castle === '-' ? '' : castle, ep: ep === '-' ? -1 : chSq(ep), half: +half || 0 };
}
const chSq = s => (8 - +s[1]) * 8 + (s.charCodeAt(0) - 97);
const chName = i => 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8));
const isW = p => p !== '' && p < 'a';
const own = (p, w) => p !== '' && isW(p) === w;
const RAYS = {
  n: [
    [1, 2],
    [2, 1],
    [2, -1],
    [1, -2],
    [-1, -2],
    [-2, -1],
    [-2, 1],
    [-1, 2],
  ],
  b: [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  r: [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
};
RAYS.q = RAYS.k = RAYS.b.concat(RAYS.r);
/* is square i attacked by the side `byW` */
function chAttacked(b, i, byW) {
  const r = i >> 3,
    f = i & 7,
    at = (dr, df) => {
      const y = r + dr,
        x = f + df;
      return y < 0 || y > 7 || x < 0 || x > 7 ? null : b[y * 8 + x];
    },
    is = (p, k) => p === (byW ? k.toUpperCase() : k);
  const pr = byW ? 1 : -1;
  if (is(at(pr, -1), 'p') || is(at(pr, 1), 'p')) return true;
  for (const [dr, df] of RAYS.n) if (is(at(dr, df), 'n')) return true;
  for (const [dr, df] of RAYS.k) if (is(at(dr, df), 'k')) return true;
  for (const kind of ['b', 'r'])
    for (const [dr, df] of RAYS[kind])
      for (let n = 1; ; n++) {
        const p = at(dr * n, df * n);
        if (p === null) break;
        if (p === '') continue;
        if (is(p, kind) || is(p, 'q')) return true;
        break;
      }
  return false;
}
const chCheck = (g, w) => chAttacked(g.b, g.b.indexOf(w ? 'K' : 'k'), !w);
function chPseudo(g) {
  const { b, w } = g,
    out = [],
    add = (from, to, x) => out.push(Object.assign({ from, to }, x));
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!own(p, w)) continue;
    const k = p.toLowerCase(),
      r = i >> 3,
      f = i & 7;
    if (k === 'p') {
      const d = w ? -1 : 1,
        push = (to, x) => {
          if (to >> 3 === 0 || to >> 3 === 7) for (const pro of 'qrbn') add(i, to, Object.assign({ pro }, x));
          else add(i, to, x);
        },
        one = i + d * 8;
      if (b[one] === '') {
        push(one);
        if (r === (w ? 6 : 1) && b[one + d * 8] === '') add(i, one + d * 8, { dbl: one });
      }
      for (const df of [-1, 1]) {
        if (f + df < 0 || f + df > 7) continue;
        const to = one + df;
        if (b[to] !== '' && isW(b[to]) !== w) push(to);
        else if (to === g.ep) add(i, to, { enp: i + df });
      }
      continue;
    }
    for (const [dr, df] of RAYS[k])
      for (let n = 1; n < 8; n++) {
        const y = r + dr * n,
          x = f + df * n;
        if (y < 0 || y > 7 || x < 0 || x > 7) break;
        const to = y * 8 + x;
        if (own(b[to], w)) break;
        add(i, to);
        if (b[to] !== '' || k === 'n' || k === 'k') break;
      }
    if (k === 'k' && i === (w ? 60 : 4) && !chAttacked(b, i, !w)) {
      const rook = w ? 'R' : 'r';
      if (g.c.includes(w ? 'K' : 'k') && b[i + 1] === '' && b[i + 2] === '' && b[i + 3] === rook && !chAttacked(b, i + 1, !w))
        add(i, i + 2, { castle: [i + 3, i + 1] });
      if (
        g.c.includes(w ? 'Q' : 'q') &&
        b[i - 1] === '' &&
        b[i - 2] === '' &&
        b[i - 3] === '' &&
        b[i - 4] === rook &&
        !chAttacked(b, i - 1, !w)
      )
        add(i, i - 2, { castle: [i - 4, i - 1] });
    }
  }
  return out;
}
const CR_SQ = { 0: 'q', 4: 'kq', 7: 'k', 56: 'Q', 60: 'KQ', 63: 'K' };
/* returns a new position; the old one is untouched */
function chMake(g, m) {
  const b = g.b.slice(),
    p = b[m.from],
    cap = b[m.to] !== '' || m.enp !== undefined;
  b[m.to] = m.pro ? (g.w ? m.pro.toUpperCase() : m.pro) : p;
  b[m.from] = '';
  if (m.enp !== undefined) b[m.enp] = '';
  if (m.castle) {
    b[m.castle[1]] = b[m.castle[0]];
    b[m.castle[0]] = '';
  }
  let c = g.c;
  for (const s of [m.from, m.to]) for (const ch of CR_SQ[s] || '') c = c.replace(ch, '');
  return { b, w: !g.w, c, ep: m.dbl === undefined ? -1 : m.dbl, half: cap || p.toLowerCase() === 'p' ? 0 : g.half + 1 };
}
const chMoves = g => chPseudo(g).filter(m => !chCheck(chMake(g, m), g.w));
const chPerft = (g, d) => (d ? chMoves(g).reduce((s, m) => s + chPerft(chMake(g, m), d - 1), 0) : 1);
function chResult(g) {
  if (!chMoves(g).length) return chCheck(g, g.w) ? (g.w ? 'black' : 'white') : 'stalemate';
  if (g.half >= 100) return 'fifty';
  const left = g.b.filter(p => p && p.toLowerCase() !== 'k');
  return !left.length || (left.length === 1 && /[bn]/i.test(left[0])) ? 'material' : '';
}
/* ---- the computer ---- */
const CHVAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
function chScore(g) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = g.b[i];
    if (!p) continue;
    const k = p.toLowerCase(),
      centre = 6 - Math.abs(3.5 - (i & 7)) - Math.abs(3.5 - (i >> 3)),
      ahead = k === 'p' ? (isW(p) ? 6 - (i >> 3) : (i >> 3) - 1) * 6 : 0,
      v = CHVAL[k] + (k === 'k' ? -centre * 4 : centre * (k === 'n' || k === 'p' ? 5 : 2)) + ahead;
    s += isW(p) ? v : -v;
  }
  return g.w ? s : -s;
}
const chOrder = (g, l) =>
  l.sort((a, b) => (g.b[b.to] ? CHVAL[g.b[b.to].toLowerCase()] : 0) - (g.b[a.to] ? CHVAL[g.b[a.to].toLowerCase()] : 0));
function chSearch(g, d, a, b) {
  if (!d) {
    /* look one capture further so it does not hang pieces at the horizon */
    let best = chScore(g);
    if (best >= b) return best;
    for (const m of chOrder(
      g,
      chPseudo(g).filter(m => g.b[m.to]),
    )) {
      const n = chMake(g, m);
      if (chCheck(n, g.w)) continue;
      best = Math.max(best, -chScore(n));
      if (best >= b) break;
    }
    return best;
  }
  const l = chMoves(g);
  if (!l.length) return chCheck(g, g.w) ? -1e6 - d : 0;
  for (const m of chOrder(g, l)) {
    a = Math.max(a, -chSearch(chMake(g, m), d - 1, -b, -a));
    if (a >= b) break;
  }
  return a;
}
function chBest(g, lvl) {
  const l = chOrder(g, chMoves(g));
  let best = null,
    top = -Infinity;
  for (const m of l) {
    const v = -chSearch(chMake(g, m), lvl, -Infinity, Infinity) + rnd() * (lvl ? 12 : 250);
    if (v > top) {
      top = v;
      best = m;
    }
  }
  return best;
}
/* ---- the board ---- */
const CHG = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const CHN = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const CHLVL = ['Beginner', 'Casual', 'Club', 'Expert', 'Master', 'Stockfish 19'];
const CHELO = [500, 900, 1400, 1900, 2400, 3200];
let CHSEL = -1,
  CHPRO = null,
  CHBUSY = 0,
  CHPLY = null /* move being looked at; null is the live position */,
  CHREV = null /* the finished game's analysis */,
  CHHINT = null;
const chess = () => X().chess;
const chElo = c => c.elo || [700, 1300, 1900][c.lvl] || 900;
let chHintOn = () => false,
  chDevBar = () => ''; /* the dev panel replaces these */
/* every position of the game, oldest first */
function chReplay(c) {
  const out = [{ g: chLoad(c.start || (c.moves ? CH_START : c.fen)) }];
  for (const u of c.moves || []) {
    const g = out[out.length - 1].g,
      m = sfMove(g, u);
    if (!m) break;
    out.push({ g: chMake(g, m), m, san: chSan(g, m) });
  }
  return out;
}
function chSan(g, m) {
  const p = g.b[m.from].toLowerCase(),
    after = chMake(g, m),
    mark = chCheck(after, after.w) ? (chMoves(after).length ? '+' : '#') : '';
  if (m.castle) return (m.to > m.from ? 'O-O' : 'O-O-O') + mark;
  const twins = chMoves(g).filter(o => o.to === m.to && o.from !== m.from && g.b[o.from] === g.b[m.from]),
    take = g.b[m.to] || m.enp !== undefined,
    who =
      p === 'p'
        ? take
          ? chName(m.from)[0]
          : ''
        : p.toUpperCase() +
          (!twins.length ? '' : twins.every(o => (o.from & 7) !== (m.from & 7)) ? chName(m.from)[0] : chName(m.from)[1]);
  return who + (take ? 'x' : '') + chName(m.to) + (m.pro ? '=' + m.pro.toUpperCase() : '') + mark;
}
function chessMenu() {
  const c = chess(),
    tile = (act, icon, title, sub) =>
      `<button class="chtile" data-a="${act}"><i>${icon}\uFE0E</i><span><b>${title}</b><small>${sub}</small></span></button>`;
  sheet(
    `<div data-page="lobby" class="hall${chEnter('lobby')}"><div class="hallsign"><h2>♞\uFE0E Chess</h2><small>Rating ${chRating()}${chTitle() ? ' · ' + chTitle() : ''} · ${X().chW || 0} won · ${X().chL || 0} lost · ${X().chD || 0} drawn</small></div>${c && !c.over ? btn('chResume', '', 'Resume your game', (c.opp || CHLVL[c.lvl]) + ' · ' + chElo(c), 'pri') : ''}${c && c.over && c.moves?.length ? btn('chResume', '', 'Review your last game') : ''}${tile('hall', '♚', 'Classical · The Chess Hall', 'sit across from regulars, talk or just play')}${ctOk() ? tile('ctDesk', '♛', 'World Championships', 'fast, blitz, rapid and classical') : ''}<h3>Quick game against Stockfish 19</h3><div class="grid">${CHLVL.map((n, i) => btn('chNew', i + '', n, 'Elo ' + CHELO[i])).join('')}</div>${btn('closeSheet', '', 'Close')}</div>`,
  );
}
/* pieces a side has taken */
function chTaken(g, white) {
  const left = g.b.filter(p => p && isW(p) !== white).map(p => p.toLowerCase());
  return [...'qrbnp']
    .map(k => {
      const n = { p: 8, n: 2, b: 2, r: 2, q: 1 }[k] - left.filter(p => p === k).length;
      return n > 0 ? (CHG[k] + '\uFE0E').repeat(n) : '';
    })
    .join('');
}
const chWho = (name, elo, taken) =>
  `<div class="chwho"><i>${esc(name).slice(0, 1)}</i><b>${esc(name)}</b><small>${elo}</small><span>${taken}</span></div>`;
/* an arrow on the board for a move written like e2e4 */
function chArrow(u) {
  if (!u || u.length < 4) return '';
  const at = s => [(chSq(s) % 8) + 0.5, Math.floor(chSq(s) / 8) + 0.5],
    [x1, y1] = at(u.slice(0, 2)),
    [x2, y2] = at(u.slice(2, 4)),
    a = Math.atan2(y2 - y1, x2 - x1),
    pt = (d, t) => (x2 - Math.cos(a + t) * d).toFixed(2) + ' ' + (y2 - Math.sin(a + t) * d).toFixed(2);
  return `<svg class="charrow" viewBox="0 0 8 8" aria-label="Best move ${u.slice(0, 2)} to ${u.slice(2, 4)}"><path d="M${x1} ${y1}L${pt(0.3, 0)}" stroke="#15803d" stroke-width=".18" stroke-linecap="round"/><path d="M${x2} ${y2}L${pt(0.5, 0.55)}L${pt(0.5, -0.55)}Z" fill="#15803d"/></svg>`;
}
const chPawns = e =>
  e.mate === 0
    ? e.w > 0
      ? '1-0'
      : '0-1'
    : e.mate !== undefined
      ? (e.w > 0 ? '+' : '−') + 'M' + Math.abs(e.mate)
      : (e.w > 0 ? '+' : '') + (e.w / 100).toFixed(1);
const chBar = e =>
  `<div class="chbar" aria-label="Evaluation ${chPawns(e)}"><i style="width:${clamp(50 + e.w / 16, 3, 97)}%"></i><span>${chPawns(e)}</span></div>`;
function chDraw() {
  const c = chess();
  if (!c) return chessMenu();
  const line = chReplay(c),
    ply = CHPLY === null ? line.length - 1 : clamp(CHPLY, 0, line.length - 1),
    live = ply === line.length - 1,
    g = live ? chLoad(c.fen) : line[ply].g,
    legal = c.over || !live ? [] : chMoves(g),
    targets = new Set(legal.filter(m => m.from === CHSEL).map(m => m.to)),
    check = chCheck(g, g.w) ? g.b.indexOf(g.w ? 'K' : 'k') : -1,
    last = live ? c.last || [] : line[ply].m ? [line[ply].m.from, line[ply].m.to] : [],
    rev = c.over && CHREV && CHREV.id === c.moves?.join() ? CHREV : null,
    hint = !c.over && live && g.w && !CHBUSY && chHintOn();
  const cells = g.b
    .map((p, i) => {
      const cls = [
        ((i >> 3) + (i & 7)) % 2 ? 'dk' : 'lt',
        i === CHSEL ? 'sel' : '',
        targets.has(i) ? (p ? 'take' : 'dot') : '',
        i === check ? 'chk' : '',
        last.includes(i) ? 'last' : '',
        last.includes(i) && rev && ply ? 'mk mk-' + rev.notes[ply - 1].k : '',
      ].join(' ');
      const coord =
        (i % 8 === 0 ? `<em class="rk">${8 - (i >> 3)}</em>` : '') + (i >= 56 ? `<em class="fl">${'abcdefgh'[i % 8]}</em>` : '');
      const badge =
        rev && ply && i === line[ply].m?.to ? `<u class="bdg mk-${rev.notes[ply - 1].k}">${rev.notes[ply - 1].badge}</u>` : '';
      return `<button class="${cls}" data-a="chTap" data-p="${i}" aria-label="${chName(i)} ${p ? (isW(p) ? 'white ' : 'black ') + CHN[p.toLowerCase()] : 'empty'}${targets.has(i) ? ', can move here' : ''}">${coord}${p ? `<span class="${isW(p) ? 'wp' : 'bp'}">${CHG[p.toLowerCase()]}\uFE0E</span>` : ''}${badge}</button>`;
    })
    .join('');
  if (hint && CHHINT?.fen !== c.fen) {
    const fen = (CHHINT = { fen: c.fen }).fen;
    sfSearch(fen, { ms: 700 }).then(r => {
      if (!r || CHHINT?.fen !== fen) return;
      Object.assign(CHHINT, { best: r.best, mate: r.mate, w: r.mate !== undefined ? Math.sign(r.mate) * 10000 : r.cp });
      if ($('#chbox') && !CHBUSY && !CHDRAG) chDraw();
    });
  }
  const note = rev && ply ? rev.notes[ply - 1] : null,
    say = !live
      ? `Move ${Math.ceil(ply / 2)} of ${Math.ceil((line.length - 1) / 2)}${note ? ` · ${line[ply].san} — ${note.tag}` : ''}`
      : c.over || (CHBUSY ? 'Thinking…' : check >= 0 ? 'Check! Your move.' : 'Your move. Tap or drag.');
  const shown = rev ? rev.evals[ply] : hint && CHHINT?.best ? CHHINT : null,
    best = rev ? (ply ? rev.evals[ply - 1].best : '') : shown?.best;
  const longest = Math.max(0, ...(c.spent || [])),
    mark = rev && ply ? rev.notes[ply - 1] : null;
  const list = line
    .slice(1)
    .map(
      (p, i) =>
        `${i % 2 ? '' : `<i>${i / 2 + 1}.</i>`}<button class="${i + 1 === ply ? 'on' : ''} ${rev ? 'q-' + rev.notes[i].k : ''}" data-a="chView" data-p="${i + 1}">${p.san}${rev ? rev.notes[i].sym : ''}${Number.isFinite(c.spent?.[i]) ? `<small class="${c.spent[i] >= 10 && c.spent[i] === longest ? 'long' : ''}">${chSecs(c.spent[i])}</small>` : ''}</button>`,
    )
    .join('');
  const nav = (to, sym, label) => `<button class="btn" data-a="chView" data-p="${to}" aria-label="${label}">${sym}</button>`;
  const html = `<div id="chbox">${chWho(c.opp || CHLVL[c.lvl], chElo(c), chTaken(g, false))}<p class="chsay" role="status">${esc(say)}</p>${c.over && live ? `<div class="chresult">${c.taunt || ''}</div>` : ''}${shown ? chBar(shown) : ''}<div class="chwrap"><div class="chess">${cells}</div>${chArrow(best)}</div>${chWho('You', chRating(), chTaken(g, true))}${rev ? chCoach(line, ply, rev) : ''}<div class="chmoves">${list || '<span class="mut sm">No moves yet</span>'}</div><div class="chnav">${nav(0, '«', 'First position')}${nav(Math.max(0, ply - 1), '‹', 'Back one move')}${nav(ply + 1, '›', 'Forward one move')}${nav(999, '»', 'Latest position')}</div>${chClockHTML(c, CHHOLD ? CHHOLD.side : g.w ? 0 : 1)}${
    CHPRO
      ? `<p>Promote to:</p><div class="grid">${[...'qrbn'].map(k => btn('chPro', k, CHG[k] + '\uFE0E ' + CHN[k])).join('')}</div>`
      : ''
  }${rev ? `<p class="sm">Accuracy ${rev.acc}% · ${rev.count.blunder || 0} blunders · ${rev.count.mistake || 0} mistakes · ${rev.count.inacc || 0} inaccuracies. The green arrow is the best move.</p>` : ''}${c.over && !rev && c.moves?.length ? btn('chReview', '', 'Game review', 'Stockfish 19 checks every move', 'pri') : ''}${!c.over && live && g.w ? chDevBar() : ''}${c.over ? (c.tour ? btn('ctOpen', '', X().ctour ? 'Standings and next round' : 'See the result', '', 'pri') : c.hall !== undefined ? btn('hallSit', c.hall + '', 'Back to the table', '', 'pri') : btn('chMenu', '', 'Play again', '', 'pri')) : btn('chQuit', '', 'Resign')}${btn('closeSheet', '', c.over ? 'Close' : 'Close (game is kept)')}<p class="mut sm">${SFDEAD ? 'Stockfish cannot run in this viewer, so a simple engine is playing.' : 'Engine: Stockfish 19 (GPLv3)'}</p></div>`;
  const box = $('#chbox');
  if (box) box.outerHTML = html;
  else sheet(html);
  const strip = $('.chmoves'),
    on = strip?.querySelector('.on');
  if (on) strip.scrollLeft = on.offsetLeft - strip.offsetLeft - strip.clientWidth / 2;
}
/* [words, mark in the move list, badge on the board] */
const CHCLASS = {
  brilliant: ['brilliant move', '!!', '!!'],
  tricky: ['tricky move', '!', '!'],
  best: ['best move', ' \u2605', '\u2605'],
  good: ['good', '', '\u2713'],
  inacc: ['inaccuracy', '?!', '?!'],
  mistake: ['mistake', '?', '?'],
  blunder: ['blunder', '??', '??'],
};
/* brilliant: a sound sacrifice of a piece, in a game that was not already decided */
function chBrilliant(g, m, loss, had, has) {
  const kind = g.b[m.from].toLowerCase(),
    after = chMake(g, m),
    victim = g.b[m.to] ? CHVAL[g.b[m.to].toLowerCase()] : 0;
  if (loss > 35 || has < -100 || had > 600 || CHVAL[kind] < 300 || victim >= CHVAL[kind] - 50) return false;
  const takers = chPseudo(after).filter(o => o.to === m.to);
  return (
    takers.some(o => CHVAL[after.b[o.from].toLowerCase()] < CHVAL[kind]) || (takers.length > 0 && !chAttacked(after.b, m.to, g.w))
  );
}
const chSecs = s => (s < 60 ? s + 's' : Math.floor(s / 60) + 'm' + String(s % 60).padStart(2, '0'));
async function chAnalyse(c, onStep = () => true) {
  const line = chReplay(c),
    evals = [];
  for (const { g } of line) {
    if (!onStep(evals.length + 1, line.length)) return null;
    const over = !chMoves(g).length,
      r = over ? null : await sfSearch(chFen(g), { depth: 11 });
    if (!over && !r) return null;
    const mate = over ? (chCheck(g, g.w) ? 0 : undefined) : r.mate,
      v = over ? (chCheck(g, g.w) ? -10000 : 0) : mate !== undefined ? Math.sign(mate) * 10000 : r.cp;
    evals.push({ w: g.w ? v : -v, mate, best: r?.best, pv: r?.pv });
  }
  const notes = [],
    count = {};
  let acc = 0,
    mine = 0;
  for (let i = 1; i < line.length; i++) {
    const before = line[i - 1].g,
      white = before.w,
      mover = e => clamp(white ? e.w : -e.w, -1000, 1000),
      loss = Math.max(0, mover(evals[i - 1]) - mover(evals[i])),
      m = line[i].m,
      isBest = sfUci(m) === evals[i - 1].best;
    /* tricky: past the opening, the best move where the quick-glance move (depth 2) is clearly worse */
    let tricky = false;
    if (isBest && i > 12 && chMoves(before).length > 3 && !chFacts(before, m, line[i - 1].m).obvious) {
      const glance = await sfSearch(chFen(before), { depth: 2 });
      const other = glance && glance.best !== evals[i - 1].best && sfMove(before, glance.best);
      if (other) {
        const after = chMake(before, other),
          r = chMoves(after).length ? await sfSearch(chFen(after), { depth: 9 }) : null;
        /* r is scored for the opponent, who moves next */
        if (r) tricky = mover(evals[i - 1]) + clamp(r.mate !== undefined ? Math.sign(r.mate) * 10000 : r.cp, -1000, 1000) >= 80;
      }
    }
    const k = chBrilliant(before, m, loss, mover(evals[i - 1]), mover(evals[i]))
        ? 'brilliant'
        : tricky
          ? 'tricky'
          : isBest
            ? 'best'
            : loss < 50
              ? 'good'
              : loss < 120
                ? 'inacc'
                : loss < 280
                  ? 'mistake'
                  : 'blunder',
      [tag, sym, badge] = CHCLASS[k];
    notes.push({ k, tag, sym, badge });
    if (white) {
      count[k] = (count[k] || 0) + 1;
      acc += 100 * Math.exp(-loss / 250);
      mine++;
    }
  }
  return { id: c.moves.join(), evals, notes, count, acc: mine ? Math.round(acc / mine) : 0 };
}
/* ---- dragging a piece, like any chess app; a plain tap still goes through chTap ---- */
let CHDRAG = null,
  CHDROPPED = 0;
const chCellAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('.chess button[data-a="chTap"]');
document.addEventListener('pointerdown', e => {
  const b = e.target.closest?.('.chess button[data-a="chTap"]'),
    c = b && chess();
  CHDROPPED = 0;
  if (!c || c.over || CHBUSY || CHPLY !== null) return;
  const g = chLoad(c.fen),
    from = +b.dataset.p;
  if (!g.w || !own(g.b[from], true)) return;
  CHDRAG = { from, x: e.clientX, y: e.clientY, el: b, ghost: null };
});
document.addEventListener('pointermove', e => {
  const d = CHDRAG;
  if (!d) return;
  if (!d.ghost) {
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
    const span = d.el.querySelector('span');
    if (!span) return void (CHDRAG = null);
    d.ghost = document.createElement('div');
    d.ghost.className = 'chghost chess';
    d.ghost.innerHTML = span.outerHTML;
    d.ghost.style.fontSize = d.el.offsetWidth * 1.15 + 'px';
    document.body.appendChild(d.ghost);
    span.style.opacity = '.3';
    const moves = chMoves(chLoad(chess().fen)).filter(m => m.from === d.from);
    for (const cell of d.el.parentElement.children) {
      cell.classList.remove('sel', 'dot', 'take');
      const i = +cell.dataset.p;
      if (moves.some(m => m.to === i)) cell.classList.add(cell.querySelector('span') ? 'take' : 'dot');
    }
    d.el.classList.add('sel');
  }
  d.ghost.style.left = e.clientX + 'px';
  d.ghost.style.top = e.clientY + 'px';
});
function chDrop(from, to) {
  const c = chess();
  CHSEL = from;
  CHPRO = null;
  const ms = chMoves(chLoad(c.fen)).filter(m => m.from === from && m.to === to);
  if (ms.length > 1) {
    CHPRO = ms;
    return chDraw();
  }
  CHSEL = -1;
  if (ms.length) return chTurn(ms[0], chReply, true);
  chDraw();
}
document.addEventListener('pointerup', e => {
  const d = CHDRAG;
  CHDRAG = null;
  if (!d?.ghost) return;
  d.ghost.remove();
  CHDROPPED = Date.now();
  const to = chCellAt(e.clientX, e.clientY - 4);
  chDrop(d.from, to ? +to.dataset.p : -1);
});
document.addEventListener('pointercancel', () => {
  CHDRAG?.ghost?.remove();
  if (CHDRAG?.ghost && $('#chbox')) chDraw();
  CHDRAG = null;
});
function chEnd(res) {
  const c = chess(),
    x = X(),
    draw = !['white', 'black', 'resign', 'flag', 'oflag'].includes(res),
    won = res === 'white' || res === 'oflag',
    lvl = c.lvl ?? Math.floor(chElo(c) / 700);
  c.over =
    res === 'flag'
      ? 'Your time ran out.'
      : res === 'oflag'
        ? 'Their time ran out. You win!'
        : res === 'white'
          ? 'Checkmate. You win!'
          : res === 'black'
            ? 'Checkmate. You lose.'
            : {
                stalemate: 'Stalemate. A draw.',
                fifty: 'Fifty quiet moves. A draw.',
                material: 'Not enough pieces to mate. A draw.',
                threefold: 'Same position three times. A draw.',
                resign: 'You resigned.',
              }[res];
  const k = won ? 'chW' : draw ? 'chD' : 'chL';
  if (!draw) c.taunt = taunt(c.opp || (c.tour && X().ctour?.opp.name) || CHLVL[c.lvl] + ' bot', won ? 'lost' : 'won');
  x[k] = (x[k] || 0) + 1;
  if (c.tour) {
    ctScore(won ? 1 : draw ? 0.5 : 0);
    if (!x.ctour && x.ctLast) c.over += ' ' + x.ctLast;
    return;
  }
  if (c.hall !== undefined) c.over += hallScore(c, won ? 1 : draw ? 0.5 : 0);
  /* one reward a year, so replaying cannot farm talents */
  if (res === 'white' && x.chPaid !== age()) {
    x.chPaid = age();
    fx({ I: Math.min(4, 1 + lvl), hap: 5, fame: Math.min(3, lvl) });
    logAdd('You won a game of chess against a ' + chElo(c) + ' player.', 'g');
  } else if (!draw) fx({ hap: -1 });
}
function chPlay(m) {
  const c = chess(),
    g = chMake(chLoad(c.fen), m);
  if (!c.moves) Object.assign(c, { start: c.fen, moves: [] });
  c.moves.push(sfUci(m));
  /* seconds each move took */
  (c.spent || (c.spent = []))[c.moves.length - 1] = c.at > 0 ? Math.round((Date.now() - c.at) / 1000) : 0;
  c.at = Date.now();
  c.fen = chFen(g);
  c.last = [m.from, m.to];
  const same = f => f.split(' ').slice(0, 4).join(' ');
  let res = chResult(g) || (chReplay(c).filter(p => same(chFen(p.g)) === same(c.fen)).length >= 3 ? 'threefold' : '');
  /* casual games: note the computer's thinking time on its side of the clock */
  if (!c.t && c.u && g.w) c.u[1] += 1 + rnd() * 4;
  if (c.t) {
    const mover = g.w ? 1 : 0;
    /* the computer answers instantly, so charge it a believable think */
    if (mover) c.t[1] -= (c.t[1] + 20) * (0.01 + rnd() * 0.04);
    if (!res && c.t[1] <= 0) res = 'oflag';
    else c.t[mover] += c.inc;
    c.t[1] = Math.max(0, c.t[1]);
  }
  if (res) chEnd(res);
  save();
  return !res;
}
function chFen(g) {
  let rows = '';
  for (let r = 0; r < 8; r++) {
    let n = 0;
    for (let f = 0; f < 8; f++) {
      const p = g.b[r * 8 + f];
      if (!p) n++;
      else {
        rows += (n || '') + p;
        n = 0;
      }
    }
    rows += (n || '') + (r < 7 ? '/' : '');
  }
  return [rows, g.w ? 'w' : 'b', g.c || '-', g.ep < 0 ? '-' : chName(g.ep), g.half].join(' ');
}
function chReply() {
  CHBUSY = 1;
  chDraw();
  const gen = CHGEN,
    c = chess();
  Promise.all([sfPlay(c.fen, c.play || chElo(c)), new Promise(r => setTimeout(r, 300))]).then(([m]) => {
    if (gen !== CHGEN) return;
    CHBUSY = 0;
    if (!S || chess() !== c || c.over || !$('#chbox')) return;
    if (!chLoad(c.fen).w && m) chTurn(m);
  });
}
/* a new game, whatever the opponent */
function chStart(o) {
  X().chess = { fen: CH_START, over: '', last: [], moves: [], at: Date.now(), ...o };
  CHSEL = -1;
  CHPRO = null;
  CHPLY = null;
  CHREV = null;
  CHBUSY = 0;
  CHGEN++;
  CHHOLD = null;
  save();
  chDraw();
  $('#chbox .chess')?.classList.add('deal');
  chVersus(X().chess);
}
/* a game that cannot just be thrown away */
const chHeld = () =>
  ctLive()
    ? 'Finish your tournament game first'
    : chess() && !chess().over && chess().stake
      ? 'Finish your money game first'
      : '';
const chessOk = () => !S.ended && age() >= 6;
ACT.chess = () => chessOk() && chessMenu();
ACT.chMenu = () => chessMenu();
ACT.chNew = l => {
  if (!chessOk() || !CHELO[+l]) return;
  if (chHeld()) return toast(chHeld());
  chStart({ lvl: +l, elo: CHELO[+l] });
};
ACT.chResume = () => {
  const c = chess();
  if (!c) return chessMenu();
  CHSEL = -1;
  CHPRO = null;
  CHPLY = null;
  CHBUSY = 0;
  CHGEN++;
  CHHOLD = null;
  if (!c.over) c.at = Date.now();
  if (!c.over && !chLoad(c.fen).w) return chReply();
  chDraw();
};
ACT.chTap = i => {
  const c = chess();
  if (!c || c.over || CHBUSY || CHPLY !== null || Date.now() - CHDROPPED < 350) return;
  i = +i;
  const g = chLoad(c.fen);
  if (!g.w) return;
  const ms = chMoves(g).filter(m => m.from === CHSEL && m.to === i);
  CHPRO = null;
  if (ms.length > 1) {
    CHPRO = ms;
    return chDraw();
  }
  if (ms.length) {
    CHSEL = -1;
    return chTurn(ms[0], chReply);
  }
  CHSEL = own(g.b[i], true) ? i : -1;
  chDraw();
};
ACT.chPro = k => {
  const m = (CHPRO || []).find(m => m.pro === k);
  if (!m) return;
  CHPRO = null;
  CHSEL = -1;
  return chTurn(m, chReply);
};
ACT.chQuit = () => {
  const c = chess();
  if (!c || c.over) return;
  chEnd('resign');
  save();
  chDraw();
};
askFirst('chQuit', () => 'Resign this game?');
