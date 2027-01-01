/* ===== found items, papers in your inventory, your own gang, owning the prison, naming things, and working on minds ===== */
const underName = id =>
  ($('#' + id)?.value || '')
    .replace(/[<>&"'`\\]/g, '')
    .trim()
    .slice(0, 30);
const redo = () => (save(), render());

/* ---------- found items ---------- */
const RARITY = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic', 'GOD RARE'];
const ODDS = [55, 25, 12, 5, 2, 0.8, 0.2];
/* rarity, icon, name, what using it does, sale price */
const FINDS = [
  [0, '🪙', 'Old coin', 'luck', 40],
  [0, '🍫', 'Energy bar', 'snack', 5],
  [1, '🩹', 'First aid kit', 'heal', 150],
  [1, '📘', 'Marked-up textbook', 'smart', 120],
  [2, '⌚', 'Silver watch', 'charm', 4000],
  [2, '💊', 'Doctor’s tonic', 'tonic', 3000],
  [3, '🗝️', 'Guard’s spare key', 'half', 20000],
  [4, '📜', 'A judge’s old favour', 'favour', 250000],
  [5, '🖼️', 'Lost masterpiece', 'rich', 8000000],
  [6, '👑', 'The God Seal', 'god', 100000000],
];
const FIND_USES = {
  luck: 'a small windfall',
  snack: 'a little health',
  heal: 'health +25',
  smart: 'intellect +5',
  charm: 'someone close likes you much more',
  tonic: 'health and looks up',
  half: 'halves your prison time',
  favour: 'ends a prison term or a pending case',
  rich: 'just sell it',
  god: 'everything maxed, free, and untouchable',
};
const bag = () => (X().finds = X().finds || []);
function rollFind() {
  let r = rnd() * 100,
    tier = 0;
  while (tier < ODDS.length - 1 && r >= ODDS[tier]) r -= ODDS[tier++];
  return FINDS.indexOf(pick(FINDS.filter(f => f[0] === tier)));
}
function findScene(i = rollFind()) {
  const [tier, icon, name] = FINDS[i];
  return {
    icon,
    title: 'You found an item',
    body: `<p><b>${name}</b> · <span class="${tier > 3 ? 'good' : 'mut'}">${RARITY[tier]}</span></p><p><i>“Maybe this will help me in future.”</i></p>`,
    choices: [
      { t: 'Keep it', do: () => (bag().push(i), 'It goes in your inventory.') },
      { t: 'Leave it', do: () => 'You walk on.' },
    ],
  };
}
let findsHTML = () => {
  const d = papers(),
    docs = [
      d.id && ['🪪', 'National ID', d.id.no],
      d.pp && ['🛂', 'Passport', d.pp.no],
      ...Object.keys(d.visa || {})
        .filter(hasVisa)
        .map(n => ['🛃', 'Visa', n]),
    ].filter(Boolean);
  return `<h3>Documents</h3>${docs.map(([i, k, v]) => `<div class="card"><div class="rowx"><span>${i} ${k}</span><b>${esc(v)}</b></div></div>`).join('') || '<p class="mut sm">No papers yet. Get them at the ID office.</p>'}
  <h3>Found items</h3>${
    bag()
      .map((f, n) => {
        const [tier, icon, name, use, price] = FINDS[f];
        return `<div class="card"><b>${icon} ${name}</b><div class="mut sm">${RARITY[tier]} · ${FIND_USES[use]}</div><div class="grid2">${use === 'rich' ? '' : btn('ugUse', n, 'Use')}${btn('ugSell', n, 'Sell', money(price))}</div></div>`;
      })
      .join('') || '<p class="mut sm">Nothing yet. Things turn up as the years pass.</p>'
  }`;
};
ACT.ugSell = n => {
  const f = bag()[+n];
  if (f === undefined) return;
  bag().splice(+n, 1);
  earn(FINDS[f][4]);
  redo();
  invSheet(`<p class="good">Sold for ${money(FINDS[f][4])}.</p>`);
};
function freeNow() {
  S.flags.inside = 0;
  S.pend = (S.pend || []).filter(q => !['hearing', 'charged'].includes(q.type));
}
ACT.ugUse = n => {
  const f = bag()[+n];
  if (f === undefined) return;
  const use = FINDS[f][3];
  if (use === 'half' && !inside()) return toast('Save it for when you are inside');
  bag().splice(+n, 1);
  if (use === 'luck') earn(between(50, 500));
  if (use === 'snack') fx({ H: 5 });
  if (use === 'heal') fx({ H: 25 });
  if (use === 'smart') fx({ I: 5 });
  if (use === 'tonic') (fx({ H: 40 }), (S.stats.L = clamp((S.stats.L || 50) + 8)));
  if (use === 'charm') {
    const p = pick(Object.values(S.ppl).filter(p => p.alive) || []);
    if (p) p.bond = clamp(p.bond + 30);
  }
  if (use === 'half') S.flags.inside -= Math.ceil((S.flags.inside - S.t) / 2);
  if (use === 'favour') freeNow();
  if (use === 'god') {
    freeNow();
    for (const [k] of STATS) S.stats[k] = 100;
    fx({ hap: 100, H: 100 });
    earn(1e8);
    S.flags.ward = 100;
  }
  redo();
  invSheet(`<p class="good">Used: ${FINDS[f][2]}.</p>`);
};
/* ahead of the other yearly hooks, and quiet in the test suite */
YEAR_HOOKS.unshift(a => {
  if (NPCE.auto && a >= 6 && chance(0.35)) queueScene(findScene());
});

/* ---------- the sentence comes last: answer everything else first ---------- */
const lastScene = nextScene;
nextScene = function (note) {
  const held = SCQ.filter(s => s.last);
  if (!held.length || held.length === SCQ.length) return lastScene(note);
  SCQ = SCQ.filter(s => !s.last);
  lastScene(note);
  SCQ.push(...held);
};
const lastHearing = CQ.hearing,
  lastCharged = CQ.charged,
  lastArrest = CQ.arrest_you;
const asLast = sc => sc && Object.assign(sc, { last: 1 });
CQ.hearing = it => asLast(lastHearing(it));
CQ.charged = it => asLast(lastCharged(it));
CQ.arrest_you = it => asLast(lastArrest(it));

/* ---------- your gang ---------- */
const gang = () => X().gang;
const FAME = [
  [70, 'legendary'],
  [30, 'feared'],
  [10, 'known'],
  [0, 'unheard of'],
];
const fameWord = f => FAME.find(x => f >= x[0])[1];
/* a new reputation reaches the people who know you, and they remember it */
function gangFame(d) {
  const g = gang(),
    was = fameWord(g.fame);
  g.fame = clamp(g.fame + d);
  const now = fameWord(g.fame);
  if (now === was) return;
  for (const n of Object.values(S.ppl)
    .filter(n => n.alive && !n.pr)
    .sort((x, y) => y.bond - x.bond)
    .slice(0, 40)) {
    const p = npcePersona('npc:' + n.id);
    if (!p) continue;
    const likes = /greedy|proud|cruel|bold/.test(p.cs.traits[0]);
    npceKeep(
      p,
      `${S.name} runs a gang called ${g.name}, and it is ${now} now. ${likes ? 'Being close to that is useful.' : 'That worries me.'}`,
    );
    n.bond = clamp(n.bond + (likes ? 3 : -3));
  }
  logAdd(g.name + ' is now ' + now + '. People talk.', 'n');
}
ACT.ugGangNew = () => {
  const name = underName('gangName');
  if (gang() || age() < 16) return;
  if (!name) return toast('Type a name for your gang');
  X().gang = { name, n: 1, fame: 0 };
  logAdd('You founded ' + name + '.', 'n');
  redo();
};
ACT.ugGangName = () => {
  const name = underName('gangName');
  if (!gang() || !name) return toast('Type the new name');
  gang().name = name;
  redo();
};
ACT.ugRecruit = () => {
  if (!gang() || S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const ok = chance(clamp(0.35 + S.stats.C / 200 + gang().fame / 300, 0, 0.95));
  if (ok) gang().n += between(1, 3);
  gangFame(ok ? 4 : 0);
  toast(ok ? 'New faces join ' + gang().name : 'Nobody bites this time');
  redo();
};
ACT.ugJob = () => {
  const g = gang();
  if (!g || S.ap < 1) return toast('No AP left this year');
  S.ap--;
  const pay_ = Math.round(between(300, 900) * g.n);
  fx({ und: 4, m: -4 });
  gangFame(8);
  if (inside()) {
    S.flags.ward = clamp((S.flags.ward || 0) + 8);
    S.cash += Math.round(pay_ / 3);
    toast(g.name + ' runs the block now');
  } else if (chance(clamp(0.18 - g.n / 300, 0.04, 0.18))) {
    queueScene({ icon: '🚔', title: 'The job went wrong', body: charge(between(12, 36)) });
  } else {
    S.dirty = (S.dirty || 0) + pay_;
    toast('Your cut: ' + money(pay_));
  }
  redo();
};
let gangCard = function () {
  const g = gang(),
    box = `<input id="gangName" style="width:100%" maxlength="30" aria-label="Gang name" placeholder="Name your gang">`;
  if (!g) return age() < 16 ? '' : `<div class="card"><h3>Your gang</h3>${box}${btn('ugGangNew', '', 'Found a gang')}</div>`;
  return `<div class="card"><h3>${esc(g.name)}</h3><div class="sm mut">${g.n} members · ${fameWord(g.fame)}</div>${meter(g.fame, 'Fame')}${btn('ugRecruit', '', 'Recruit', '1 AP')}${btn('ugJob', '', inside() ? 'Take over the block' : 'Run a job', '1 AP')}${box}${btn('ugGangName', '', 'Rename')}</div>`;
};

/* ---------- the warden, and the day the prison becomes your house ---------- */
const ownsPrison = () => (S.flags.ward || 0) >= 100;
const underBlocks = jailBlocks;
jailBlocks = a => !/^(ug|inv$)/.test(a) && underBlocks(a) && !ownsPrison();
const WARD = [
  ['pay', 'Pay the warden', 'money talks'],
  ['small', 'Make the warden look small', 'needs 3 in your gang'],
  ['charm', 'Win the warden over', 'Charisma'],
];
ACT.ugWard = k => {
  if (!inside() || ownsPrison()) return;
  let d = 0;
  if (k === 'pay') {
    if (!pay(cost(10000), true)) return;
    d = 25;
  } else {
    if (k === 'small' && !(gang()?.n >= 3)) return toast('Build your gang to 3 first');
    if (S.ap < 1) return toast('No AP left this year');
    S.ap--;
    if (k === 'small') {
      if (chance(0.25)) {
        S.flags.inside += 6;
        toast('He hits back: six more months');
      } else d = 22;
    } else d = chance(0.3 + S.stats.C / 200) ? 15 : 0;
  }
  S.flags.ward = clamp((S.flags.ward || 0) + d);
  if (ownsPrison()) {
    logAdd('The warden works for you now. The prison is your house.', 'g');
    if (gang()) gangFame(25);
  }
  redo();
};
function wardCard() {
  if (ownsPrison())
    return '<div class="card"><h3>👑 Your house</h3><p class="sm good">The warden answers to you. Nothing is locked: do whatever you like from in here.</p></div>';
  return `<div class="card"><h3>The warden</h3>${meter(S.flags.ward || 0, 'Your control')}${WARD.map(w => btn('ugWard', w[0], w[1], w[0] === 'pay' ? money(cost(10000)) : w[2])).join('')}</div>`;
}
const underLife = VIEW.life;
VIEW.life = el => {
  underLife(el);
  if (!inside()) return void el.insertAdjacentHTML('beforeend', gangCard());
  /* locked up, the prison comes first, not the free-world cards */
  el.insertAdjacentHTML('afterbegin', wardCard() + gangCard());
  const cell = el.querySelector('[data-a="cell"]')?.closest('.card');
  if (cell) el.prepend(cell);
};
PRISON.splice(
  PRISON.findIndex(x => x[0] === 'gang'),
  1,
);

/* ---------- your company, your name for it ---------- */
const underCo = coSheet;
coSheet = function (note) {
  underCo(note);
  if (co())
    $('#npcChat, #sheetRoot h2')
      ?.closest('.rowx')
      ?.insertAdjacentHTML(
        'afterend',
        `<div class="row"><input id="coNameIn" maxlength="30" aria-label="Company name" placeholder="Rename your company" style="flex:3">${btn('ugCoName', '', 'Rename')}</div>`,
      );
};
ACT.ugCoName = () => {
  const name = underName('coNameIn');
  if (!co() || !name) return toast('Type the new name');
  co().name = name;
  save();
  coSheet();
};

/* ---------- working on their mind ---------- */
const mindOf = n => (n.manip = n.manip || { belief: '', hold: 0, sus: 0 });
const patienceOf = n => 45 + (npceHash(n.name + 'wait') % 45);
const canWork = n => n && n.alive && n.age >= 18 && age() >= 18;
const partners = () => Object.values(S.ppl).filter(p => p.alive && (p.official || S.spouse === p.id));
function mindWork(id, note = '') {
  const n = S.ppl[id];
  if (!canWork(n)) return;
  const m = mindOf(n),
    wary = m.sus >= 40;
  sheet(`<h2>🧠 ${esc(n.first)}</h2>${note}${meter(m.hold, 'How much they believe you')}${meter(m.sus, 'Suspicion', m.sus >= 40 ? 'bad' : '')}
  ${wary ? `<p class="bad">${esc(n.first)} is starting to suspect you.</p>` : ''}
  <input id="beliefIn" maxlength="120" aria-label="What they should believe" placeholder="What should they believe?" value="${esc(m.belief)}">
  ${btn('ugMindDo', id + '|push', wary ? 'Keep convincing them' : 'Convince them', '1 AP')}
  ${btn('ugMindDo', id + '|grow', 'Help them grow', '1 AP · trust up, suspicion down')}
  ${btn('ugMindDo', id + '|use', 'Use them', 'needs belief 40 · money or a recruit')}
  ${wary ? btn('ugMindDo', id + '|sink', 'Sabotage yourself to look innocent', 'costs you money and standing') : ''}
  ${btn('npcChat', 'npc:' + id, 'Back to the chat', '', 'pri')}`);
}
ACT.ugMind = id => mindWork(id);
ACT.ugMindDo = v => {
  const [id, k] = String(v).split('|'),
    n = S.ppl[id];
  if (!canWork(n)) return;
  const m = mindOf(n),
    typed = underName('beliefIn') || m.belief;
  if (typed !== m.belief) ((m.belief = typed), (m.hold = Math.round(m.hold / 2)));
  let note = '';
  if (k === 'push' || k === 'grow') {
    if (k === 'push' && !m.belief) return toast('Type what they should believe');
    if (S.ap < 1) return toast('No AP left this year');
    S.ap--;
  }
  if (k === 'push') {
    const ok = chance(clamp(0.3 + S.stats.C / 180 - m.sus / 250, 0.05, 0.95));
    m.hold = clamp(m.hold + (ok ? between(12, 25) : 0));
    m.sus = clamp(m.sus + (ok ? between(5, 12) : between(12, 22)));
    note = ok ? 'It sinks in.' : 'They give you a long look.';
    const p = ok && m.hold >= 40 && npcePersona('npc:' + id);
    if (p) npceKeep(p, `I have come to believe: ${m.belief}`);
  } else if (k === 'grow') {
    m.sus = clamp(m.sus - 15);
    m.hold = clamp(m.hold + 5);
    n.bond = clamp(n.bond + 8);
    m.grown = (m.grown || 0) + 1;
    note = 'They get better at what they do, and they thank you for it.';
  } else if (k === 'use') {
    if (m.hold < 40) return toast('They do not believe you enough yet');
    if (m.used === age()) return toast('Not twice in one year');
    m.used = age();
    m.sus = clamp(m.sus + 18);
    fx({ m: -5 });
    if (gang() && chance(0.5)) {
      gang().n++;
      note = 'They join your gang, sure it was their own idea.';
    } else {
      const got = between(500, 4000) * (1 + (m.grown || 0));
      S.cash += got;
      note = 'They hand over ' + money(got) + ', happy to help.';
    }
  } else if (k === 'sink') {
    const lost = Math.round(Math.max(0, S.cash) * 0.15);
    S.cash -= lost;
    fx({ pub: -6, hap: -5 });
    m.sus = clamp(m.sus - 35);
    note = `You stage your own bad week and lose ${money(lost)}. They feel sorry for you.`;
  }
  save();
  if (m.sus >= patienceOf(n)) return void (closeSheet(), queueScene(confrontScene(id)));
  mindWork(id, `<p>${note}</p>`);
};
function confrontScene(id) {
  const n = S.ppl[id],
    m = mindOf(n),
    two = partners().length > 1 && (n.official || S.spouse === id),
    charge_ = two
      ? 'You are seeing someone else, and you have been playing with my head.'
      : 'You have been manipulating me. I can see it now.';
  const keep = x => {
    const p = npcePersona('npc:' + id);
    if (p) npceKeep(p, x);
  };
  const leave = () => {
    n.bond = 0;
    n.official = 0;
    if (S.spouse === id) S.spouse = null;
    addFoe(n.name, two ? 'caught you cheating' : 'caught you manipulating them');
    keep(`${S.name} used me. I am done.`);
    return `${esc(n.first)} walks out of your life.`;
  };
  return {
    icon: '💢',
    title: n.first + ' confronts you',
    body: `<p><b>${esc(n.first)}:</b> “${charge_}”</p>`,
    choices: [
      {
        t: 'Admit it',
        do: () => {
          m.sus = 20;
          m.hold = 0;
          fx({ m: 6 });
          if (chance(two ? 0.3 : 0.65))
            return ((n.bond = clamp(n.bond - 25)), keep(`${S.name} admitted it to my face.`), 'It hurts them, but they stay.');
          return leave();
        },
      },
      {
        t: 'Deny everything',
        do: () => {
          if (chance(clamp(0.2 + S.stats.C / 200 - (two ? 0.15 : 0), 0.05, 0.75)))
            return ((m.sus = 30), 'They doubt themselves instead.');
          return leave();
        },
      },
      { t: 'Let them go', do: leave },
    ],
  };
}
const underActions = npceActions;
npceActions = function (p) {
  return (p.kind === 'npc' && canWork(p.who) ? btn('ugMind', p.who.id, '🧠 Work on their mind') : '') + underActions(p);
};
const underPrompt = mindPrompt;
mindPrompt = function (p) {
  const m = p.kind === 'npc' && p.who.manip,
    g = gang();
  return `${g ? `The player runs a gang called ${g.name} (${fameWord(g.fame)}). ` : ''}${m && m.hold >= 40 ? `You honestly believe: ${m.belief}. ` : ''}${m && m.sus >= 40 ? 'You suspect the player is manipulating you, and your patience is running out. ' : ''}
${underPrompt(p)}`;
};
/* two partners do not stay a secret for ever */
YEAR_HOOKS.unshift(() => {
  if (!NPCE.auto) return;
  const two = partners().filter(canWork);
  if (two.length > 1 && chance(0.2)) queueScene(confrontScene(pick(two).id));
});
