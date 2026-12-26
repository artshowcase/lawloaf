/* the people who work for you: ministers, house staff, and what you can do with each */
const STAFFJOBS = {
  bodyguard: ['🛡️ Bodyguard', 8e4, 'keeps you breathing'],
  assistant: ['📋 Assistant', 6e4, '+1 action point, once a month'],
  butler: ['☕ Butler', 5e4, 'keeps you sane'],
  chef: ['🍳 Private chef', 7e4, 'keeps you healthy'],
  driver: ['🚗 Driver', 4e4, 'hears everything'],
  fixer: ['🕶️ Fixer', 25e4, 'makes problems quieter'],
};
const myCrew = () =>
  Object.values(S.ppl).filter(n => n.alive && !n.pr && n.cat === 'staff' && (n.hired || (S.pres && S.pres.cab.includes(n.id))));
const loyOf = n => (n.loy = n.loy ?? between(35, 75));
const moveLoy = (n, v) => (n.loy = clamp(loyOf(n) + v));
/* [key, label, sub] */
const STAFFACTS = [
  ['report', '📋 Ask for a report', 'what are they hearing?'],
  ['praise', '👏 Praise their work', 'free, once a month'],
  ['bonus', '💰 Give a bonus', '$50K'],
  ['order', '🎯 Give an order', 'what their job is for'],
  ['scold', '😠 Tear into them', 'faster work, less love'],
  ['fire', '🚪 Fire them', 'they may talk'],
];
function staffButtons(n) {
  if (!myCrew().includes(n)) return '';
  const l = loyOf(n);
  return `<div class="card"><h3>Works for you</h3>${meter(l, 'Loyalty', l > 60 ? 'good' : l < 35 ? 'bad' : 'warn')}<div class="grid2">${STAFFACTS.map(([k, t, s]) => btn('staff', n.id + '|' + k, t, s)).join('')}</div></div>`;
}
const ORDERS = {
  bodyguard: [() => fx({ S: 2 }), 'They sweep the house and find a listening device in the fruit bowl.'],
  assistant: [() => (S.ap += 1), 'Your week is reorganised. You find a free hour.'],
  butler: [() => fx({ hap: 6 }), 'Tea, a warm towel, and no questions.'],
  chef: [() => fx({ H: 5, hap: 3 }), 'Dinner is ridiculous. You feel ten years younger.'],
  driver: [() => fx({ I: 2 }), 'They take the long way and tell you who has been visiting whom.'],
  fixer: [() => (addHeat(-20), fx({ und: 3 })), 'Files go missing. Witnesses remember nothing.'],
  cabinet: [() => fx({ app: 3, pol: 2 }), 'They work through the night and hand you a win for the evening news.'],
};
const STAFF_GOSSIP = [
  [
    'Someone in this building is writing a book about you.',
    'The markets like you more than your mother does.',
    'Your rival had lunch with a journalist. Twice.',
  ],
  [
    'People are saying you have not slept. They are right.',
    'The staff canteen votes for you. Narrowly.',
    'There is a rumour about the island. I killed it.',
  ],
  [
    'I would follow you into a burning building. Not happily.',
    'They offered me money to talk. I took the lunch and said nothing.',
    'You are safe this week. I cannot promise the next.',
  ],
];
ACT.staff = v => {
  const [id, k] = v.split('|'),
    n = S.ppl[id];
  if (!n || !myCrew().includes(n)) return;
  const done = (n.done = n.done || {});
  if (k !== 'fire' && done[k] === S.t) return toast('Once a month is enough');
  if (k === 'bonus' && !pay(5e4)) return toast('You cannot afford it');
  done[k] = S.t;
  let line = '';
  if (k === 'report') line = pick(STAFF_GOSSIP[loyOf(n) < 35 ? 0 : loyOf(n) < 65 ? 1 : 2]);
  else if (k === 'praise') {
    moveLoy(n, 7);
    line = pick([
      'Thank you. I will pretend I did not nearly cry.',
      'Nobody has said that to me in years.',
      'Noted. Framed. On my wall.',
    ]);
  } else if (k === 'bonus') {
    moveLoy(n, 15);
    line = pick(['Now THAT is leadership.', 'My children will learn your name.', 'For this I will lie to anyone you like.']);
  } else if (k === 'scold') {
    moveLoy(n, -14);
    n.fear = clamp(n.fear + 20);
    fx({ pol: 1 });
    line = pick([
      'Yes. Sorry. Right away.',
      'I see. I will remember this exact tone.',
      'My resignation letter just got a second paragraph.',
    ]);
  } else if (k === 'order') {
    const job = ORDERS[n.hired] || ORDERS.cabinet;
    if (loyOf(n) < 20 && chance(0.6)) line = 'No. Find someone else to do it.';
    else {
      job[0]();
      line = job[1];
    }
  } else if (k === 'fire') {
    const angry = loyOf(n) < 45;
    if (n.hired) {
      delete n.hired;
      n.cat = angry ? 'rival' : 'contact';
    } else {
      /* a minister is replaced at once */
      const next = mkNpc({ cn: S.loc, age: between(38, 60), role: n.cab, cat: 'staff', cls: 'rich' });
      next.cab = n.cab;
      S.pres.cab[S.pres.cab.indexOf(n.id)] = next.id;
      n.cat = angry ? 'rival' : 'contact';
    }
    if (angry) {
      fx({ pub: -8 });
      publish('Former staffer of ' + S.name + ' tells all', 'home', 'bad');
    }
    save();
    render();
    closeSheet();
    return toast(n.name + (angry ? ' left and called a journalist' : ' cleared their desk'));
  }
  remember(n, k === 'scold' ? 'was shouted at' : 'worked for you', k === 'scold' ? -6 : 2);
  logAdd(n.name + ': ' + line, k === 'scold' ? 'b' : 'n');
  save();
  render();
  chatSheet(n, [npcLine(n, line)], '');
};
ACT.hire = k => {
  const j = STAFFJOBS[k];
  if (!j || age() < 18 || myCrew().some(n => n.hired === k)) return;
  if (!pay(j[1])) return toast('You cannot afford the first year');
  const n = mkNpc({ cn: S.loc, age: between(22, 62), role: j[0].replace(/^\S+ /, ''), cat: 'staff', bond: 20 });
  n.hired = k;
  n.loy = between(45, 70);
  logAdd('You hired ' + n.name + ' as your ' + n.role.toLowerCase() + '.', 'g');
  save();
  render();
  staffSheet(`<p class="good">${esc(n.first)} starts today.</p>`);
};
function staffSheet(note = '') {
  const crew = myCrew();
  sheet(
    `<h2>👥 Your people</h2>${note}${crew.length ? `<div class="card">${crew.map(n => `<button class="say" data-a="chat" data-p="${n.id}">${avatarHTML(n, 44)}<span><b>${esc(n.name)}</b><small>${esc(n.role)} · loyalty ${Math.round(loyOf(n))}</small></span></button>`).join('')}</div>` : '<p class="mut">Nobody works for you yet.</p>'}${
      age() < 18
        ? ''
        : `<h3>Hire</h3>${Object.entries(STAFFJOBS)
            .filter(([k]) => !crew.some(n => n.hired === k))
            .map(([k, j]) => btn('hire', k, j[0], money(j[1]) + ' a year · ' + j[2]))
            .join('')}`
    }${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.staffList = () => staffSheet();
/* after a strike the cabinet room is not silent */
function cabinetSays(kind, t) {
  const crew = S.pres ? myCrew().filter(n => !n.hired) : [];
  if (!crew.length) return '';
  const two = [...crew].sort(() => rnd() - 0.5).slice(0, 2);
  return `<div class="card react"><h3>🏛️ Your cabinet</h3>${two
    .map(n => {
      const loyal = loyOf(n) > 55;
      moveLoy(n, loyal ? 2 : kind === 'm' ? -4 : -15);
      const line = loyal
        ? pick([
            'Clean. Decisive. I have a statement ready that blames them.',
            'History will need a good editor. I know one.',
            'I am with you. I have to be, have you seen this?',
          ])
        : pick([
            `I did not sign up to erase people in ${t}.`,
            'I need some air. And possibly a lawyer.',
            'My daughter asked what I do at work. What do I tell her?',
          ]);
      return `<button class="say" data-a="chat" data-p="${n.id}">${avatarHTML(n, 44)}<span><b>${esc(n.name)}</b><small>${esc(n.role)}</small><q>${esc(line)}</q></span></button>`;
    })
    .join('')}</div>`;
}
/* wages, and the disloyal find ways to make you pay */
/* first in line: the family's yearly news stays last */
YEAR_HOOKS.unshift(() => {
  for (const n of myCrew()) {
    moveLoy(n, -3);
    if (!n.hired) continue;
    const wage = STAFFJOBS[n.hired][1];
    if (!pay(wage)) {
      delete n.hired;
      n.cat = 'rival';
      logAdd(n.name + ' quit over unpaid wages.', 'b');
      continue;
    }
    if (n.hired === 'bodyguard') fx({ H: 1 });
    else if (n.hired === 'chef') fx({ H: 2 });
    else if (n.hired === 'butler') fx({ hap: 3 });
    if (loyOf(n) < 25 && chance(0.35)) {
      const took = Math.round(S.cash * 0.08);
      S.cash -= took;
      logAdd(n.name + ' emptied a drawer: ' + money(took) + ' is gone.', 'b');
    }
  }
});
MONTH_HOOKS.push(() => {
  if (myCrew().some(n => n.hired === 'assistant')) S.ap += 1;
});
