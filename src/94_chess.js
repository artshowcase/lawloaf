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
const CHLVL = ['Easy', 'Medium', 'Hard'];
let CHSEL = -1,
  CHPRO = null,
  CHBUSY = 0;
const chess = () => X().chess;
function chessMenu() {
  const c = chess();
  sheet(
    `<h2>♟️ Chess</h2><p class="mut sm">You play White. Wins ${X().chW || 0} · losses ${X().chL || 0} · draws ${X().chD || 0}</p>${c && !c.over ? btn('chResume', '', 'Resume your game', CHLVL[c.lvl], 'pri') : ''}${CHLVL.map((n, i) => btn('chNew', i + '', 'New game: ' + n, ['it blunders sometimes', 'it pays attention', 'it thinks three moves ahead'][i])).join('')}${btn('closeSheet', '', 'Close')}`,
  );
}
function chDraw() {
  const c = chess();
  if (!c) return chessMenu();
  const g = chLoad(c.fen),
    legal = c.over ? [] : chMoves(g),
    targets = new Set(legal.filter(m => m.from === CHSEL).map(m => m.to)),
    check = chCheck(g, g.w) ? g.b.indexOf(g.w ? 'K' : 'k') : -1;
  const cells = g.b
    .map((p, i) => {
      const cls = [
        ((i >> 3) + (i & 7)) % 2 ? 'dk' : 'lt',
        i === CHSEL ? 'sel' : '',
        targets.has(i) ? (p ? 'take' : 'dot') : '',
        i === check ? 'chk' : '',
        (c.last || []).includes(i) ? 'last' : '',
      ].join(' ');
      return `<button class="${cls}" data-a="chTap" data-p="${i}" aria-label="${chName(i)} ${p ? (isW(p) ? 'white ' : 'black ') + CHN[p.toLowerCase()] : 'empty'}${targets.has(i) ? ', can move here' : ''}">${p ? `<span class="${isW(p) ? 'wp' : 'bp'}">${CHG[p.toLowerCase()]}\uFE0E</span>` : ''}</button>`;
    })
    .join('');
  const say = c.over || (CHBUSY ? 'Thinking…' : check >= 0 ? 'Check! Your move.' : 'Your move.');
  const html = `<div id="chbox"><div class="rowx"><b>♟️ Chess · ${CHLVL[c.lvl]}</b></div><p class="chsay" role="status">${esc(say)}</p>${c.over && c.taunt ? c.taunt : ''}${c.t ? `<div class="clocks"><span>Them <b>${chClock(c.t[1])}</b></span><span>You <b id="chme">${chClock(c.t[0])}</b></span></div>` : ''}<div class="chess">${cells}</div>${
    CHPRO
      ? `<p>Promote to:</p><div class="grid">${[...'qrbn'].map(k => btn('chPro', k, CHG[k] + '\uFE0E ' + CHN[k])).join('')}</div>`
      : ''
  }${c.over ? (c.tour ? btn('ctOpen', '', X().ctour ? 'Standings and next round' : 'See the result', '', 'pri') : btn('chMenu', '', 'Play again', '', 'pri')) : btn('chQuit', '', 'Resign')}${btn('closeSheet', '', c.over ? 'Close' : 'Close (game is kept)')}</div>`;
  const box = $('#chbox');
  if (box) box.outerHTML = html;
  else sheet(html);
}
function chEnd(res) {
  const c = chess(),
    x = X(),
    draw = !['white', 'black', 'resign', 'flag', 'oflag'].includes(res),
    won = res === 'white' || res === 'oflag';
  c.over =
    res === 'flag'
      ? 'Your time ran out.'
      : res === 'oflag'
        ? 'Their time ran out. You win!'
        : res === 'white'
          ? 'Checkmate. You win!'
          : res === 'black'
            ? 'Checkmate. The computer wins.'
            : {
                stalemate: 'Stalemate. A draw.',
                fifty: 'Fifty quiet moves. A draw.',
                material: 'Not enough pieces to mate. A draw.',
                resign: 'You resigned.',
              }[res];
  const k = won ? 'chW' : draw ? 'chD' : 'chL';
  if (!draw) c.taunt = taunt((c.tour && X().ctour?.opp.name) || someName(), won ? 'lost' : 'won');
  x[k] = (x[k] || 0) + 1;
  if (c.tour) {
    ctScore(won ? 1 : draw ? 0.5 : 0);
    if (!x.ctour && x.ctLast) c.over += ' ' + x.ctLast;
    return;
  }
  /* one reward a year, so replaying cannot farm talents */
  if (res === 'white' && x.chPaid !== age()) {
    x.chPaid = age();
    fx({ I: 1 + c.lvl, hap: 5, fame: c.lvl });
    logAdd('You won a game of chess (' + CHLVL[c.lvl] + ').', 'g');
  } else if (!draw) fx({ hap: -1 });
}
function chPlay(m) {
  const c = chess(),
    g = chMake(chLoad(c.fen), m),
    men = f => f.split(' ')[0].replace(/[^a-z]/gi, '').length,
    had = men(c.fen);
  c.fen = chFen(g);
  /* ElevenLabs recordings in assets/sfx; silent until the files are there */
  recorded(men(c.fen) < had ? 'chtake' : 'chmove');
  c.last = [m.from, m.to];
  let res = chResult(g);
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
  setTimeout(() => {
    CHBUSY = 0;
    const c = chess();
    if (!S || !c || c.over) return;
    const g = chLoad(c.fen);
    if (!g.w) chPlay(chBest(g, c.lvl));
    if ($('#chbox')) chDraw();
  }, 250);
}
const chessOk = () => !S.ended && age() >= 6;
ACT.chess = () => chessOk() && chessMenu();
ACT.chMenu = () => chessMenu();
ACT.chNew = l => {
  if (!chessOk()) return;
  if (ctLive()) return toast('Finish your tournament game first');
  X().chess = { fen: CH_START, lvl: +l, over: '', last: [] };
  CHSEL = -1;
  CHPRO = null;
  CHBUSY = 0;
  save();
  chDraw();
};
ACT.chResume = () => {
  const c = chess();
  if (!c) return chessMenu();
  CHSEL = -1;
  CHPRO = null;
  if (!c.over && !chLoad(c.fen).w) return chReply();
  chDraw();
};
ACT.chTap = i => {
  const c = chess();
  if (!c || c.over || CHBUSY) return;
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
    return chPlay(ms[0]) ? chReply() : chDraw();
  }
  CHSEL = own(g.b[i], true) ? i : -1;
  chDraw();
};
ACT.chPro = k => {
  const m = (CHPRO || []).find(m => m.pro === k);
  if (!m) return;
  CHPRO = null;
  CHSEL = -1;
  return chPlay(m) ? chReply() : chDraw();
};
ACT.chQuit = () => {
  const c = chess();
  if (!c || c.over) return;
  chEnd('resign');
  save();
  chDraw();
};
askFirst('chQuit', () => 'Resign this game?');
