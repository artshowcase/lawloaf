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

/* anime-style back of a left hand: the anatomy of the player's reference, drawn with clean lines and flat cel shading.
   CH_PINCH is the gap between forefinger and thumb, where the piece sits. */
const CH_BOX = [-620, 280, 1320, 2100],
  CH_PINCH = [540, 540],
  CH_TIP = [530, 505];
let CHART = 0;
/* blends every number of an open-hand string towards the matching one of the pinched hand */
const chMix = (a, b, t) => {
  const to = b.match(/-?[\d.]+/g);
  let i = 0;
  return a.replace(/-?[\d.]+/g, v => Math.round((+v + (to[i++] - v) * t) * 10) / 10);
};
/* shut: 0 is the spread hand, 1 is the forefinger and thumb pinched together */
const chHandSVG = (skin, sleeve, shut = 0, u = 'ch' + ++CHART) => {
  const mix = (a, b) => chMix(a, b, shut),
    ink = '#2a1712',
    outline = mix(
      'M205 1095C212 1010 204 940 178 870C162 832 142 802 120 768C92 724 66 668 70 622C72 594 82 584 95 588C110 592 116 616 122 646C132 694 156 734 200 752C202 700 192 650 186 600C180 545 196 484 214 440C222 418 238 414 246 430C252 442 250 458 250 468C256 424 268 376 288 354C303 338 322 345 321 369C320 420 310 468 314 520C320 580 338 612 360 630C366 580 362 530 368 482C376 420 388 366 406 338C422 317 448 326 449 353C450 400 444 450 450 500C460 590 492 690 524 782C540 740 540 700 538 668C536 628 556 592 582 578C606 566 619 582 618 606C618 650 636 700 642 760C650 840 630 900 590 950C550 1000 510 1040 492 1100C440 1190 360 1340 251 1535L110 1690L-190 1500L-33 1347C60 1240 150 1165 205 1095Z',
      'M205 1095C212 1010 204 940 178 870C162 832 142 802 120 768C100 735 100 720 108 700C116 682 130 680 140 686C156 694 160 712 166 726C174 740 188 750 200 752C200 720 196 690 194 670C192 640 200 610 214 592C224 580 242 578 252 590C260 602 258 610 258 616C262 590 272 560 292 542C308 528 330 530 336 552C340 580 336 610 338 630C340 645 350 655 362 660C366 610 370 560 388 525C406 486 450 458 494 466C528 472 548 494 540 520C530 545 500 545 485 560C478 600 500 690 528 782C545 740 550 690 545 660C540 620 530 590 528 570C540 545 575 540 592 560C610 590 634 690 642 760C650 840 630 900 590 950C550 1000 510 1040 492 1100C440 1190 360 1340 251 1535L110 1690L-190 1500L-33 1347C60 1240 150 1165 205 1095Z',
    ),
    line = (d, w = 6, col = ink) =>
      `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    cel = d => `<path d="${d}" fill="rgba(150,55,45,.24)"/>`,
    shape = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>`,
    nail = (x, y, turn, sc) =>
      `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${sc})"><path d="M-17 24C-21-6-13-32 0-34S21-6 17 24Q0 34-17 24Z" fill="#f6b9b4" stroke="${ink}" stroke-width="${5 / sc}"/><path d="M-7-18Q-11-4-8 10" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`;
  return `<svg viewBox="${CH_BOX.join(' ')}" aria-hidden="true"><clipPath id="${u}"><path d="${outline}"/></clipPath>
  <path d="${outline}" fill="${skin}"/><g clip-path="url(#${u})"><path d="${outline}" fill="rgba(150,55,45,.3)"/><g transform="translate(-30 -8)"><path d="${outline}" fill="${skin}"/></g>
  ${cel('M250 468C242 540 248 620 268 700C232 640 226 550 250 468ZM360 630C352 700 330 750 300 790C318 720 330 670 330 600ZM524 782C500 840 470 880 430 905C462 850 480 800 486 730ZM200 752C222 790 232 840 232 890C206 830 186 800 160 770Z')}
  ${line('M412 372C404 420 402 470 408 520M284 390C274 430 272 480 278 520M560 620C556 650 560 690 570 720', 11, 'rgba(255,255,255,.55)')}
  ${line('M300 690C316 800 318 920 306 1010M398 700C390 800 372 900 348 985', 6, 'rgba(150,55,45,.28)')}</g>
  <path d="${outline}" fill="none" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
  ${line(mix('M250 468C243 520 244 600 262 684', 'M258 616C254 636 254 664 262 684'))}
  ${line(mix('M384 500Q410 484 438 496M394 522Q412 514 430 520M254 520Q278 504 308 514M196 572Q214 560 240 572M96 668Q108 660 122 666M560 696Q590 678 624 694M524 782C508 810 492 826 476 836', 'M400 578Q424 562 450 572M408 600Q426 592 444 598M272 626Q296 612 322 620M204 656Q222 646 244 656M120 728Q132 720 146 728M548 690Q578 672 612 690M528 782C512 800 496 812 482 822'), 5, 'rgba(60,20,15,.7)')}
  ${nail(...mix('424, 362, 6, 0.95', '522, 500, 115, 0.8').split(', ').map(Number))}${nail(...mix('298, 378, 10, 0.85', '312, 560, 35, 0.7').split(', ').map(Number))}${nail(...mix('228, 445, 20, 0.65', '232, 610, 40, 0.55').split(', ').map(Number))}${nail(...mix('91, 613, -20, 0.62', '128, 706, 10, 0.5').split(', ').map(Number))}${nail(...mix('590, 610, 14, 1.15', '556, 576, -35, 1').split(', ').map(Number))}
  ${shape('M-72 1315L268 1537L232 1612L-116 1385Z', '#fbf9f4')}
  ${shape('M-116 1385L232 1612L-330 2585L-760 2300Z', sleeve)}
  ${line('M-20 1470Q20 1530 0 1600M120 1570Q70 1640 80 1700M-200 1650Q-120 1720-150 1800', 9, 'rgba(0,0,0,.35)')}${line('M-60 1400L-330 1820', 9, 'rgba(255,255,255,.28)')}
  <circle cx="190" cy="1549" r="17" fill="#e8c983" stroke="${ink}" stroke-width="6"/></svg>`;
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
    k = (size * 2.9) / 600 /* the drawn hand is about three squares wide */,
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
  hand.innerHTML = `${chHandSVG(skin, cloth, 0, uid).replace('<svg', `<svg style="width:${CH_BOX[2] * k}px;left:${-ox}px;top:${-oy}px;transform-origin:${ox}px ${oy}px;transform:rotate(${white ? 0 : 180}deg)"`)}<b class="chheld" style="width:${size}px;height:${size}px;visibility:hidden">${glyph(piece)}</b>`;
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
    art = hand.querySelector('svg'),
    /* [time, how shut]: shut to grab, open to let go, shut again for the clock */
    POSE = [
      [0, 0],
      [0.16, 0],
      [0.26, 1],
      [0.55, 1],
      [0.63, 0],
      [0.68, 0],
      [0.76, 1],
      [1, 1],
    ],
    born = performance.now();
  let drawn = 0;
  const flex = now => {
    if (!art.isConnected) return;
    const p = clamp((now - born) / T, 0, 1),
      i = POSE.findIndex(([at]) => at >= p) || 1,
      [a0, v0] = POSE[i - 1],
      [a1, v1] = POSE[i],
      v = Math.round((v0 + (v1 - v0) * clamp((p - a0) / (a1 - a0), 0, 1)) * 8) / 8;
    if (v !== drawn) {
      drawn = v;
      art.innerHTML = chHandSVG(skin, cloth, v, uid)
        .replace(/^<svg[^>]*>/, '')
        .replace(/<\/svg>$/, '');
    }
    if (p < 1) requestAnimationFrame(flex);
  };
  requestAnimationFrame(flex);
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
