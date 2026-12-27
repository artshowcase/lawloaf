/* ===== the secretary: once you run something, one person reports everything and carries out orders ===== */
const isBoss = () => !!(co() || S.pres || S.rank > 0) && !inside() && !S.ended;
const secName = () => {
  const x = X();
  if (!x.sec) x.sec = makeName(C(S.loc).nm, S.gender === 'f' ? 'm' : 'f').first;
  return x.sec;
};
const secPeople = () =>
  Object.values(S.ppl)
    .filter(n => n.alive && n.age >= 18)
    .sort((a, b) => moodOf(a) + a.bond - (moodOf(b) + b.bond))
    .slice(0, 6);
function secSheet(note = '') {
  if (!isBoss()) return;
  const c = co(),
    ppl = secPeople(),
    cheapest =
      c &&
      indOf(c.ind)
        .parts.filter(k => c.parts[k] < 5)
        .sort((a, b) => partCost(c, a) - partCost(c, b))[0],
    report = [
      `Cash ${money(S.cash)}${S.debt > 0 ? ', debt ' + money(S.debt) : ''}.`,
      `Health ${Math.round(S.stats.H)}, happiness ${Math.round(S.hap)}.`,
      c
        ? `${esc(c.name)}: fund ${money(c.funds)}, ${c.inv.length} investors. ${c.sold === age() ? 'This year’s launch is done.' : 'No launch yet this year.'}`
        : '',
      S.pres ? `You hold office in ${esc(S.loc)}.` : '',
    ].filter(Boolean);
  sheet(`<h2>🗂️ ${esc(secName())}, your secretary</h2>${note}
  <div class="card sm">${report.map(r => `<p>${r}</p>`).join('')}</div>
  <h3 class="grp">What happened</h3><div class="card sm">${
    S.log
      .slice(0, 6)
      .map(l => `<p>${esc(l.x)}</p>`)
      .join('') || '<p>A quiet stretch.</p>'
  }${S.news
    .slice(0, 2)
    .map(n => `<p class="mut">News: ${esc(String(n.h).replace('{S}', S.name))}</p>`)
    .join('')}</div>
  <h3 class="grp">People to watch</h3>${
    ppl
      .map(
        n =>
          `<div class="card sm"><b>${esc(n.name)}</b> <span class="mut">${esc(n.role)} · bond ${Math.round(n.bond)}</span><div class="grid">${btn('secDo', 'gift|' + n.id, 'Send a gift', money(cost(500)))}${btn('chat', n.id, 'Put them through', 'talk now')}${btn('secDo', 'lean|' + n.id, 'Lean on them', 'fear up, bond down')}</div></div>`,
      )
      .join('') || '<p class="sm">Nobody yet.</p>'
  }
  <h3 class="grp">Orders</h3>${cheapest ? bar(c.funds >= partCost(c, cheapest), 'coDev', cheapest, 'Fund research: ' + PART[cheapest][0], money(partCost(c, cheapest))) : ''}
  ${c ? btn('coInv', '', 'Call the investors', 'open the list') + btn('company', '', 'Company desk', '') : ''}
  ${S.debt > 0 ? bar(S.cash > 0, 'secDo', 'debt', 'Pay the debt', money(Math.min(S.cash, S.debt))) : ''}
  ${bar(X().secDoc !== age() && S.cash >= cost(2000), 'secDo', 'doc', 'Book a doctor', money(cost(2000)) + ' · once a year')}`);
}
ACT.secretary = () => secSheet();
ACT.secDo = p => {
  const [k, id] = String(p).split('|'),
    n = id && S.ppl[id];
  if (!isBoss()) return;
  let say = '';
  const sent = (X().secGift = X().secGift || {});
  if (k === 'gift' && n) {
    if (sent[id] === age()) say = 'They already had one from you this year.';
    else if (S.cash < cost(500)) say = 'The account cannot cover it.';
    else {
      S.cash -= cost(500);
      sent[id] = age();
      n.bond = clamp(n.bond + 8);
      say = `Delivered. ${esc(n.first)} was pleased.`;
    }
  } else if (k === 'lean' && n) {
    n.fear = clamp(n.fear + 12);
    n.bond = clamp(n.bond - 8);
    fx({ m: -3 });
    say = `Message delivered. ${esc(n.first)} went very quiet.`;
  } else if (k === 'debt' && S.debt > 0) {
    const v = Math.min(S.cash, S.debt);
    S.cash -= v;
    S.debt -= v;
    say = 'Paid ' + money(v) + '.';
  } else if (k === 'doc' && X().secDoc !== age() && S.cash >= cost(2000)) {
    S.cash -= cost(2000);
    X().secDoc = age();
    fx({ H: 6 });
    say = 'Seen today. You feel better.';
  } else return;
  save();
  render();
  secSheet(coNote(say));
};
const secCard = () => (isBoss() ? `<div class="card">${btn('secretary', '', '🗂️ Secretary', 'Reports and orders')}</div>` : '');

/* ===== 18+ trash talk: grown-up players only, added on top of the usual lines ===== */
const SPICE = {
  pre: [
    ['cocky', 'Stretch first, sweetheart. You are about to get absolutely fucked up.'],
    ['confident', 'Hope you brought lube, because this is going to be rough on you.'],
  ],
  lost: [
    ['suspect', 'I can feel a vibrator on your ass down there! That’s the only way you saw that coming.'],
    ['rage', 'Holy shit. You just bent me over that board.'],
    ['doubt', 'Fuck me sideways, you actually did it.'],
    ['rage', 'You smug son of a bitch. You screwed me so hard I need a cigarette.'],
    ['suspect', 'Those hands are wired to something that buzzes, I know it.'],
  ],
  won: [
    ['cocky', 'That was quicker than your last date, wasn’t it?'],
    ['cocky', 'You play like you’ve got one hand down your pants.'],
    ['confident', 'Bend over and kiss that trophy goodbye.'],
    ['cocky', 'Cry about it, then take your sorry ass home.'],
    ['doubt', 'Good game? No. That was a goddamn massacre.'],
  ],
};
/* a one-time notice before the first life on this device */
function adultGate() {
  if (navigator.webdriver || lsGet('ll2_18')) return;
  const d = document.createElement('div');
  d.id = 'gate18';
  d.setAttribute('role', 'alertdialog');
  d.innerHTML =
    '<div><b>18+</b><p>This game has strong language, sexual jokes, crime and war. It is for adults only.</p><button class="btn pri">I am 18 or older</button></div>';
  d.querySelector('button').onclick = () => {
    lsSet('ll2_18', '1');
    d.remove();
  };
  document.body.appendChild(d);
}
