/* ===== game review: the all-white coach, pieces that walk through the moves, and the opening screen ===== */
const chWhiteCoach = (() => {
  const s = d => `<path d="${d}" fill="#fff" stroke="#c9ced8" stroke-width="2" stroke-linejoin="round"/>`;
  return `<svg class="whitecoach" viewBox="0 0 100 100" role="img" aria-label="Nostradamus 19">${s('M12 100c2-20 18-27 38-27s36 7 38 27Z')}${s('M42 66h16v14q-8 7-16 0Z')}${s('M28 40c0-17 9-25 22-25s22 8 22 25c0 19-10 32-22 32S28 59 28 40Z')}${s('M23 50 26 24 34 27 36 10 47 19 56 5 62 19 77 14 71 29 83 33 73 39 77 53 68 40 62 30 55 37 50 27 42 39 38 31 31 41Z')}${s('M35 46q6-5 11 0-5 5-11 0ZM54 46q6-5 11 0-5 5-11 0Z')}<path d="M34 40l12 2M66 40l-12 2M50 50l-2 7h4M43 63q7 3 14 0M38 80l12 11 12-11" fill="none" stroke="#c9ced8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
})();
let CHWHY = 0 /* the move whose explanation is open */,
  CHWALK = 0;
/* what a move visibly does, and whether anyone can see why at a glance */
function chFacts(g, m, prev) {
  const after = chMake(g, m),
    me = g.w,
    kind = g.b[m.from].toLowerCase(),
    name = CHN[kind],
    victim = m.enp !== undefined ? 'p' : g.b[m.to].toLowerCase(),
    loose = chAttacked(after.b, m.to, !me),
    guarded = chAttacked(after.b, m.to, me),
    why = [];
  let obvious = false;
  if (!chMoves(after).length && chCheck(after, after.w)) return { why: ['it is checkmate'], obvious: true };
  if (chMoves(g).length === 1) ((obvious = true), why.push('it is the only legal move'));
  if (victim) {
    if (!loose) ((obvious = true), why.push(`it takes the ${CHN[victim]} for free`));
    else if (CHVAL[victim] > CHVAL[kind] + 50) ((obvious = true), why.push(`it wins material: a ${CHN[victim]} for a ${name}`));
    else if (prev && prev.to === m.to) ((obvious = true), why.push(`it takes back on ${chName(m.to)}`));
    else why.push(`it trades off their ${CHN[victim]}`);
  }
  if (m.pro) ((obvious = true), why.push(`the pawn becomes a ${CHN[m.pro]}`));
  if (m.castle) why.push('it tucks the king away and brings the rook into play');
  if (chCheck(after, after.w)) why.push('it gives check');
  if (!victim && chAttacked(g.b, m.from, !me) && !loose) why.push(`it moves the ${name} out of danger`);
  const hits = chPseudo({ ...after, w: me })
    .filter(o => o.from === m.to && after.b[o.to] && after.b[o.to].toLowerCase() !== 'k')
    .filter(o => CHVAL[after.b[o.to].toLowerCase()] > CHVAL[kind] || !chAttacked(after.b, o.to, !me))
    .map(o => `the ${CHN[after.b[o.to].toLowerCase()]} on ${chName(o.to)}`);
  const targets = [...new Set(hits)];
  if (targets.length > 1) why.push(`it forks ${targets.join(' and ')}`);
  else if (targets.length) why.push(`it threatens ${targets[0]}`);
  if ((kind === 'n' || kind === 'b') && m.from >> 3 === (me ? 7 : 0)) why.push(`it develops the ${name}`);
  if ([27, 28, 35, 36].includes(m.to)) why.push('it claims the centre');
  else if (kind === 'p' && (m.from & 7) > 1 && (m.from & 7) < 6 && m.dbl !== undefined) why.push('it grabs space');
  if (loose && !guarded && !victim) why.push(`but the ${name} can be taken there, so it is a sacrifice with a point further on`);
  if (!why.length) why.push(`it quietly improves the ${name} and limits what they can do next`);
  return { why, obvious };
}
/* the engine's expected moves, in move names */
function chLine(g, pv, n = 5) {
  const out = [];
  for (const u of (pv || []).slice(0, n)) {
    const m = sfMove(g, u);
    if (!m) break;
    out.push(chSan(g, m));
    g = chMake(g, m);
  }
  return out.join(' ');
}
function chCoach(line, ply, rev) {
  const bubble = (text, more = '') =>
    `<div class="coach">${chWhiteCoach}<div class="cbub" role="status"><b class="cname">Nostradamus 19</b><p>${text}</p>${more}</div></div>`;
  if (!ply) return bubble('I am Nostradamus 19. Step through the game and I will talk you through it.');
  const before = line[ply - 1].g,
    played = line[ply],
    was = rev.evals[ply - 1],
    best = sfMove(before, was.best || ''),
    note = rev.notes[ply - 1],
    good = !best || ['brilliant', 'tricky', 'best', 'good'].includes(note.k),
    shown = good ? played.m : best,
    f = chFacts(before, shown, line[ply - 1].m),
    san = chSan(before, shown),
    base =
      note.k === 'best' || note.k === 'brilliant' || note.k === 'tricky'
        ? `<b class="q-${note.k}">${played.san}</b> is ${note.k === 'best' ? 'the best move' : note.k === 'brilliant' ? '<b class="q-brilliant">brilliant</b>: you give up material and it still works' : '<b class="q-tricky">tricky</b>: the best move, and easy to miss'}.`
        : good
          ? `<b>${played.san}</b> is a good move.`
          : `<b>${played.san}</b> is ${/^[aeiou]/.test(note.tag) ? 'an' : 'a'} ${note.tag}. Better was <b>${san}</b>.`;
  let head = base;
  const spent = chess()?.spent?.[ply - 1],
    took = spent !== undefined ? ` <span class="took">${chSecs(spent)}</span>` : '';
  head += took;
  if (f.obvious) return bubble(`${head} Easy to see: ${f.why[0]}.`);
  if (CHWHY !== ply) return bubble(head, btn('chWhy', ply + '', 'Explain me this move', '', 'pri'));
  const reply = !good && sfMove(played.g, rev.evals[ply].best || ''),
    punish = reply
      ? `<p>After ${played.san} they have <b>${chSan(played.g, reply)}</b>: ${chFacts(played.g, reply, played.m).why[0]}.</p>`
      : '',
    next = chLine(before, good ? [sfUci(shown), ...(rev.evals[ply].pv || [])] : was.pv);
  return bubble(
    head,
    `<p><b>${san}</b>: ${f.why.slice(0, 3).join(', ')}.</p>${punish}${next ? `<p class="sm">How it could go: ${next}</p>` : ''}`,
  );
}
ACT.chWhy = i => {
  CHWHY = +i;
  chDraw();
};
/* show one move of the list being played or taken back */
function chAnim(line, from, to, ms) {
  const fwd = to > from,
    m = line[fwd ? to : from].m,
    slide = (a, b) => chSlide(fwd ? a : b, fwd ? b : a, ms);
  slide(m.from, m.to);
  if (m.castle) slide(m.castle[0], m.castle[1]);
}
/* every move in between slides, so nothing jumps across the board */
ACT.chView = async i => {
  const c = chess();
  if (!c || CHBUSY) return;
  const line = chReplay(c),
    n = line.length - 1,
    now = clamp(+i, 0, n),
    token = ++CHWALK;
  let at = CHPLY ?? n;
  const ms = Math.round(clamp(900 / (Math.abs(now - at) || 1), 70, 220));
  CHSEL = -1;
  CHPRO = null;
  CHWHY = 0;
  while (token === CHWALK && chess() === c && $('#chbox')) {
    const next = chStill() ? now : at + Math.sign(now - at);
    CHPLY = next >= n ? null : next;
    chDraw();
    if (Math.abs(next - at) === 1) chAnim(line, at, next, ms);
    at = next;
    if (at === now) break;
    await new Promise(r => setTimeout(r, ms));
  }
};
const chShade = () => $('.chrev')?.remove();
ACT.chReview = async () => {
  const c = chess();
  if (!c || !c.over || CHBUSY) return;
  CHBUSY = 1;
  chShade();
  const v = document.createElement('div');
  v.className = 'chrev';
  v.innerHTML = `<div>${chWhiteCoach}<h2>Reviewing your game</h2><div class="chprog"><i></i></div><p role="status">Setting up the board…</p>${btn('chRevStop', '', 'Cancel')}</div>`;
  document.body.appendChild(v);
  const gen = ++CHGEN,
    rev = await chAnalyse(c, (k, total) => {
      if (gen !== CHGEN) return false;
      v.querySelector('i').style.transform = `scaleX(${k / total})`;
      v.querySelector('p').textContent = `Position ${k} of ${total}`;
      return true;
    });
  if (gen !== CHGEN) return;
  CHBUSY = 0;
  if (!rev) {
    chShade();
    return toast('Stockfish cannot run in this viewer');
  }
  CHREV = rev;
  CHPLY = 0;
  CHWHY = 0;
  chDraw();
  const stat = (k, label) => `<li class="q-${k}"><b>${rev.count[k] || 0}</b>${label}</li>`;
  v.firstChild.innerHTML = `${chWhiteCoach}<h2>Your accuracy</h2><div class="chacc" style="--a:${rev.acc}"><b>${rev.acc}%</b></div><ul>${stat('brilliant', 'Brilliant')}${stat('tricky', 'Tricky')}${stat('best', 'Best')}${stat('good', 'Good')}${stat('inacc', 'Inaccuracies')}${stat('mistake', 'Mistakes')}${stat('blunder', 'Blunders')}</ul>${btn('chRevGo', '', 'Walk me through it', '', 'pri')}`;
};
ACT.chRevStop = () => {
  CHGEN++;
  CHBUSY = 0;
  chShade();
};
ACT.chRevGo = () => {
  const v = $('.chrev');
  if (v) {
    v.classList.add('out');
    setTimeout(() => v.remove(), 280);
  }
  return ACT.chView('1');
};
