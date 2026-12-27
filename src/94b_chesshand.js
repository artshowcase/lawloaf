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

/* a hand seen from above, fingertips pinching at (50,40); the sleeve runs far down off the screen */
const chHandSVG = (skin, sleeve) =>
  `<svg viewBox="0 0 100 620" aria-hidden="true"><g stroke="#1c1712" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M28 170h52l8 450H20z" fill="${sleeve}"/><path d="M26 160h56l2 24H24z" fill="#f4f1ea"/>
  <path d="M30 162C22 132 16 112 22 92c4-14 14-20 24-18l22 4c12 4 18 16 17 32-1 20-6 36-9 52z" fill="${skin}"/>
  <path d="M60 80c2-16 16-18 19-2l2 22c-4 10-14 10-19 2z" fill="${skin}"/><path d="M75 92c8-8 16-2 15 10l-3 24c-6 8-14 4-14-6z" fill="${skin}"/>
  <path d="M38 94c-6-18-4-38 4-50 5-8 15-8 17 1 2 8-4 14-4 24 0 8 8 10 9 18-4 14-18 18-26 7z" fill="${skin}"/>
  <path d="M26 112C10 100 8 76 18 62c6-9 17-14 24-10 7 5 2 13-5 17-7 5-9 12-6 20 4 8 10 12 9 22z" fill="${skin}"/>
  <path d="M47 42q5-3 9 2M28 58q6-5 11-4M48 100q10 6 22 2" fill="none" stroke-width="1.8"/></g></svg>`;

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
