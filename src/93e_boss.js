/* ===== the secretary and company seats: nobody works for you until you pick them ===== */
const NO_JOB = ['Child', 'Student', 'Unemployed', 'Law graduate', 'Exile', 'Former President', 'Med student', 'Retired'];
const hasJob = () => age() >= 18 && !!(co() || S.pres || !NO_JOB.includes(S.job)) && !inside() && !S.ended;
/* seat id: [title, what filling it does] */
const SEATS = {
  ceo: ['CEO', 'a fellow as CEO brings 5% more buyers'],
  acc: ['Accountant', 'production runs cost 3% less'],
  sec: ['Secretary', 'reports and orders'],
};
/* a seat holds 'me' or a person's id; one person may hold several */
const seated = v => (v === 'me' || (S.ppl[v] && S.ppl[v].alive) ? v : null);
const seatOf = k => seated(co() ? (co().roles || {})[k] : X()[k + 'Seat']);
const seatName = v => (v === 'me' ? 'You' : S.ppl[v].first);
const secName = () => seatName(seatOf('sec'));
const isBoss = () => hasJob() && !!seatOf('sec');
const fellows = () =>
  Object.values(S.ppl)
    .filter(n => n.alive && n.age >= 18 && !n.pr && n.cat !== 'held' && n.cat !== 'slave' && n.bond >= 30)
    .sort((a, b) => b.bond - a.bond)
    .slice(0, 10);
const seatOpen = k => hasJob() && !!SEATS[k] && (!!co() || k === 'sec');
function seatSheet(k, note = '') {
  if (!seatOpen(k)) return;
  sheet(`<h2>Who is your ${SEATS[k][0]}?</h2>${note}<p class="sm mut">${SEATS[k][1]}. Anyone can hold more than one seat.</p>
  ${btn('seat', k + '|me', 'Me', 'do it yourself')}${fellows()
    .map(n => btn('seat', k + '|' + n.id, esc(n.name), `${esc(n.role)} · bond ${Math.round(n.bond)}`))
    .join('')}${btn('seatFind', k, 'Find someone new', '1 AP')}`);
}
ACT.seatPick = k => seatSheet(k);
ACT.seat = p => {
  const [k, v] = String(p).split('|'),
    who = v === 'me' ? 'me' : S.ppl[v] && S.ppl[v].id;
  if (!seatOpen(k) || !seated(who)) return;
  if (who !== 'me') {
    if (!fellows().includes(S.ppl[who])) return;
    const grudge = locked(S.ppl[who], 'block_favors');
    if (grudge) return refuseLocked(S.ppl[who], 'favor', grudge);
  }
  if (co()) (co().roles = co().roles || {})[k] = who;
  else X()[k + 'Seat'] = who;
  logAdd(seatName(who) + (who === 'me' ? ' take' : ' takes') + ' the ' + SEATS[k][0] + ' seat.', 'g');
  save();
  render();
  co() ? coSheet() : closeSheet();
};
ACT.seatFind = k => {
  if (!seatOpen(k)) return;
  if (S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const n = mkNpc({ cn: S.loc, age: between(21, 55), cat: 'work', bond: between(32, 45) });
  save();
  render();
  seatSheet(k, coNote(`${esc(n.name)} answered the ad.`));
};
const seatRows = () =>
  Object.entries(SEATS)
    .map(([k, [n, why]]) => btn('seatPick', k, n + ': ' + (seatOf(k) ? esc(seatName(seatOf(k))) : 'empty'), why))
    .join('');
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
  sheet(`<h2>🗂️ ${seatOf('sec') === 'me' ? 'You are your own secretary' : esc(secName()) + ', your secretary'}</h2>${note}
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
const secCard = () =>
  !hasJob()
    ? ''
    : `<div class="card">${seatOf('sec') ? btn('secretary', '', '🗂️ Secretary', 'Reports and orders') : btn('seatPick', 'sec', 'Hire a secretary', 'nobody does your reports yet')}</div>`;

/* a one-time notice before the first life on this device */
function adultGate() {
  if (navigator.webdriver || lsGet('civ_18')) return;
  const d = document.createElement('div');
  d.id = 'gate18';
  d.setAttribute('role', 'alertdialog');
  d.innerHTML =
    '<div><b>18+</b><p>This game has strong language, sexual jokes, crime and war. It is for adults only.</p><button class="btn pri">I am 18 or older</button></div>';
  d.querySelector('button').onclick = () => {
    lsSet('civ_18', '1');
    d.remove();
    /* if loading already finished, the reveal was waiting for this */
    if (!$('#boot')) introShow();
  };
  document.body.appendChild(d);
}
