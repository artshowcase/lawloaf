/* ===== banter: people talk to you, have opinions about you, react to your life, and the swipe deck ===== */
/* canned answer buttons are gone: people write to you, and you type back (97j_npcengine) */

/* ---- someone walks up to you ---- */
/* somebody writes at least once a year, sometimes twice */
YEAR_HOOKS.push(a => {
  if (a < 6 || inside()) return;
  later('walkup', between(1, 11));
  if (chance(0.3)) later('walkup', between(1, 11));
});
/* ---- what they actually think of you: assembled, and steady for a year ---- */
const TH = {
  hate: ['a walking|a certified|a total|a professional', 'headache|warning label|clown|disaster'],
  dislike: ['a bit of a|kind of a|a low-grade|a', 'know-it-all|show-off|nuisance|drama magnet'],
  meh: ['a solid|a forgettable|an okay|a mostly harmless', 'six out of ten|background character|maybe|question mark'],
  like: ['a weirdly|a quietly|a fairly|a surprisingly', 'decent human|good egg|useful ally|funny one'],
  love: ['their favourite|their number one|a ridiculous|their ride-or-die', 'bad decision|person|legend|dumbass'],
  crush: ['a distractingly|an annoyingly|a dangerously|an unfairly', 'cute problem|attractive distraction|good idea|soft spot'],
};
function opinion(n) {
  const v = moodOf(n);
  if (v <= -30) return 'hate';
  if (v < -8) return 'dislike';
  if ((n.id === S.spouse || n.rel === 'dating') && loveOk(n) && v >= 0 && n.age >= 18 && age() >= 18) return 'crush';
  return v < 10 ? 'meh' : v < 30 ? 'like' : 'love';
}
function thinks(n) {
  const o = opinion(n),
    young = Math.min(age(), n.age) < 16,
    r = hrand('th' + n.id + o + Math.floor(S.t / 12)),
    part = TH[young && o === 'crush' ? 'like' : o].map(p => {
      const l = p.split('|').filter(w => !young || !/dumbass/.test(w));
      return l[Math.floor(r() * l.length)];
    });
  return n.first + ' thinks you are ' + part.join(' ') + '.';
}

/* ---- people react to what just happened to you ---- */
const snapLife = () => ({
  heist: X().heists || 0,
  crime: n0('crimes'),
  jail: inside() ? 1 : 0,
  married: S.spouse ? 1 : 0,
  divorce: n0('divorces'),
  bar: S.flags.barPassed ? 1 : 0,
  office: (S.rank || 0) + (S.pres ? 9 : 0),
  car: owned(e => e.k === 'h'),
  house: inCat('Mansions'),
  rich: S.cash >= 1e6 ? 1 : 0,
  loss: n0('losses'),
  win: n0('wins'),
  baby: folk(n => n.role === 'Child'),
});
let LAST_LIFE = null,
  LAST_ID = '';
function reactCheck() {
  if (!S || S.ended) return (LAST_LIFE = null);
  const now = snapLife(),
    was = LAST_ID === S.name + S.y0 ? LAST_LIFE : null;
  LAST_LIFE = now;
  LAST_ID = S.name + S.y0;
  if (!was || age() < 18) return;
  const k = Object.keys(now).find(k => now[k] > was[k]);
  if (k) shout(k);
}
function shout(k) {
  const who = pick(liveNpcs().filter(n => !n.pr && n.age >= 18));
  if (!who) return;
  const line = say(who, 'SNAP'),
    e = document.createElement('div');
  e.className = 'toast shout';
  e.innerHTML = `${avatarHTML(who, 40)}<span><b>${esc(who.first)}</b>${esc(line)}</span>`;
  $('#toastRoot').appendChild(e);
  setTimeout(() => e.remove(), 5000);
  logAdd(`${who.first}: “${line}”`, '');
  npceHeard(who, line);
}
MONTH_HOOKS.push(reactCheck);
/* before the click's own handler runs, so a fresh load still has a "before" picture */
document.addEventListener('click', () => S && !LAST_LIFE && reactCheck(), true);
document.addEventListener('click', reactCheck);

/* ---- swipe deck ---- */
/* good looks are rare: 55% under 40, 32% to 69, 10% to 84, 3% above */
function rollLooks(r = Math.random()) {
  return r < 0.55 ? between(8, 39) : r < 0.87 ? between(40, 69) : r < 0.97 ? between(70, 84) : between(85, 100);
}
/* the better they look next to you, the harder the match */
function matchOdds(lk) {
  const p = clamp(0.7 + (S.looks - lk) / 80 + tl() * 0.08, 0.03, 0.95);
  return lk >= 85 ? Math.min(p, 0.25 + tl() * 0.05) : p;
}
const difficulty = p => (p >= 0.7 ? 'Easy' : p >= 0.4 ? 'Medium' : p >= 0.18 ? 'Hard' : 'Brutal');
function newCard() {
  const g = S.gender === 'm' ? 'f' : S.gender === 'f' ? 'm' : deck().want || (chance(0.5) ? 'm' : 'f');
  return {
    g,
    name: makeName(C(S.loc).nm, g).full,
    age: clamp(age() + between(-6, 6), 18, 90),
    looks: rollLooks(),
    job: pick(['Designer', 'Nurse', 'Engineer', 'Chef', 'Teacher', 'Photographer', 'Barista', 'Vet', 'DJ', 'Accountant']),
    bio: say(null, 'BIO'),
    lk: lookRandom(g),
  };
}
const deck = () => (S.flags.deck = S.flags.deck || { left: 0, card: null });
const WANT = [
  ['f', 'Women'],
  ['m', 'Men'],
  ['', 'Everyone'],
];
/* swapping out a card that no longer fits uses it up, so the filter cannot be used to reroll */
ACT.want = g => {
  const d = deck();
  d.want = g;
  if (d.card && g && d.card.g !== g) {
    d.left--;
    d.card = d.left > 0 ? newCard() : null;
  }
  save();
  deckSheet();
};
/* only "other" characters choose who they are shown */
const wantRow = d =>
  S.gender === 'm' || S.gender === 'f'
    ? ''
    : `<div class="sm mut">Interested in</div><div class="pills" role="group" aria-label="Show me">${WANT.map(([k, l]) => `<button class="${(d.want || '') === k ? 'on' : ''}" aria-pressed="${(d.want || '') === k}" data-a="want" data-p="${k}">${l}</button>`).join('')}</div>`;
function deckSheet(note) {
  const d = deck();
  if (d.card && !loveOk(d.card)) d.card = newCard();
  const c = d.card;
  if (!c)
    return sheet(
      `<h2>Dating app</h2><p>${esc(note || '')}</p><p class="mut">That was everyone for now.</p>${wantRow(d)}${btn('lvSwipe', '', 'Find 10 more', '1 AP', 'pri')}${btn('phone', '', '← Phone')}`,
    );
  const p = matchOdds(c.looks);
  sheet(`<h2>Dating app</h2><div class="sm mut" aria-live="polite">${esc(note || 'Swipe right to chat, left to skip.')} · ${d.left} left</div>
  ${wantRow(d)}
  <div class="swipe" tabindex="0">${avatarHTML(c, 130)}<h3>${esc(c.name)}, ${c.age}</h3><div class="sm mut">${esc(c.job)}</div>${meter(c.looks, 'Looks')}<div class="sm">Match difficulty: <b>${difficulty(p)}</b></div><p><i>“${esc(c.bio)}”</i></p></div>
  <div class="grid swact">${btn('swipe', '0', '✕ Skip', 'swipe left')}${btn('swipe', '1', '♥ Chat', 'swipe right', 'pri')}</div>`);
  dragCard($('#sheetRoot .swipe'));
}
function dragCard(el) {
  if (!el) return;
  let x0 = null;
  el.onpointerdown = e => {
    x0 = e.clientX;
    el.setPointerCapture(e.pointerId);
  };
  el.onpointermove = e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    el.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`;
    el.dataset.lean = dx > 40 ? 'yes' : dx < -40 ? 'no' : '';
  };
  el.onpointerup = el.onpointercancel = e => {
    if (x0 === null) return;
    const dx = e.type === 'pointerup' ? e.clientX - x0 : 0;
    x0 = null;
    el.style.transform = '';
    el.dataset.lean = '';
    if (Math.abs(dx) > 80) ACT.swipe(dx > 0 ? '1' : '0');
  };
  el.onkeydown = e => {
    if (e.key === 'ArrowRight') ACT.swipe('1');
    else if (e.key === 'ArrowLeft') ACT.swipe('0');
  };
}
ACT.lvSwipe = () => {
  if (age() < 18) return toast('Adults only');
  const d = deck();
  if (!d.card) {
    if (S.ap < 1) return toast('No action points left: age up first');
    S.ap--;
    d.left = 10;
    d.card = newCard();
    save();
  }
  deckSheet();
};
ACT.swipe = yes => {
  const d = deck(),
    c = d.card;
  if (!c || age() < 18) return;
  d.left--;
  d.card = d.left > 0 ? newCard() : null;
  const first = c.name.split(' ')[0];
  if (yes !== '1') {
    save();
    return deckSheet('Skipped ' + first + '.');
  }
  if (!chance(matchOdds(c.looks))) {
    save();
    return deckSheet(first + ' swiped left on you. Ouch.');
  }
  const n = mkNpc({ g: c.g, age: c.age, cat: 'contact', role: c.job, bond: between(20, 30) });
  Object.assign(n, { name: c.name, first, lk: c.lk, looks: c.looks, rel: 'dating' });
  logAdd('You matched with ' + n.name + '.', 'g');
  save();
  ACT.chat(n.id);
  toast('It’s a match!');
};
