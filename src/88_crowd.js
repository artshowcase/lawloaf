/* ===== the street: strangers who have something to say to you ===== */
const CR_SAY = [
  ['Be friendly', 2, 'CROWD_WARM'],
  ['Crack a joke', 0, 'CROWD_JOKE'],
  ['Brush them off', -2, 'CROWD_BRUSH'],
];
function crowdRoll() {
  const x = X(),
    c = C(S.loc),
    a = age(),
    out = [];
  for (let i = 0; i < 5; i++) {
    const g = pick(['m', 'f']),
      ag = a < 18 ? clamp(a + between(-2, 2), 4, 17) : between(19, 70);
    out.push({
      g,
      age: a < 3 ? between(20, 75) : ag,
      name: makeName(c.nm, g).first,
      lk: lookRandom(g),
      line: say(null, 'CROWD'),
      done: 0,
    });
  }
  x.crowd = { t: S.t, l: out };
}
function crowdCard() {
  const x = X();
  if (!x.crowd || x.crowd.t !== S.t) crowdRoll();
  return `<div class="card"><h3>Around you</h3>${
    x.crowd.l
      .map((p, i) =>
        p.done
          ? ''
          : `<button class="btn who" data-a="crowd" data-p="${i}">${avatarHTML({ look: p.lk, age: p.age, g: p.g }, 40)}<span><b>${esc(p.name)}</b><small>${esc(p.line)}</small></span></button>`,
      )
      .join('') || '<div class="mut sm">Everyone has said their piece.</div>'
  }</div>`;
}
function crowdSheet(i, said) {
  const p = X().crowd?.l[i];
  if (!p) return;
  sheet(
    `<div class="c">${avatarHTML({ look: p.lk, age: p.age, g: p.g }, 96)}</div><h2 class="c">${esc(p.name)}</h2>${bubbleHTML({ t: p.line, en: p.line, lang: 'en' })}${
      said
        ? bubbleHTML({ t: said[0], en: said[0], lang: 'en' }, 1) +
          bubbleHTML({ t: said[1], en: said[1], lang: 'en' }) +
          (p.age >= 4 && age() >= 6 && !p.kept ? btn('crowdKeep', i + '', 'Keep in touch', 'adds them to your people') : '')
        : CR_SAY.map((s, k) => btn('crowdSay', i + '|' + k, s[0])).join('')
    }${btn('closeSheet', '', said ? 'Walk on' : 'Ignore')}`,
  );
}
ACT.crowd = i => crowdSheet(+i);
ACT.crowdSay = v => {
  const [i, k] = v.split('|').map(Number),
    p = X().crowd?.l[i];
  if (!p || p.done) return;
  p.done = 1;
  p.warm = CR_SAY[k][1];
  if (p.warm > 0) fx({ pub: 0.5, hap: 1 });
  else if (p.warm < 0) fx({ pub: -0.5 });
  else fx({ C: 0.3 });
  save();
  crowdSheet(i, [say(null, 'ME_' + CR_SAY[k][2]), say(null, CR_SAY[k][2])]);
};
ACT.crowdKeep = i => {
  const p = X().crowd?.l[+i];
  if (!p || p.kept) return;
  p.kept = 1;
  const n = mkNpc({
    cn: S.loc,
    g: p.g,
    age: p.age,
    cat: 'contact',
    role: 'Someone from the street',
    bond: 15 + (p.warm || 0) * 6,
  });
  n.lk = p.lk;
  if (!usedNames('usedFirstNames').has(p.name)) {
    n.name = p.name + ' ' + n.name.split(' ').slice(-1)[0];
    n.first = p.name;
    NameDeck.claim(n);
  }
  toast(n.first + ' saved your number');
  save();
  closeSheet();
  render();
};
