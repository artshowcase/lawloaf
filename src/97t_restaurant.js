/* ===== the restaurant: a real menu, a bill, company at the table, tips, regulars and things that happen ===== */
/* id, course, name, price, happiness, health */
const DISHES = [
  ['soup', 'Starters', 'Soup of the day', 9, 2, 2],
  ['salad', 'Starters', 'Garden salad', 11, 1, 4],
  ['bread', 'Starters', 'Warm bread and butter', 5, 2, 0],
  ['noodle', 'Mains', 'House noodles', 18, 5, 1],
  ['fish', 'Mains', 'Grilled fish', 26, 4, 5],
  ['steak', 'Mains', 'Steak and potatoes', 45, 8, 2],
  ['veg', 'Mains', 'Roast vegetables', 16, 3, 6],
  ['lobster', 'Mains', 'Whole lobster', 120, 12, 2],
  ['cake', 'Desserts', 'Chocolate cake', 10, 5, -1],
  ['fruit', 'Desserts', 'Fresh fruit', 8, 2, 3],
  ['tea', 'Drinks', 'Iced tea', 4, 1, 0],
  ['juice', 'Drinks', 'Squeezed juice', 7, 2, 2],
];
const dishPrice = d => Math.max(1, Math.round(d[3] * econ()));
let TABLE = { order: [], guest: '', tip: 10 };
const guestOk = p => p && p.alive && !p.pr && p.cat !== 'memorial' && p.cat !== 'rival';
const favOf = p => DISHES[npceHash(p.name + 'fav') % DISHES.length];
const special = () => DISHES[npceHash(S.loc + S.t) % DISHES.length];
const visits = () => (X().meals || {})[S.loc] || 0;
function bill() {
  const heads = TABLE.guest ? 2 : 1,
    food =
      TABLE.order.reduce((s, id) => {
        const d = DISHES.find(x => x[0] === id);
        return s + dishPrice(d) * (d === special() ? 0.75 : 1);
      }, 0) * heads,
    free = visits() >= 5 && TABLE.order.includes('cake') ? dishPrice(DISHES.find(d => d[0] === 'cake')) : 0;
  const net = Math.max(0, Math.round(food - free));
  return { net, tip: Math.round((net * TABLE.tip) / 100), total: net + Math.round((net * TABLE.tip) / 100) };
}
function restSheet(note = '') {
  const w = staffOf('restaurant'),
    g = S.ppl[TABLE.guest],
    b = bill(),
    people = Object.values(S.ppl)
      .filter(guestOk)
      .sort((x, y) => y.bond - x.bond)
      .slice(0, 20),
    chip = (a, p, label, on) =>
      `<button class="btn" style="margin:0" aria-pressed="${!!on}" data-a="${a}" data-p="${p}">${on ? '✓ ' : ''}${label}</button>`;
  sheet(`<h2>🍽️ Restaurant</h2>${note}<div class="rowx">${avatarHTML(w, 56)}<span><b>${esc(w.name)}</b><small class="mut" style="display:block">Your waiter · ${visits() >= 5 ? 'you are a regular, cake is free' : 'visit ' + (5 - visits()) + ' more times to be a regular'}</small></span></div>
  ${btn('npcChat', `staff:${S.loc}:restaurant`, '💬 Talk to your waiter')}
  <p class="sm good">Today’s special: ${special()[2]}, 25% off.</p>
  ${[...new Set(DISHES.map(d => d[1]))]
    .map(
      c =>
        `<h3>${c}</h3><div class="grid">${DISHES.filter(d => d[1] === c)
          .map(d => chip('rsAdd', d[0], `${d[2]}<small>${money(dishPrice(d))}</small>`, TABLE.order.includes(d[0])))
          .join('')}</div>`,
    )
    .join('')}
  <h3>Who is with you?</h3><select id="rsWho" aria-label="Bring someone" style="width:100%"><option value="">Just me</option>${people.map(p => `<option value="${p.id}" ${p.id === TABLE.guest ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>${btn('rsGuest', '', 'Invite them', 'they eat what you order')}
  ${g ? `<p class="sm mut">${esc(g.first)} loves: ${favOf(g)[2]}.</p>` : ''}
  <h3>Tip</h3><div class="grid">${[0, 10, 25].map(t => chip('rsTip', t, t + '%', TABLE.tip === t)).join('')}</div>
  <div class="rowx"><span>Bill${g ? ' for two' : ''}</span><b>${money(b.total)}</b></div>
  ${btn('rsEat', '', 'Eat and pay', '', 'pri')}${btn('rsRun', '', 'Eat and run without paying', 'a crime', 'warn')}${btn('closeSheet', '', 'Leave')}`);
}
const restSvc = ACT.svc;
ACT.svc = k => {
  if (k !== 'restaurant') return restSvc(k);
  if (inside()) return toast('Not from a cell');
  if (age() < SERVICES.restaurant[0]) return toast('You are too young for that counter');
  TABLE = { order: [], guest: '', tip: 10 };
  restSheet();
};
ACT.rsAdd = id => {
  if (!DISHES.some(d => d[0] === id)) return;
  TABLE.order = TABLE.order.includes(id) ? TABLE.order.filter(x => x !== id) : [...TABLE.order, id];
  restSheet();
};
ACT.rsGuest = () => {
  const id = $('#rsWho').value;
  TABLE.guest = guestOk(S.ppl[id]) ? id : '';
  restSheet();
};
ACT.rsTip = t => {
  TABLE.tip = [0, 10, 25].includes(+t) ? +t : 10;
  restSheet();
};
function meal(paid) {
  if (inside() || age() < SERVICES.restaurant[0]) return;
  if (!TABLE.order.length) return toast('Order something first');
  if (X().mealT === S.t) return toast('You are still full. Come back next month');
  const b = bill(),
    g = S.ppl[TABLE.guest],
    w = staffOf('restaurant'),
    first = esc(w.name.split(' ')[0]),
    items = TABLE.order.map(id => DISHES.find(d => d[0] === id));
  if (paid && !pay(b.total)) return;
  X().mealT = S.t;
  (X().meals = X().meals || {})[S.loc] = visits() + 1;
  const got = fx({
    hap: Math.min(
      18,
      items.reduce((s, d) => s + d[4], 0),
    ),
    H: Math.min(
      10,
      items.reduce((s, d) => s + d[5], 0),
    ),
  });
  const lines = [];
  if (guestOk(g)) {
    const loved = items.includes(favOf(g));
    g.bond = clamp(g.bond + (loved ? 12 : 6));
    lines.push(loved ? `${esc(g.first)} lights up: you ordered their favourite.` : `${esc(g.first)} enjoys the company.`);
    const p = npcePersona('npc:' + g.id);
    if (p) npceKeep(p, `${S.name} took me out to eat${loved ? ' and remembered my favourite' : ''}.`);
  }
  if (!paid) {
    fx({ m: -6, und: 5 });
    if (chance(0.45)) lines.push(`${first} follows you out with a police officer.` + charge(between(1, 4)));
    else lines.push(`You slip out. ${first} will remember your face.`);
  } else {
    lines.push(
      TABLE.tip >= 25
        ? `${first}: “That is very kind. Your table is always ready.”`
        : TABLE.tip
          ? `${first}: “Thank you, come again.”`
          : `${first} looks at the empty tip tray, then at you.`,
    );
    if ((S.fame || 0) >= 30 && chance(0.4)) (fx({ fame: 2 }), lines.push('A table nearby asks for a photo with you.'));
    else if (chance(0.08)) (fx({ H: -6 }), lines.push('Something did not agree with you. A long night.'));
    else if (chance(0.06)) lines.push('The chef sends out a dish on the house.');
  }
  logAdd(paid ? `You ate out in ${S.loc}${g ? ' with ' + g.first : ''}.` : 'You ran out on a restaurant bill.');
  save();
  render();
  sheet(
    `<h2>🍽️ ${items.map(d => d[2]).join(', ')}</h2>${lines.map(l => `<p>${l}</p>`).join('')}${chips(got)}${btn('closeSheet', '', 'Done', '', 'pri')}`,
  );
}
ACT.rsEat = () => meal(true);
ACT.rsRun = () => meal(false);
