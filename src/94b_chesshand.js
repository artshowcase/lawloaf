/* ===== the hands and the chess clock. The game state is already updated; this only shows it happening ===== */
let CHGEN = 0,
  CHHOLD = null; /* clock readings shown until the mover presses the clock */
const chStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* casual games show time used, tournament games show time left */
function chClockHTML(c, side) {
  const t = CHHOLD ? CHHOLD.t : c.t || c.u || [0, 0],
    face = (i, name) =>
      `<div class="chside${!c.over && side === i ? ' on' : ''}" data-side="${i}"><i class="plunger"></i><span class="lcd" id="${i ? 'chthem' : 'chme'}">${chClock(t[i])}</span><small>${name}</small></div>`;
  return `<div id="chclock" class="chclock" aria-label="Chess clock, ${c.t ? 'time left' : 'time used'}">${face(1, 'Them')}${face(0, 'You')}</div>`;
}

/* back of a right hand picking something up: thumb and index meet at (50,40), the other three curl beside them.
   Fingers are left open at the base so they grow out of the hand without a seam. */
const chHandSVG = (skin, sleeve) => {
  const f = d => `<path d="${d}" fill="${skin}"/>`,
    line = (d, w = 1.2, col = 'rgba(60,25,10,.45)') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`,
    nail = (x, y, turn) =>
      `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-3.6 5C-4.6-3-2.5-7 0-7S4.6-3 3.6 5Q0 7-3.6 5Z" fill="#f2c4bd" stroke-width="1.1"/>${line('M-1.6-3.5V1', 1.1, 'rgba(255,255,255,.7)')}</g>`;
  return `<svg viewBox="0 0 100 620" aria-hidden="true"><g stroke="#1c1712" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
  <path d="M29 214L22 620H82L75 214Z" fill="${sleeve}"/><path d="M28 200Q52 195 76 200L77 222Q52 217 27 222Z" fill="#f4f1ea"/>
  <path d="M34 204C35 186 33 176 29 164C25 150 26 134 36 118C46 112 58 112 66 116C76 119 85 122 86 130C87 148 80 163 73 176C70 185 70 194 71 204Z" fill="${skin}" stroke="none"/>
  ${line('M34 204C35 186 33 176 29 164C25 150 26 134 36 118M86 130C87 148 80 163 73 176C70 185 70 194 71 204', 2, '#1c1712')}
  ${f('M74 126C76 112 76 103 78 96C80 89 88 89 89 97C91 107 90 120 84 138')}
  ${f('M65 126C66 100 66 88 68 80C70 71 80 71 81 81C83 95 81 110 79 130')}
  ${f('M54 124C55 96 55 80 57 70C59 60 70 60 71 70C73 86 71 104 69 126')}
  ${f('M31 168C20 152 12 134 13 118C13 106 16 98 22 88C28 76 32 62 38 48C40 40 47 37 50 42C53 48 48 55 45 63C41 74 40 82 37 92C34 102 34 106 37 116C40 126 43 130 45 136')}
  ${f('M38 122C40 106 39 92 41 80C42 70 43 62 45 52C46 44 47 36 52 33C59 30 64 36 63 44C61 56 59 62 59 70C58 84 58 100 56 118')}
  ${nail(54.5, 40, 14)}${nail(43.5, 47, 40)}
  ${line('M43 68Q50 65 57 69M44 72Q50 70 56 73M41 92Q49 88 56 92M59 72Q64 69 70 73M69 83Q74 80 79 84M78 98Q83 96 87 99M19 98Q25 97 31 103')}
  ${line('M47 116Q48 138 45 164M62 114Q60 140 54 168M75 122Q69 144 62 166', 2.4, 'rgba(255,255,255,.18)')}
  ${line('M38 186Q52 190 68 185M30 158Q34 146 34 134')}
  </g></svg>`;
};

function chHand(m, white, piece, taken, onLand, onPress, done) {
  const box = $('#chbox'),
    cells = box && box.querySelectorAll('.chess button'),
    plunger = box && box.querySelector(`[data-side="${white ? 0 : 1}"] .plunger`);
  if (!plunger || !box.animate) return (onLand(), onPress(), done());
  const origin = box.getBoundingClientRect(),
    mid = el => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2 - origin.left, r.top + r.height / 2 - origin.top];
    },
    from = mid(cells[m.from]),
    to = mid(cells[m.to]),
    press = mid(plunger),
    size = cells[0].offsetWidth,
    away = [from[0] + (white ? size : -size), white ? origin.height + 80 : -80],
    glyph = p => `<span class="${isW(p) ? 'wp' : 'bp'}">${CHG[p.toLowerCase()]}\uFE0E</span>`,
    w = size * 2.1,
    fx_ = document.createElement('div');
  fx_.className = 'chfx chess';
  const skin = AV.skc[white ? (S.look ? S.look.s : 1) % AV.skc.length : 2],
    hand = document.createElement('div');
  hand.className = 'chhand';
  hand.innerHTML = `${chHandSVG(skin, white ? '#2f5d9e' : '#7a2630').replace('<svg', `<svg style="width:${w}px;left:${-w / 2}px;top:${-w * 0.4}px;transform-origin:${w / 2}px ${w * 0.4}px;transform:rotate(${white ? 0 : 180}deg)"`)}<b class="chheld" style="width:${size}px;height:${size}px;visibility:hidden">${glyph(piece)}</b>`;
  fx_.appendChild(hand);
  box.appendChild(fx_);
  const real = cells[m.to].querySelector('span'),
    stand = (cell, p) => {
      const s = document.createElement('b');
      s.className = 'chheld';
      s.style.cssText = `width:${size}px;height:${size}px;left:${mid(cell)[0] - size / 2}px;top:${mid(cell)[1] - size / 2}px;margin:0`;
      s.innerHTML = glyph(p);
      fx_.insertBefore(s, hand);
      return s;
    };
  /* until the hand arrives the board must look as it did before the move */
  if (real) real.style.visibility = 'hidden';
  const waiting = stand(cells[m.from], piece),
    victim = taken ? stand(cells[m.to], taken) : null,
    at = ([x, y], s = 1) => ({ transform: `translate(${x}px,${y}px) scale(${s})` }),
    T = 1250;
  hand.animate(
    [
      { ...at(away), offset: 0 },
      { ...at(from, 1), offset: 0.22, easing: 'ease-in-out' },
      { ...at(from, 0.94), offset: 0.28, easing: 'ease-in-out' },
      { ...at(to, 0.94), offset: 0.55 },
      { ...at(to, 1), offset: 0.6, easing: 'ease-in-out' },
      { ...at(press, 1), offset: 0.76 },
      { ...at([press[0], press[1] + 7], 0.93), offset: 0.81 },
      { ...at(press, 1), offset: 0.85, easing: 'ease-in' },
      { ...at(away), offset: 1 },
    ],
    { duration: T, fill: 'forwards' },
  );
  const held = hand.querySelector('.chheld');
  setTimeout(() => {
    held.style.visibility = '';
    waiting.remove();
  }, T * 0.26);
  setTimeout(() => {
    held.style.visibility = 'hidden';
    victim?.remove();
    if (real) real.style.visibility = '';
    onLand();
  }, T * 0.57);
  setTimeout(onPress, T * 0.8);
  setTimeout(() => {
    fx_.remove();
    done();
  }, T);
}

/* play one move for whoever is to move, show it, then carry on */
function chTurn(m, then) {
  const c = chess(),
    before = chLoad(c.fen),
    white = before.w,
    piece = before.b[m.from],
    men = () =>
      chess()
        .fen.split(' ')[0]
        .replace(/[^a-z]/gi, '').length,
    had = men();
  if (!c.t) c.u = c.u || [0, 0];
  const hold = { side: white ? 0 : 1, t: [...(c.t || c.u)] },
    go = chPlay(m),
    sound = () => recorded(men() < had ? 'chtake' : 'chmove'),
    gen = ++CHGEN;
  if (chStill()) {
    sound();
    chDraw();
    if (go) then?.();
    return;
  }
  CHBUSY = 1;
  CHHOLD = hold;
  chDraw();
  chHand(
    m,
    white,
    piece,
    before.b[m.to],
    sound,
    () => {
      if (gen !== CHGEN) return;
      CHHOLD = null;
      const k = $('#chclock');
      if (k) k.outerHTML = chClockHTML(c, white ? 1 : 0);
    },
    () => {
      if (gen !== CHGEN) return;
      CHBUSY = 0;
      /* the sheet was closed mid-move: do not reopen it, Resume picks the game up */
      if (!$('#chbox')) return;
      chDraw();
      if (go) then?.();
    },
  );
}
