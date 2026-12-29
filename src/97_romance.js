/* ===== romance for adults: ask them out, nights together (fade to black), sneaking around; and forced labour on your island ===== */
/* male characters only get romance with women, female characters only with men; "other" can date anyone */
const loveOk = n => (S.gender !== 'm' && S.gender !== 'f') || n.g !== S.gender;
const adultPair = n => n && n.alive && !n.pr && age() >= 18 && n.age >= 18 && loveOk(n) && (n.id === S.spouse || !isKin(n));
/* saves made before the rule: a same-gender partner stays in your life as a friend */
function fixLove() {
  for (const n of Object.values(S.ppl)) {
    if (loveOk(n) || !(n.id === S.spouse || n.official || n.rel === 'dating')) continue;
    if (n.id === S.spouse) {
      S.spouse = 0;
      n.cat = 'friend';
      n.role = 'Friend';
    }
    n.official = 0;
    n.rel = '';
    delete n.pend;
  }
}
const isMine = n => n.id === S.spouse || !!n.official;
const myPartners = not => Object.values(S.ppl).filter(p => p.alive && isMine(p) && p.id !== not);
const gfWord = n => (n.g === 'f' ? 'girlfriend' : 'boyfriend');
const NIGHT = [
  'You two forget the movie exists. The lights go out. Morning arrives far too soon.',
  'One kiss turns into the whole night. The rest is nobody else’s business.',
  'The door closes. Somewhere a phone buzzes and nobody cares.',
  'You wake up tangled in the blanket, grinning like idiots.',
];
function romanceBtns(n) {
  if (!adultPair(n)) return '';
  const b = (k, l, sub) => btn('rom', n.id + '|' + k, l, sub);
  let h = '';
  if (isMine(n))
    h =
      b('date', '🌹 Date night', money(cost(200))) +
      b('museum', '🏛️ Museum date', money(cost(60))) +
      b('safe', '🔥 Have sex', 'with protection · 1 AP') +
      b('raw', '🔥 Have sex, no protection', 'a baby is possible · 1 AP') +
      (n.official && n.id !== S.spouse ? b('dump', '💔 Break up') : '');
  else {
    h =
      (n.pend != null ? '' : b('ask', `💘 Wanna be my ${gfWord(n)}?`)) +
      b('date', '🌹 Take them to dinner', money(cost(200))) +
      b('museum', '🏛️ Take them to the museum', money(cost(60)));
    if (myPartners(n.id).length)
      h +=
        b('sneak', '🤫 Be sneaky', 'hook up behind their back · 1 AP') +
        b('sneakraw', '🤫 Be sneaky, no protection', 'a baby is possible · 1 AP');
  }
  return `<div class="mt">${h}</div>`;
}
/* they find out: the bond crashes, and a weak relationship ends */
function caughtCheating(n) {
  bump('caught');
  for (const p of myPartners(n.id)) {
    p.bond -= 40;
    remember(p, 'cheated on me', -40);
    if (p.bond < 30) {
      if (p.id === S.spouse) {
        p.cat = 'contact';
        p.role = 'Ex-spouse';
        S.spouse = 0;
      }
      p.official = 0;
      p.rel = '';
      logAdd(p.name + ' found out about ' + n.first + ' and left you.', 'b');
    } else logAdd(p.name + ' found out about ' + n.first + '.', 'b');
  }
  fx({ hap: -8, pub: -4 });
  if (S.fame > 20) publish(S.name + ' caught in an affair', 'home', 'bad');
}
ACT.rom = v => {
  const [id, k] = v.split('|'),
    n = S.ppl[id];
  if (!adultPair(n)) return;
  const sp = isMine(n);
  let mine,
    theirs,
    note = '',
    went = false;
  const grudge = k !== 'dump' && locked(n, 'block_romance');
  if (grudge) return refuseLocked(n, k, grudge);
  if (k === 'date' || k === 'museum') return goOut(n, k);
  if (k === 'ask' && !sp) {
    if (n.pend != null) return;
    mine = `So... wanna be my ${gfWord(n)}?`;
    remember(n, 'asked me out', 2);
    if (chance(clamp((n.bond - 20) / 100 + (S.looks - 50) / 250 + S.stats.C / 400, 0.05, 0.9))) {
      n.official = 1;
      n.rel = 'dating';
      n.bond = clamp(n.bond + 15, -100, 100);
      remember(n, 'said yes', 12);
      theirs = say(n, 'SAID_YES');
      note = `${n.first} is now your ${gfWord(n)}.`;
      logAdd(note, 'g');
      fx({ hap: 10 });
    } else if (n.bond >= 0) {
      n.pend = S.t;
      theirs = say(n, 'THINKING');
      note = 'Take them to dinner or the museum to get your answer.';
    } else theirs = say(n, 'SAID_NO');
  } else if ((k === 'safe' || k === 'raw') && sp) {
    if (S.ap < 1) return toast('No AP left this year');
    if (n.bond < 25) {
      mine = 'Stay over?';
      theirs = say(n, 'NIGHT_NO');
    } else {
      S.ap--;
      n.bond = clamp(n.bond + 8, -100, 100);
      fx({ hap: 8 });
      mine = 'Stay over tonight?';
      theirs = say(n, 'NIGHT_YES');
      went = true;
      note = pick(NIGHT);
    }
  } else if (k === 'dump' && sp && n.id !== S.spouse) {
    n.official = 0;
    n.rel = '';
    n.bond -= 30;
    mine = 'I think we should stop.';
    theirs = say(n, 'DUMPED');
  } else if ((k === 'sneak' || k === 'sneakraw') && !sp && myPartners(n.id).length) {
    if (S.ap < 1) return toast('No AP left this year');
    S.ap--;
    mine = 'Nobody has to know.';
    if (chance(clamp(0.3 + n.bond / 120 + (S.looks - 50) / 250, 0.1, 0.9))) {
      n.bond = clamp(n.bond + 10, -100, 100);
      fx({ hap: 6, m: -8 });
      theirs = say(n, 'SNEAK_OK');
      went = true;
      if (chance(0.35)) {
        caughtCheating(n);
        note = 'You were seen. It got back home before you did.';
      } else note = pick(NIGHT) + ' Nobody knows... yet.';
    } else {
      n.bond -= 6;
      theirs = say(n, 'SNEAK_NO');
    }
  } else return;
  save();
  render0();
  /* the night went ahead without protection: play for it */
  if (went && (k === 'raw' || k === 'sneakraw') && canConceive(n)) return startCell(n, note);
  chatSheet(n, [npcLine(n, mine, true), npcLine(n, theirs)], note);
};
askFirst('rom', v => String(v).endsWith('|dump') && 'Break up with them?');
/* ---- forced labour: it pays, and the world comes looking ---- */
const LABOUR_PAY = e =>
  e.labour ? crewPay(e) + Math.round((e.builds || []).reduce((s, id) => s + BUILDS.find(b => b[0] === id)[3], 0) * 0.4) : 0;
const labourCard = e =>
  age() < 18
    ? ''
    : `<div class="card"><h3>⛓️ Workforce</h3><p class="sm mut">${e.labour ? 'People are held here and worked without pay: ' + money(LABOUR_PAY(e)) + ' extra a year. Investigators are watching.' : 'Everyone on the island is paid.'}</p>${btn('labour', e.id + '', e.labour ? 'Free them and pay compensation' : 'Force people to work (slavery)', e.labour ? money(500000) : 'big money, huge risk', e.labour ? 'pri' : 'warn')}</div>`;
ACT.labour = id => {
  const e = myStuff().find(o => o.id === +id);
  if (!e || !isIsle(e) || age() < 18) return;
  if (e.labour) {
    if (!pay(500000)) return toast('You cannot afford the compensation');
    e.labour = 0;
    e.crew = [];
    fx({ m: 6 });
    logAdd('You freed the workers on your island.', 'g');
  } else {
    e.labour = 1;
    crewOf(e);
    fx({ m: -25, und: 15, hap: -4 });
    addHeat(15);
    logAdd('You started forcing people to work on your island.', 'b');
  }
  save();
  render();
  isleSheet(id);
};
askFirst('labour', id => {
  const e = myStuff().find(o => o.id === +id);
  return e && !e.labour && 'Enslave people on your island? Investigators, escapes and prison can follow.';
});
YEAR_HOOKS.push(() => {
  for (const e of myStuff()) {
    if (!e.labour) continue;
    addHeat(12);
    if (!chance(0.2)) continue;
    e.labour = 0;
    addHeat(30);
    const fine = Math.round(Math.max(1e6, S.cash * 0.25));
    S.cash = Math.max(0, S.cash - fine);
    fx({ pub: -30, fame: 6, hap: -10 });
    publish('Workers escape ' + S.name + '’s island and tell the world', 'world', 'bad');
    logAdd('The workers escaped and testified. You lost ' + money(fine) + ' and the police are coming.', 'b');
  }
});
