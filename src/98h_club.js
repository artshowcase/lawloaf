/* ===== the Millionaire Club, the town's boutique, thrift store and laundry, and the personal inventory on the Me tab ===== */
/* [name, class points, boutique price, colour, cut]; class 3 or more gets past the door */
const WEAR = {
  tux: ['Tuxedo', 5, 2400, '#16171c', 'tux'],
  lux: ['Luxury suit', 5, 6800, '#1d2a52', 'suit'],
  white: ['Ivory dinner suit', 5, 5200, '#e9e2cf', 'suit'],
  gown: ['Evening gown', 5, 4200, '#7a1f3d', 'gown'],
  trench: ['Trench coat', 4, 950, '#b99a68', 'trench'],
  velvet: ['Velvet blazer', 3, 620, '#3f2a5e', 'suit'],
  denim: ['Denim jacket', 1, 90, '#4a6f9e', 'jacket'],
  hoodie: ['Hoodie', 0, 45, '#6b6f76', 'hoodie'],
};
const BOUTIQUE = ['tux', 'lux', 'white', 'gown', 'trench', 'velvet'];
const THRIFT = ['tux', 'lux', 'gown', 'trench', 'velvet', 'denim', 'hoodie'];
const wd = () => (X().ward ||= { own: [], on: 0, n: 0, used: {} });
const worn = () => wd().own.find(i => i.id === wd().on) || null;
const wearPrice = (k, thrift) => cost(WEAR[k][2] * (thrift ? 0.18 : 1));
/* how convincing you look: the garment, less the dirt and a little less if second-hand */
const classNow = () => {
  const i = worn();
  return i ? Math.max(0, WEAR[i.k][1] - (i.clean < 40 ? 2 : i.clean < 70 ? 1 : 0) - (i.thrift ? 1 : 0)) : 0;
};
const realRich = () => S.cash >= 1e6;

function garment(k, w = 90) {
  const [name, , , c, cut] = WEAR[k],
    edge = 'stroke="#14100e" stroke-width="2" stroke-linejoin="round"',
    body = `<path d="M32 8L12 20 4 62l13 4 7-26v66h52V40l7 26 13-4-8-42-20-12-7 6h-22z" fill="${c}" ${edge}/>`,
    lapel = s =>
      `<path d="M39 10l11 40 11-40" fill="#f6f4ef" ${edge}/><path d="M39 10l-8 12 8 6-4 5 15 17zM61 10l8 12-8 6 4 5-15 17z" fill="${s}" ${edge}/>`,
    dots = (x, ys) =>
      ys.map(y => `<circle cx="${x}" cy="${y}" r="2.4" fill="#f1d9a0" stroke="#14100e" stroke-width="1"/>`).join('');
  const art = {
    tux:
      body +
      lapel('#34363f') +
      '<path d="M50 17l-10-6v12zM50 17l10-6v12z" fill="#0c0c0f"/><circle cx="50" cy="17" r="2.6" fill="#0c0c0f"/>' +
      dots(50, [60, 72]),
    suit:
      body +
      lapel(c) +
      '<path d="M47 14h6l3 26-6 9-6-9z" fill="#a3293a" stroke="#14100e"/>' +
      dots(50, [62, 74]) +
      '<path d="M62 46h10l-2 6h-8z" fill="#f6f4ef"/>',
    trench: `<path d="M32 8L11 20 3 68l13 4 8-30-6 72h64l-6-72 8 30 13-4-8-48-21-12-7 6h-22z" fill="${c}" ${edge}/><path d="M39 9l-13 17 14 4-5 8 15 12 15-12-5-8 14-4L61 9l-11 16z" fill="#a98a59" ${edge}/><rect x="21" y="66" width="58" height="9" fill="#7d6238" ${edge}/><rect x="44" y="65" width="12" height="11" fill="none" stroke="#f1d9a0" stroke-width="2.5"/><path d="M53 76l4 20-7-3zM14 23l14 5M86 23l-14 5M50 76v38" stroke="#7d6238" stroke-width="3" fill="none"/>${dots(40, [46, 57, 86, 100])}${dots(60, [46, 57, 86, 100])}`,
    gown: `<path d="M34 10q16 12 32 0l4 18-8 22 24 64H14l24-64-8-22z" fill="${c}" ${edge}/><path d="M38 50h24" stroke="#f1d9a0" stroke-width="4"/><path d="M44 58l-14 52M56 58l14 52M50 60v52" stroke="#ffffff" stroke-opacity=".2" stroke-width="3" fill="none"/>`,
    jacket:
      body +
      '<path d="M50 14v92M39 10l11 14 11-14M26 62h16v12H26zM58 62h16v12H58z" stroke="#e8c983" stroke-width="2" fill="none"/>',
    hoodie:
      body +
      `<path d="M36 9q14 26 28 0l8 6q-6 24-22 24T28 15z" fill="#54585f" ${edge}/><path d="M44 36v20M56 36v20" stroke="#e8e6e1" stroke-width="2.5"/><path d="M34 74h32l5 20H29z" fill="none" ${edge}/>`,
  }[cut];
  return `<svg viewBox="0 0 100 120" width="${w}" height="${Math.round(w * 1.2)}" role="img" aria-label="${name}">${art}</svg>`;
}
const paperDoll = () =>
  `<div class="c doll">${avatarHTML(S, 96)}${worn() ? `<div style="margin-top:-12px">${garment(worn().k, 110)}</div>` : ''}</div>`;
const wearRow = (i, extra) =>
  `<div class="card ward"><div class="row">${garment(i.k, 56)}<div><b>${WEAR[i.k][0]}</b><div class="mut sm">${i.thrift ? 'second-hand · ' : ''}${i.clean < 40 ? 'filthy' : i.clean < 70 ? 'creased' : 'clean'} (${i.clean}%)</div></div></div>${extra}</div>`;

/* ---------- inventory ---------- */
function invSheet(note = '') {
  const w = wd();
  sheet(`<h2>🎒 Personal inventory</h2>${note}${paperDoll()}
  ${findsHTML()}
  <h3>Wardrobe</h3>${
    w.own
      .map(i =>
        wearRow(
          i,
          `<div class="grid2">${btn('wearIt', i.id, w.on === i.id ? 'Take off' : 'Wear')}${btn('sellIt', i.id, 'Sell', money(Math.round(wearPrice(i.k, i.thrift) * 0.4)))}</div>`,
        ),
      )
      .join('') || '<p class="mut sm">Nothing hanging here yet. The boutique and thrift store sell clothes.</p>'
  }
  ${btn('invAssets', '', '🏠 Asset inventory', 'houses, cars, art and everything else you own')}${btn('closeSheet', '', 'Close')}`);
}
ACT.inv = () => invSheet();
ACT.invAssets = () => {
  closeSheet();
  ACT.hub('assets');
};
ACT.wearIt = id => {
  const w = wd();
  w.on = w.on === +id ? 0 : +id;
  save();
  render();
  invSheet();
};
ACT.sellIt = id => {
  const w = wd(),
    i = w.own.find(x => x.id === +id);
  if (!i) return;
  S.cash += Math.round(wearPrice(i.k, i.thrift) * 0.4);
  w.own = w.own.filter(x => x !== i);
  if (w.on === i.id) w.on = 0;
  save();
  render();
  invSheet();
};
askFirst('sellIt', () => 'Sell this piece for less than it cost?');

/* ---------- places around town: each is its own door ---------- */
const PLACES = {
  boutique: ['👔 Boutique', 'tuxedos, suits, gowns and trench coats'],
  thrift: ['🧥 Thrift store', 'second-hand and cheap'],
  laundry: ['🧺 Laundry', 'wash and press your clothes'],
  club: ['🎩 Millionaire Club', 'dress rich and talk bigger'],
};
let place = 'club';
const TALES = {
  oil: ['“My family is in oil.”', 0],
  yacht: ['“The yacht is being repainted.”', 0.05],
  moon: ['“I own a small piece of the moon.”', -0.2],
};
Object.assign(F, {
  C_DOOR: 'Good evening. Right this way.~Welcome back. Your table is ready.',
  C_TURNED: 'Sorry, members and their guests only.~Not dressed like that, I’m afraid.~The door is closed to you tonight.',
  C_BOUGHT: 'How wonderful. You must tell me more.~I knew you looked like old money.~Let me buy you a drink.',
  C_CAUGHT: 'That is not true, is it?~I know that family. You are not in it.~Security, please.',
  C_HELLO: 'I don’t think we’ve met. I’m always looking for good company.~You seem interesting. Sit with me.',
});
const doorOpen = () => realRich() || classNow() >= 3;
const tried = k => wd().used[k] === year();
const clubAct = (k, label, sub) => bar(!tried(k) && S.ap > 0, 'clubDo', k, label, tried(k) ? 'once a year' : sub);
function placeBody() {
  const w = wd();
  if (place === 'boutique' || place === 'thrift') {
    const t = place === 'thrift';
    return (
      `<p class="sm mut">${t ? 'Cheap, second-hand and in need of a wash. It looks one step less rich.' : 'Brand new, pressed and ready.'}</p>` +
      (t ? THRIFT : BOUTIQUE)
        .map(
          k =>
            `<div class="card ward"><div class="row">${garment(k, 56)}<div><b>${WEAR[k][0]}</b><div class="mut sm">class ${Math.max(0, WEAR[k][1] - (t ? 1 : 0))} of 5</div></div></div>${bar(S.cash >= wearPrice(k, t), 'clubBuy', k + '|' + (t ? 1 : 0), 'Buy', money(wearPrice(k, t)))}</div>`,
        )
        .join('')
    );
  }
  if (place === 'laundry')
    return (
      w.own
        .filter(i => i.clean < 100)
        .map(i => wearRow(i, bar(S.cash >= cost(25), 'clubWash', i.id, '🧺 Wash and press', money(cost(25)))))
        .join('') || '<p class="mut sm">Everything you own is already clean.</p>'
    );
  if (!doorOpen())
    return `<p><i>“${esc(say(null, 'C_TURNED'))}”</i></p><p class="sm mut">Wear something of class 3 or higher, or have ${money(1e6)} in cash.</p>`;
  return `<p><i>“${esc(say(null, 'C_DOOR'))}”</i></p><p class="sm mut">${realRich() ? 'You really are a millionaire.' : 'They think you are a millionaire. Try not to spoil it.'} Class ${classNow()} of 5.</p>
  ${clubAct('mingle', '🥂 Mingle', '1 AP · meet someone rich')}${Object.entries(TALES)
    .map(([k, [t]]) => clubAct(k, '🎩 ' + t, '1 AP · bluff'))
    .join('')}`;
}
function placeSheet(note = '') {
  sheet(`<h2>${PLACES[place][0]}</h2>${note}${placeBody()}${btn('closeSheet', '', 'Leave')}`);
}
const canVisit = p => age() >= (p === 'club' ? 18 : 13) && !inside();
ACT.place = p => {
  if (!PLACES[p]) return;
  if (!canVisit(p)) return toast(inside() ? 'Not from a cell' : 'You are too young');
  place = p;
  placeSheet();
};
ACT.clubBuy = p => {
  const [k, t] = p.split('|'),
    w = wd();
  if (!WEAR[k] || !pay(wearPrice(k, +t))) return;
  const i = { id: ++w.n, k, thrift: +t, clean: +t ? 35 : 100 };
  w.own.push(i);
  if (!w.on) w.on = i.id;
  save();
  render();
  placeSheet(`<p class="good">${WEAR[k][0]} added to your inventory.</p>`);
};
ACT.clubWash = id => {
  const i = wd().own.find(x => x.id === +id);
  if (!i || i.clean >= 100 || !pay(cost(25))) return;
  i.clean = 100;
  save();
  render();
  placeSheet(`<p class="good">Your ${WEAR[i.k][0].toLowerCase()} smells of soap again.</p>`);
};
ACT.clubDo = k => {
  const w = wd();
  if (age() < 18 || !doorOpen() || tried(k) || S.ap < 1 || (k !== 'mingle' && !TALES[k])) return;
  S.ap--;
  w.used[k] = year();
  const i = worn();
  if (i) i.clean = Math.max(0, i.clean - 8);
  let note;
  if (k === 'mingle') {
    const n = mkNpc({ age: between(28, 68), cat: 'contact', role: 'Club member', bond: 24 + classNow() * 4 });
    n.nw = between(20, 90) * 1e5;
    note = `<p><b>${esc(n.name)}</b>: “${esc(say(null, 'C_HELLO'))}”</p><p class="sm mut">Added to your people. Raise the bond to 50 and they can invest in your company.</p>`;
  } else if (chance(clamp(0.2 + classNow() * 0.11 + S.stats.C / 300 + TALES[k][1] + (realRich() ? 0.3 : 0), 0.05, 0.95))) {
    const tip = cost(between(3, 12) * (k === 'moon' ? 1500 : 500));
    S.cash += tip;
    fx({ fame: 2, hap: 5 });
    note = `<p><i>“${esc(say(null, 'C_BOUGHT'))}”</i></p><p class="good">They believe you. A new friend cuts you into a small deal: ${money(tip)}.</p>`;
  } else {
    fx({ pub: -4, hap: -5 });
    logAdd('You were caught pretending at the Millionaire Club.', 'b');
    note = `<p><i>“${esc(say(null, 'C_CAUGHT'))}”</i></p><p class="bad">You are walked to the door.</p>`;
  }
  save();
  render();
  placeSheet(note);
};
/* clothes crease while you wear them */
YEAR_HOOKS.unshift(() => {
  const i = S.flags && X().ward ? worn() : null;
  if (i) i.clean = Math.max(0, i.clean - 25);
});
const invMe = VIEW.me;
VIEW.me = el => {
  invMe(el);
  const i = worn();
  el.firstElementChild.insertAdjacentHTML(
    'afterend',
    `<div class="card"><h3>Belongings</h3>${btn('inv', '', '🎒 Personal inventory', i ? 'wearing: ' + WEAR[i.k][0] : wd().own.length + ' pieces of clothing and your assets')}</div>`,
  );
};
const townLife = VIEW.life;
VIEW.life = el => {
  townLife(el);
  const open = Object.entries(PLACES).filter(([k]) => canVisit(k));
  if (open.length)
    el.insertAdjacentHTML(
      'beforeend',
      `<div class="card"><h3>Around town</h3>${open.map(([k, [t, sub]]) => btn('place', k, t, sub)).join('')}</div>`,
    );
};
