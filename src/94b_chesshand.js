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

/* the player's two drawings, open and pinched (tools/cut_hand.py), in their own pixel coordinates, with a sleeve
   over the cut end of the arm. CH_PINCH is where forefinger and thumb meet and the piece sits. */
const CH_BOX = [-800, 0, 1700, 2200],
  CH_PINCH = [655, 315],
  CH_TIP = [640, 285];
let CHART = 0;
const chHandSVG = (skin, sleeve, u = 'ch' + ++CHART) => {
  const ink = '#2a1712',
    /* the drawings are one skin tone: scale each colour channel towards the wanted one */
    tone = ['R', 'G', 'B']
      .map((c, i) => {
        const to = parseInt(skin.slice(1 + i * 2, 3 + i * 2), 16);
        return `<feFunc${c} type="linear" slope="${(to / [233, 181, 141][i]).toFixed(3)}"/>`;
      })
      .join(''),
    pose = (n, h) =>
      `<image class="p-${n}" href="${HANDS[n]}" width="864" height="${h}" filter="url(#${u})"${n === 'shut' ? ' visibility="hidden"' : ''}/>`,
    line = (d, w, col) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`,
    shape = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>`;
  return `<svg viewBox="${CH_BOX.join(' ')}" aria-hidden="true"><filter id="${u}" color-interpolation-filters="sRGB"><feComponentTransfer>${tone}</feComponentTransfer></filter>
  ${pose('open', 1184)}${pose('shut', 1152)}
  ${shape('M150 892L462 1126L424 1188L106 952Z', '#fbf9f4')}
  ${shape('M106 952L424 1188L-150 2190L-700 1900Z', sleeve)}
  ${line('M140 1050Q190 1120 160 1200M300 1160Q250 1240 265 1310M-40 1240Q45 1320 10 1400', 11, 'rgba(0,0,0,.35)')}
  <circle cx="375" cy="1129" r="17" fill="#e8c983" stroke="${ink}" stroke-width="7"/></svg>`;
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
    size = cells[0].offsetWidth,
    k = (size * 2.9) / 620 /* the drawn hand is about three squares wide */,
    flip = white ? 1 : -1,
    /* the clock is pressed with the forefinger, not with the gap */
    press = mid(plunger).map((v, i) => v - flip * k * (CH_TIP[i] - CH_PINCH[i])),
    away = [from[0] + (white ? size : -size), white ? origin.height + 80 : -80],
    glyph = p => `<span class="${isW(p) ? 'wp' : 'bp'}">${CHG[p.toLowerCase()]}\uFE0E</span>`,
    ox = (CH_PINCH[0] - CH_BOX[0]) * k,
    oy = (CH_PINCH[1] - CH_BOX[1]) * k,
    fx_ = document.createElement('div');
  fx_.className = 'chfx chess';
  const skin = AV.skc[white ? (S.look ? S.look.s : 1) % AV.skc.length : 2],
    hand = document.createElement('div');
  hand.className = 'chhand';
  const cloth = white ? '#2f5d9e' : '#7a2630',
    uid = 'ch' + ++CHART;
  hand.innerHTML = `${chHandSVG(skin, cloth, uid).replace('<svg', `<svg style="width:${CH_BOX[2] * k}px;left:${-ox}px;top:${-oy}px;transform-origin:${ox}px ${oy}px;transform:rotate(${white ? 0 : 180}deg)"`)}<b class="chheld" style="width:${size}px;height:${size}px;visibility:hidden">${glyph(piece)}</b>`;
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
    T = 1500;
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
  const held = hand.querySelector('.chheld'),
    pose = shut => {
      for (const n of ['open', 'shut'])
        hand.querySelector('.p-' + n)?.setAttribute('visibility', (n === 'shut') === shut ? 'visible' : 'hidden');
    };
  /* shut to grab, open to let go, shut again for the clock */
  setTimeout(() => pose(true), T * 0.24);
  setTimeout(() => pose(false), T * 0.58);
  setTimeout(() => pose(true), T * 0.72);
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
function chTurn(m, then, dragged) {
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
  CHPLY = null;
  const hold = { side: white ? 0 : 1, t: [...(c.t || c.u)] },
    go = chPlay(m),
    sound = () => recorded(men() < had ? 'chtake' : 'chmove'),
    gen = ++CHGEN;
  /* you already moved a dragged piece yourself, so no hand carries it */
  if (chStill() || dragged) {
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
