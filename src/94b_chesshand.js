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

/* back of a left hand with spread fingers, drawn after the player's reference picture.
   Coordinates are that picture's; CH_PINCH is the gap between forefinger and thumb, where the piece sits. */
const CH_BOX = [-620, 280, 1320, 2100],
  CH_PINCH = [545, 535],
  CH_TIP = [424, 338];
let CHART = 0;
const chHandSVG = (skin, sleeve) => {
  const u = 'ch' + ++CHART,
    outline =
      'M170 1072C168 1000 172 945 166 900C156 848 132 812 112 775C90 735 66 692 63 648C62 618 68 592 84 589C104 584 121 602 125 628C130 665 138 694 152 718C167 742 182 755 197 759C196 716 188 678 178 640C168 600 170 568 182 538C190 498 196 462 210 438C220 424 240 424 250 438C250 410 262 368 279 351C294 338 318 343 324 362C330 384 321 424 318 461C312 502 316 542 328 575C340 608 352 624 364 634C369 600 369 562 366 521C362 480 378 440 384 408C389 374 396 345 409 336C427 325 451 334 456 360C461 392 452 432 455 472C459 525 471 584 481 640C490 690 504 731 515 765C522 784 526 795 529 804C540 772 544 742 540 710C537 668 547 628 570 596C586 574 612 574 622 596C633 620 630 658 638 690C646 732 640 782 650 830C656 862 645 884 626 911C596 960 576 1002 546 1050C522 1086 500 1098 480 1130C440 1198 384 1288 330 1363L-270 2300L-590 2150L24 1250C58 1208 94 1182 112 1150C130 1102 168 1096 170 1072Z',
    p = (d, a) => `<path d="${d}" ${a}/>`,
    soft = (d, w, col) => p(d, `fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" filter="url(#${u}b)"`),
    line = (d, w = 4, col = 'rgba(110,45,30,.5)') =>
      p(d, `fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"`),
    blush = (x, y, rx, ry, o = 0.3) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="rgba(190,55,40,${o})" filter="url(#${u}b)"/>`,
    nail = (x, y, turn, sx, sy) =>
      `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${sx} ${sy})"><path d="M-18 26C-22-4-16-30 0-30S22-4 18 26Q0 36-18 26Z" fill="#e9aa9c" stroke="rgba(120,50,35,.55)" stroke-width="3"/><path d="M-16-14C-12-34 12-34 16-14Q0-22-16-14Z" fill="#f6e9e0"/><path d="M-8-10V16" stroke="rgba(255,255,255,.65)" stroke-width="5" stroke-linecap="round"/></g>`;
  return `<svg viewBox="${CH_BOX.join(' ')}" aria-hidden="true"><defs><filter id="${u}b" filterUnits="userSpaceOnUse" x="-100" y="200" width="900" height="1300"><feGaussianBlur stdDeviation="11"/></filter><clipPath id="${u}c"><path d="${outline}"/></clipPath></defs>
  <path d="${outline}" fill="${skin}"/><g clip-path="url(#${u}c)">
  ${soft(outline, 46, 'rgba(120,45,25,.34)')}
  ${soft('M205 760C222 830 214 960 206 1060', 60, 'rgba(120,45,25,.22)')}
  ${soft('M365 650C356 720 352 790 356 850M205 765C232 800 250 850 254 920M528 806C505 850 498 930 470 1010', 30, 'rgba(120,45,25,.28)')}
  ${soft('M285 1050C270 930 285 800 290 690M330 1045C340 920 380 820 405 690M300 1050C280 940 230 850 190 790', 24, 'rgba(255,238,225,.42)')}
  ${soft('M312 1055C305 930 326 800 345 700M262 1060C240 960 215 900 180 845', 18, 'rgba(120,45,25,.25)')}
  ${soft('M245 1040C225 990 235 930 215 890C205 860 235 840 250 800', 17, 'rgba(95,105,150,.28)')}
  ${soft('M250 1036C232 990 242 934 222 892C214 866 240 844 256 806M300 1000C330 930 300 860 350 800C372 772 372 752 386 742', 9, 'rgba(255,240,230,.55)')}
  ${soft('M410 350C404 450 420 560 430 690M282 370C268 460 285 560 300 660M205 460C195 540 200 640 225 720', 20, 'rgba(255,240,230,.38)')}
  <ellipse cx="386" cy="757" rx="30" ry="17" transform="rotate(22 386 757)" fill="rgba(255,240,230,.5)" filter="url(#${u}b)"/>
  ${blush(410, 505, 48, 34)}${blush(270, 505, 46, 36)}${blush(194, 602, 28, 32)}${blush(598, 668, 40, 30)}${blush(103, 655, 24, 24, 0.22)}${blush(612, 825, 36, 40, 0.18)}${blush(425, 385, 28, 36, 0.22)}${blush(300, 395, 28, 36, 0.22)}
  </g>
  <path d="${outline}" fill="none" stroke="rgba(90,35,22,.75)" stroke-width="5" stroke-linejoin="round"/>
  ${line('M250 438C244 470 232 500 232 540C232 600 250 660 262 700', 6)}
  ${line('M376 488Q410 470 448 486M372 505Q410 490 452 503M384 521Q412 512 440 520M232 498Q268 478 312 488M230 518Q270 500 314 510M242 536Q270 526 300 532M180 596Q196 582 222 590M184 614Q200 604 226 610M552 660Q592 642 632 668M556 680Q592 668 630 690M82 660Q100 650 120 656M398 402Q424 392 450 402M274 414Q298 404 320 412')}
  ${line('M392 690Q415 680 440 695M290 690Q310 675 335 685M530 806C548 812 575 818 600 806', 3, 'rgba(110,45,30,.3)')}
  ${line('M120 1190l-10 22M160 1180l-8 26M205 1220l-12 24M150 1260l-10 22M95 1290l-12 20M190 1290l-10 24M240 1190l-9 22M60 1330l-12 20', 2.5, 'rgba(70,40,25,.45)')}
  ${nail(424, 357, 4, 0.95, 1.05)}${nail(298, 367, 6, 0.9, 0.9)}${nail(227, 446, 18, 0.7, 0.7)}${nail(88, 610, -18, 0.75, 0.75)}${nail(600, 612, 12, 1.45, 1.35)}
  <path d="M-80 1680L190 1850L-270 2560L-690 2290Z" fill="${sleeve}" stroke="#1c1712" stroke-width="6" stroke-linejoin="round"/><path d="M-80 1680L190 1850L150 1912L-120 1742Z" fill="#f4f1ea" stroke="#1c1712" stroke-width="5" stroke-linejoin="round"/></svg>`;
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
  hand.innerHTML = `${chHandSVG(skin, white ? '#2f5d9e' : '#7a2630').replace('<svg', `<svg style="width:${CH_BOX[2] * k}px;left:${-ox}px;top:${-oy}px;transform-origin:${ox}px ${oy}px;transform:rotate(${white ? 0 : 180}deg)"`)}<b class="chheld" style="width:${size}px;height:${size}px;visibility:hidden">${glyph(piece)}</b>`;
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
