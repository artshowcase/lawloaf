/* ===== Civilized: favours that come back, people with goals and circles, heirs who keep their family ===== */
Object.assign(MEMKEY, {
  'helped them': ['grateful', [], 15, 'circle_only', 'the time you pulled me through'],
  'turned them down': ['let down', [], 6, 'secret', 'the day you turned me away'],
  'kept a promise': ['grateful', [], 20, 'circle_only', 'you keeping your word'],
  'broke a promise': ['hurt', ['block_favors', 'refuse_loans'], 8, 'circle_only', 'the promise you never kept'],
  'favour returned': ['warm', [], 5, 'secret', 'being able to pay you back'],
});
Object.assign(MEMSAY, {
  'helped them': 'You helped them through a hard time',
  'turned them down': 'You turned them down',
  'kept a promise': 'You kept your promise',
  'broke a promise': 'You broke a promise',
  'favour returned': 'They paid you back',
});

/* ---------- what drives a person ---------- */
const CV_DREAM = {
  ambitious: 'run something of their own',
  greedy: 'never worry about money again',
  loyal: 'keep the people they love together',
  kind: 'be useful to the people around them',
  honest: 'be able to look back without shame',
  cruel: 'never be the weak one again',
  lazy: 'find an easy, comfortable life',
  clever: 'understand how things really work',
  proud: 'be somebody people speak well of',
  paranoid: 'feel safe for once',
};
function cvGoal(n) {
  const h = n.hist?.at(-1),
    x = h && S.t - h.t < 36 ? h.x : '';
  if (/lost their job/.test(x)) return ['find work again', 'Security'];
  if (/money trouble/.test(x)) return ['get back on their feet', 'Money'];
  if (/started seeing|married/.test(x)) return ['make this relationship work', 'Belonging'];
  if (/baby/.test(x)) return ['keep a growing family going', 'Family duty'];
  if (/split/.test(x)) return ['get over the split', 'Belonging'];
  if (n.age < 18) return ['get through school', 'Belonging'];
  if (n.age >= 65) return ['stay healthy and see family', 'Health'];
  return n.job ? ['get better at their job', 'Achievement'] : ['find something worth doing', 'Autonomy'];
}
const cvRoutine = n =>
  n.pr || away(n)
    ? 'Out of reach for now'
    : n.age < 18
      ? 'School on weekdays, home in the evenings'
      : n.age >= 65
        ? 'Home most days, errands in the morning'
        : n.job
          ? 'At work on weekdays, free evenings and weekends'
          : 'Looking for work, around most days';
const cvFamiliar = n =>
  Math.round(clamp(((S.t - (n.met || 0)) / 12) * 4 + (n.mem || []).length * 3 + (isKin(n) ? 40 : 0), 0, 100));
const CV_SOURCE = { public: 'it was public', circle: 'through family and friends', secret: 'a rumour, maybe wrong' };

const cvPersonBase = ACT.person;
ACT.person = id => {
  cvPersonBase(id);
  const n = S.ppl[id],
    close = $('#sheetRoot .sheet')?.lastElementChild;
  if (!n || !close) return;
  const [goal, need] = cvGoal(n),
    p = n.alive && npcePersona('npc:' + id),
    heard = p ? npceFacts(p).slice(0, 5) : [],
    ties = Object.entries(n.ties || {})
      .map(([k, v]) => S.ppl[k] && `<p>${v === 'friend' ? 'Friends with' : 'Fell out with'} ${esc(S.ppl[k].name)}</p>`)
      .filter(Boolean),
    owe = n.owe > 0 ? 'They owe you one' : n.promise ? 'You promised them help' : '';
  close.insertAdjacentHTML(
    'beforebegin',
    `<div class="card sm">${meter(cvFamiliar(n), 'Familiarity', '')}${
      n.alive
        ? `<p><b>Wants:</b> ${goal}. Some day: ${CV_DREAM[n.trait] || 'a quiet life'}.</p><p><b>Needs most:</b> ${need}</p><p><b>Routine:</b> ${cvRoutine(n)}</p>`
        : ''
    }${owe ? `<p><b>${owe}.</b></p>` : ''}</div>
    ${ties.length ? `<div class="card log"><h3>Their circle</h3>${ties.join('')}</div>` : ''}
    ${heard.length ? `<div class="card log"><h3>What they have heard</h3>${heard.map(f => `<p>${esc(f.x)}<br><small class="mut">${CV_SOURCE[f.v]}</small></p>`).join('')}</div>` : ''}
    ${n.alive && n.promise ? btn('cvKeep', id, 'Keep your promise', '1 action point') : ''}`,
  );
};
ACT.cvKeep = id => {
  const n = S.ppl[id];
  if (!n?.alive || !n.promise) return;
  if (S.ap < 1) return toast('No action points left this year');
  S.ap--;
  delete n.promise;
  remember(n, 'kept a promise', 25, '');
  n.bond = clamp(n.bond + 10, -100, 100);
  n.owe = (n.owe || 0) + 1;
  n.owedAt = S.t;
  logAdd('You kept your promise to ' + n.first + '.', 'g');
  save();
  ACT.person(id);
};

/* ---------- favours: asked rarely, and remembered both ways ---------- */
function cvHelp(n, w) {
  n.owe = (n.owe || 0) + 1;
  n.owedAt = S.t;
  remember(n, 'helped them', w, '');
  n.bond = clamp(n.bond + 8, -100, 100);
}
function cvAsk(n, what) {
  const sum = Math.round(800 * econ());
  X().askAt = S.t;
  queueScene({
    icon: '🤝',
    title: n.first + ' needs help',
    body: `<p>${esc(n.name)} ${what} and asks whether you can help.</p>`,
    choices: [
      {
        t: 'Lend ' + money(sum),
        sub: 'costs money, they will not forget',
        do: () => {
          if (!pay(sum)) return '<p>You do not have it. They tell you it is all right.</p>';
          cvHelp(n, 20);
          return `<p>${esc(n.first)} holds on to your hand a little longer than usual.</p>`;
        },
      },
      {
        t: 'Give them your time',
        sub: '1 action point',
        do: () => {
          if (S.ap < 1) return '<p>You have no time left this year.</p>';
          S.ap--;
          cvHelp(n, 12);
          return '<p>Forms, phone calls, one long evening. It helps.</p>';
        },
      },
      {
        t: 'Promise to help later',
        sub: 'you have two years',
        do: () => {
          n.promise = { t: S.t };
          return '<p>They believe you. Open their story when you are ready.</p>';
        },
      },
      {
        t: 'Say no',
        do: () => {
          remember(n, 'turned them down', -15, '');
          n.bond = clamp(n.bond - 8, -100, 100);
          return '<p>They nod and do not ask twice.</p>';
        },
      },
    ],
  });
}
function cvYear() {
  /* people keep arriving, so a long life does not end in an empty room */
  const near = Object.values(S.ppl).filter(n => n.alive && !n.pr && n.cat !== 'staff').length;
  if (near < 5 && age() >= 6 && !inside() && chance(0.4)) {
    const role = age() < 18 ? 'Classmate' : S.job && S.job !== 'Unemployed' && age() < 66 ? 'Colleague' : 'Neighbour',
      n = mkNpc({ age: Math.max(6, age() + between(-2, age() < 18 ? 1 : 8)), role, cat: 'contact', bond: between(25, 45) });
    logAdd(`You got to know ${n.name}, a ${role.toLowerCase()}.`, 'g');
  }
  const all = Object.values(S.ppl).filter(n => n.alive && !n.pr && n.cat !== 'staff');
  for (const n of all) {
    if (n.promise && S.t - n.promise.t >= 24) {
      delete n.promise;
      remember(n, 'broke a promise', -25, '');
      n.bond = clamp(n.bond - 12, -100, 100);
      logAdd(`${n.first} stopped waiting for the help you promised.`, 'b');
    }
    if (n.owe > 0 && n.age >= 18 && S.t - n.owedAt >= 24 && (S.cash < 1000 * econ() || S.stats.H < 40 || chance(0.1))) {
      n.owe--;
      n.owedAt = S.t;
      const sum = Math.round(900 * econ());
      S.cash += sum;
      fx({ hap: 5 });
      remember(n, 'favour returned', 8, '');
      logAdd(`${n.first} paid you back for helping them: ${money(sum)}.`, 'g');
    }
  }
  if (age() >= 16 && !inside() && S.t - (X().askAt ?? -99) >= 36) {
    const n = all.find(
      n =>
        n.bond >= 45 &&
        n.age >= 18 &&
        !(n.cat === 'parent' && age() < 25) &&
        /money trouble|lost their job/.test(n.hist?.at(-1)?.x || '') &&
        S.t - n.hist.at(-1).t <= 12,
    );
    if (n) cvAsk(n, /job/.test(n.hist.at(-1).x) ? 'lost their job' : 'is in money trouble');
  }
  /* they also know each other: friendships form and break without you */
  const others = all.filter(n => !isKin(n) && n.age >= 6 && n.cat !== 'rival');
  if (others.length > 1 && chance(0.2)) {
    const a = pick(others),
      b = others.find(b => b !== a && Math.abs(b.age - a.age) <= 8);
    if (b) {
      const was = a.ties?.[b.id],
        now = was === 'friend' && chance(0.4) ? 'out' : was ? null : 'friend';
      if (now) {
        (a.ties || (a.ties = {}))[b.id] = now;
        (b.ties || (b.ties = {}))[a.id] = now;
        if (a.bond >= 45 || b.bond >= 45)
          logAdd(`${a.first} ${now === 'friend' ? 'became friends with' : 'fell out with'} ${b.first}.`);
      }
    }
  }
}
YEAR_HOOKS.unshift(cvYear);

/* ---------- the year, told through your people ---------- */
const cvRecapBase = makeRecap;
makeRecap = function (o, a) {
  const r = cvRecapBase(o, a);
  r.people = Object.values(S.ppl)
    .filter(n => n.alive && n.hist?.at(-1)?.t > o.t && (isKin(n) || n.bond >= 35))
    .slice(0, 4)
    .map(n => `${n.first} ${n.hist.at(-1).x}.`);
  r.lines = r.lines.filter(l => !r.people.includes(l.x));
  r.why = [
    a > 40 && S.stats.H < o.st.H && 'Your health dipped: age is catching up.',
    S.hap < o.h - 8 && S.cash <= 0 && 'Being broke is wearing you down.',
  ].filter(Boolean);
  return r;
};
const cvViewBase = VIEW.life;
VIEW.life = el => {
  cvViewBase(el);
  if (!RECAP?.people) return;
  el.querySelector('.card.recap')?.insertAdjacentHTML(
    'beforeend',
    RECAP.why.map(w => `<p class="sm mut">${w}</p>`).join('') +
      (RECAP.people.length ? `<h3>Your people</h3>${RECAP.people.map(x => `<p>${esc(x)}</p>`).join('')}` : ''),
  );
};
/* say why a moment went the way it did */
const cvChatBase = chatSheet;
chatSheet = function (n, lines, res) {
  cvChatBase(n, lines, res);
  if (!res) return;
  const r = wdRel(n),
    why =
      r.resentment > 30
        ? 'They are still holding something against you.'
        : moodOf(n) < -25
          ? 'They are in a bad mood with you.'
          : r.closeness < 25
            ? 'You two are not close yet.'
            : '';
  if (why) $('#sheetRoot .card.sm:not(.memc)')?.insertAdjacentHTML('beforeend', `<p class="sm mut">${why}</p>`);
};

/* ---------- heirs keep their family and what came before ---------- */
const cvHeirBase = ACT.heir;
ACT.heir = id => {
  const old = S,
    k = old.ppl[id];
  const sibs = Object.values(old.ppl).filter(n => n.alive && n.role === 'Child' && n.id !== id),
    story = ((old.flags.x || {}).story || []).map(l => ({ a: Math.max(0, Math.floor(l.t / 12)), x: l.x })),
    past = [...((old.flags.x || {}).past || []), { name: old.name, rows: story.slice(-60) }].slice(-5),
    spouse = old.spouse && old.ppl[old.spouse];
  cvHeirBase(id);
  if (S === old) return;
  const keep = (to, from) =>
    Object.assign(to, {
      name: from.name,
      first: from.first,
      look: from.look,
      lk: from.lk,
      trait: from.trait,
      job: from.job,
      path: from.path,
      hist: from.hist,
    });
  for (const s of sibs) {
    const n = keep(mkNpc({ cn: s.cn, g: s.g, age: s.age, role: s.g === 'f' ? 'Sister' : 'Brother', cat: 'family', bond: 55 }), s);
    NameDeck.claim(n);
    S.fam.push(n.id);
  }
  const parent = spouse?.alive && S.fam.map(i => S.ppl[i]).find(n => n.cat === 'parent' && n.name === spouse.name);
  if (parent) keep(parent, spouse);
  X().past = past;
  if (k.bond >= 70) {
    fx({ I: 4, C: 4 });
    logAdd('What ' + old.name + ' taught you at home stayed with you.', 'g');
  }
  save();
  render();
};
const cvStoryBase = ACT.story;
ACT.story = () => {
  cvStoryBase();
  const past = X().past || [];
  if (past.length)
    $('#sheetRoot .log')?.insertAdjacentHTML(
      'beforeend',
      [...past]
        .reverse()
        .map(
          f =>
            `<details><summary>Before you: ${esc(f.name)}</summary>${f.rows.map(r => `<p>Age ${r.a}: ${esc(r.x)}</p>`).join('')}</details>`,
        )
        .join(''),
    );
};

/* ---------- ordinary years, different at each stage ---------- */
const cvEv = (a, b, key, title, text, ...c) => EV.push([a, b, 'cv_' + key, title, text, c]);
cvEv(
  4,
  9,
  'bday',
  'Birthday',
  'Your family asks what you want this year.',
  ['A party', { hap: 8, C: 2 }, 'It is loud and wonderful.'],
  ['One good book', { I: 4, hap: 3 }, 'You read it twice.'],
);
cvEv(
  6,
  11,
  'hobby',
  'After school',
  'There is room for one new hobby.',
  ['Join a team', { S: 4, H: 2 }, 'You come home muddy and pleased.'],
  ['Learn an instrument', { C: 3, I: 2 }, 'The neighbours suffer, then stop noticing.'],
);
cvEv(
  13,
  17,
  'exam',
  'Exam week',
  'The big papers are on Monday.',
  ['Study properly', { I: 5, hap: -3 }, 'Dull and worth it.'],
  ['Trust your luck', { hap: 4, I: -2 }, 'Some of it comes up. Most does not.'],
);
cvEv(
  15,
  19,
  'shift',
  'First shift',
  'A shop offers weekend hours.',
  ['Take them', { cash: 600, hap: -2, C: 2 }, 'Your own money for the first time.'],
  ['Keep your weekends', { hap: 5 }, 'You will be working long enough.'],
);
cvEv(
  19,
  30,
  'rent',
  'The rent goes up',
  'Your landlord wants more.',
  ['Negotiate', { C: 3, cash: -200 }, 'You meet in the middle.'],
  ['Pay and say nothing', { cash: -700 }, 'Easy, and expensive.'],
  ['Find a cheaper room', { hap: -6, cash: 300 }, 'Smaller, noisier, yours.'],
);
cvEv(
  25,
  45,
  'neigh',
  'The neighbourhood',
  'A meeting about the broken street lights.',
  ['Go and speak', { pub: 4, C: 2 }, 'They get fixed by spring.'],
  ['Stay in', { hap: 3 }, 'Someone else argues about it.'],
);
cvEv(
  30,
  55,
  'care',
  'A call from home',
  'A relative needs looking after for a while.',
  ['Take it on', { m: 5, hap: -6 }, 'It is hard. You would do it again.'],
  ['Pay for help', { cash: -1500, m: 1 }, 'They are looked after by someone kind.'],
  ['Say you cannot', { m: -6, hap: 2 }, 'The family remembers who came.'],
);
cvEv(
  40,
  60,
  'check',
  'A birthday with a zero',
  'You catch your breath on the stairs.',
  ['Book a check-up', { H: 7, cash: -300 }, 'Caught early, easily handled.'],
  ['Walk every evening', { H: 4, hap: 3 }, 'The evenings become yours.'],
  ['Ignore it', { hap: 2, H: -5 }, 'It does not go away.'],
);
cvEv(
  60,
  90,
  'reunion',
  'Reunion',
  'People you grew up with are meeting.',
  ['Go', { hap: 8, C: 2 }, 'You laugh about things nobody else remembers.'],
  ['Send your regards', { hap: -2 }, 'You look at the photos afterwards.'],
);
cvEv(
  62,
  95,
  'teach',
  'Passing it on',
  'Someone young asks how you managed.',
  ['Tell them honestly', { m: 4, hap: 5 }, 'They listen more than you expected.'],
  ['Let them find out', { hap: 1 }, 'They probably will.'],
);
