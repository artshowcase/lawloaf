/* ===== romance for adults: ask them out, nights together (fade to black), sneaking around; and forced labour on your island ===== */
const adultPair = n => n && n.alive && !n.pr && age() >= 18 && n.age >= 18 && (n.id === S.spouse || !isKin(n));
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
      b('date', '🌹 Date night', '$200') +
      b('safe', '🔥 Have sex', 'with protection · 1 AP') +
      b('raw', '🔥 Have sex, no protection', 'a baby is possible · 1 AP') +
      (n.official && n.id !== S.spouse ? b('dump', '💔 Break up') : '');
  else {
    h = b('ask', `💘 Wanna be my ${gfWord(n)}?`);
    if (myPartners(n.id).length) h += b('sneak', '🤫 Be sneaky', 'hook up behind their back · 1 AP');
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
    note = '';
  if (k === 'ask' && !sp) {
    if (n.asked === S.t) return toast('Give them some time first');
    n.asked = S.t;
    mine = `So... wanna be my ${gfWord(n)}?`;
    if (chance(clamp(0.25 + n.bond / 100 + (S.looks - 50) / 250 + S.stats.C / 400, 0.1, 0.95))) {
      n.official = 1;
      n.rel = 'dating';
      n.bond = clamp(n.bond + 15, -100, 100);
      theirs = 'Took you long enough. Yes.';
      note = `${n.first} is now your ${gfWord(n)}.`;
      logAdd(note, 'g');
      fx({ hap: 10 });
    } else {
      n.bond -= 3;
      theirs = 'Not yet. Take me somewhere first.';
    }
  } else if (k === 'date' && sp) {
    if (!pay(200)) return toast('You cannot afford it');
    n.bond = clamp(n.bond + (n.dated === S.t ? 1 : 9), -100, 100);
    n.dated = S.t;
    fx({ hap: 3 });
    mine = 'Dinner. My treat.';
    theirs = pick(['You clean up nicely.', 'Do we have to go home yet?', 'I am stealing your fries.']);
  } else if ((k === 'safe' || k === 'raw') && sp) {
    if (S.ap < 1) return toast('No AP left this year');
    if (n.bond < 25) {
      mine = 'Stay over?';
      theirs = 'Not in the mood. Be nicer to me first.';
    } else {
      S.ap--;
      n.bond = clamp(n.bond + 8, -100, 100);
      fx({ hap: 8 });
      mine = 'Stay over tonight?';
      theirs = 'Lock the door.';
      note = pick(NIGHT);
      if (k === 'raw' && n.g !== S.gender && !X().preg && age() < 55 && chance(0.35)) {
        X().preg = { due: S.t + 9, who: n.id };
        note += ' A few weeks later: a positive pregnancy test.';
        logAdd('A baby is on the way with ' + n.name + '.', 'g');
      }
    }
  } else if (k === 'dump' && sp && n.id !== S.spouse) {
    n.official = 0;
    n.rel = '';
    n.bond -= 30;
    mine = 'I think we should stop.';
    theirs = 'Wow. Okay. Delete my number.';
  } else if (k === 'sneak' && !sp && myPartners(n.id).length) {
    if (S.ap < 1) return toast('No AP left this year');
    S.ap--;
    mine = 'Nobody has to know.';
    if (chance(clamp(0.3 + n.bond / 120 + (S.looks - 50) / 250, 0.1, 0.9))) {
      n.bond = clamp(n.bond + 10, -100, 100);
      fx({ hap: 6, m: -8 });
      theirs = 'Then do not leave your phone face up.';
      if (chance(0.35)) {
        caughtCheating(n);
        note = 'You were seen. It got back home before you did.';
      } else note = pick(NIGHT) + ' Nobody knows... yet.';
    } else {
      n.bond -= 6;
      theirs = 'You are taken. Go home.';
    }
  } else return;
  save();
  render0();
  chatSheet(n, [npcLine(n, mine, true), npcLine(n, theirs)], note);
};
askFirst('rom', v => String(v).endsWith('|dump') && 'Break up with them?');
MONTH_HOOKS.push(() => {
  const p = S && X().preg;
  if (!p || S.t < p.due) return;
  delete X().preg;
  const k = mkNpc({ age: 0, cat: 'family', role: 'Child', bond: 70 });
  k.name = k.first + ' ' + S.name.split(' ').slice(-1)[0];
  k.nw = 0;
  S.fam.push(k.id);
  fx({ hap: 8 });
  logAdd('Your child is born: ' + k.name + '.', 'g');
});

/* ---- forced labour: it pays, and the world comes looking ---- */
const LABOUR_PAY = e =>
  e.labour ? 800000 + Math.round((e.builds || []).reduce((s, id) => s + BUILDS.find(b => b[0] === id)[3], 0) * 0.4) : 0;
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
    fx({ m: 6 });
    logAdd('You freed the workers on your island.', 'g');
  } else {
    e.labour = 1;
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
