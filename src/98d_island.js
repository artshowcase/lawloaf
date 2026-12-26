/* the island's captives are people with names, moods and plans of their own. adults only */
const HELD_STORY = [
  'was a fisherman who took the wrong job offer',
  'was a nurse promised a hotel contract',
  'was a welder who owed the wrong man',
  'taught maths until the recruiter called',
  'came to pick fruit for one summer',
  'drove a taxi and asked too few questions',
  'was a cook with a sick mother to pay for',
  'designed bridges and lost everything in a crash',
];
function crewOf(e) {
  e.crew = e.crew || [];
  if (e.labour && !e.crew.length) addHeld(e, 6);
  return e.crew;
}
function addHeld(e, count) {
  for (let i = 0; i < count; i++) {
    const g = pick(['m', 'f']),
      nm = makeName(C(pick(WORLD.map(c => c.n))).nm, g);
    e.crew.push({
      id: S.uid++,
      name: nm.full,
      g,
      age: between(20, 55),
      story: pick(HELD_STORY),
      health: between(55, 90),
      will: between(30, 80),
      trust: 0,
    });
  }
}
const crewPay = e => (e.labour ? crewOf(e).reduce((s, p) => s + (p.boss ? 3e5 : 1e5 + p.health * 1200), 0) : 0);
const isleOf = id => myStuff().find(o => o.id === +id && isIsle(o));
function crewCard(e) {
  if (age() < 18) return '';
  if (!e.labour) return labourCard(e);
  const list = crewOf(e),
    anger = Math.round(list.reduce((s, p) => s + p.will, 0) / Math.max(1, list.length));
  return `<div class="card"><h3>⛓️ Held workers · ${list.length}</h3>${meter(anger, 'Will to resist', anger > 65 ? 'bad' : anger > 40 ? 'warn' : 'good')}<p class="sm mut">They earn you ${money(crewPay(e))} a year. Investigators are watching.</p><div class="grid2">${btn('crewAll', e.id + '|more', '➕ Bring in more', '$400K · 5 people')}${btn('crewAll', e.id + '|food', '🍳 Feed them properly', '$150K')}${btn('crewAll', e.id + '|speech', '📣 Address them', 'fear or hope')}${btn('crewAll', e.id + '|push', '🔥 Longer shifts', 'more money, more anger')}</div>${list
    .map(p =>
      btn(
        'held',
        e.id + '|' + p.id,
        (p.boss ? '👑 ' : '👤 ') + esc(p.name),
        `${p.age} · health ${Math.round(p.health)} · ${p.will > 65 ? 'plotting' : p.will > 40 ? 'sullen' : 'worn down'}`,
      ),
    )
    .join('')}${btn('labour', e.id + '', 'Free everyone and pay compensation', money(500000), 'pri')}</div>`;
}
function heldSheet(e, p, said = '') {
  sheet(
    `<h2>👤 ${esc(p.name)}</h2><p class="mut sm">${p.age} · ${p.story}${p.boss ? ' · now runs the work crews' : ''}</p>${meter(p.health, 'Health', p.health < 35 ? 'bad' : 'good')}${meter(p.will, 'Will to resist', p.will > 65 ? 'bad' : 'warn')}${meter(p.trust, 'Trust in you', 'good')}${said}<div class="grid2">${btn('heldDo', `${e.id}|${p.id}|talk`, '💬 Talk')}${btn('heldDo', `${e.id}|${p.id}|rest`, '🛠️ Give rest and a doctor', '$40K')}${p.boss ? '' : btn('heldDo', `${e.id}|${p.id}|boss`, '👑 Make overseer', 'if they trust you')}${btn('heldDo', `${e.id}|${p.id}|push`, '🔥 Push harder', 'it breaks something')}</div>${btn('heldDo', `${e.id}|${p.id}|free`, '✈️ Send them home', '$100K', 'pri')}${btn('isle', e.id + '', '← Back to the island')}`,
  );
}
ACT.held = v => {
  const [id, pid] = v.split('|'),
    e = isleOf(id),
    p = e && crewOf(e).find(x => x.id === +pid);
  if (p && e.labour) heldSheet(e, p);
};
ACT.heldDo = v => {
  const [id, pid, k] = v.split('|'),
    e = isleOf(id),
    p = e && crewOf(e).find(x => x.id === +pid);
  if (!p || !e.labour || age() < 18) return;
  if (p.done === S.t + k) return toast('Not again this month');
  let line = '';
  if (k === 'talk') {
    p.trust = clamp(p.trust + 6);
    line =
      p.will > 65
        ? pick([
            'I count the boats. You should know that.',
            'You will not always be awake.',
            'My family is looking for me. They are very stubborn.',
          ])
        : p.trust > 40
          ? pick(['The others listen to me. Treat us better and they stay calm.', 'At night we talk about food from home.'])
          : pick(['…', 'Is it still December where you are?', 'When do I go home?']);
  } else if (k === 'rest') {
    if (!pay(4e4)) return toast('You cannot afford it');
    p.health = clamp(p.health + 25);
    p.trust = clamp(p.trust + 14);
    p.will = clamp(p.will - 8);
    line = 'A real bed and a doctor. It should not feel like a miracle.';
  } else if (k === 'boss') {
    if (p.trust < 40) line = 'Run them for you? I would rather swim.';
    else {
      p.boss = 1;
      p.will = clamp(p.will - 30);
      fx({ m: -5 });
      line = 'They take the whistle without looking at the others.';
    }
  } else if (k === 'push') {
    p.health = clamp(p.health - 18);
    p.will = clamp(p.will + 15);
    p.trust = 0;
    earn(3e4, true);
    fx({ m: -4 });
    addHeat(2);
    line = 'They finish the shift. They do not look at you.';
  } else if (k === 'free') {
    if (!pay(1e5)) return toast('You cannot afford the passage');
    e.crew = e.crew.filter(x => x !== p);
    fx({ m: 5 });
    if (p.trust < 30 && chance(0.6)) {
      addHeat(25);
      publish('A survivor names ' + S.name + ' and describes the island', 'world', 'bad');
    }
    if (!e.crew.length) e.labour = 0;
    save();
    render();
    return isleSheet(id, `<p class="good">${esc(p.name)} is on a boat home${p.trust < 30 ? ', and has a long memory' : ''}.</p>`);
  }
  p.done = S.t + k;
  save();
  render();
  heldSheet(e, p, `<div class="card sm">${esc(line)}</div>`);
};
ACT.crewAll = v => {
  const [id, k] = v.split('|'),
    e = isleOf(id);
  if (!e || !e.labour || age() < 18) return;
  if (e.did === S.t + k) return toast('Not again this month');
  const list = crewOf(e),
    all = f => list.forEach(f);
  let note = '';
  if (k === 'more') {
    if (list.length >= 40) return toast('The barracks are full');
    if (!pay(4e5)) return toast('You cannot afford the traffickers');
    addHeld(e, 5);
    fx({ m: -8, und: 5 });
    addHeat(8);
    note = 'A boat arrives after midnight. Five more.';
  } else if (k === 'food') {
    if (!pay(15e4)) return toast('You cannot afford it');
    all(p => ((p.health = clamp(p.health + 10)), (p.will = clamp(p.will - 6)), (p.trust = clamp(p.trust + 6))));
    note = 'Hot meals. The shouting at night stops for a while.';
  } else if (k === 'speech') {
    const hope = chance(0.5);
    all(p => (p.will = clamp(p.will + (hope ? -10 : 12))));
    note = hope
      ? 'You promise they go home after the harvest. They believe you, mostly.'
      : 'Halfway through, someone laughs at you. Others join.';
  } else if (k === 'push') {
    all(p => ((p.health = clamp(p.health - 10)), (p.will = clamp(p.will + 12))));
    earn(list.length * 2e4, true);
    fx({ m: -8 });
    addHeat(5);
    note = 'Floodlights stay on until morning.';
  }
  e.did = S.t + k;
  save();
  render();
  isleSheet(id, `<p class="warn">${note}</p>`);
};
/* when the anger boils over */
MONTH_HOOKS.push(() => {
  for (const e of myStuff()) {
    if (!e.labour || !isIsle(e) || e.plot) continue;
    const list = crewOf(e),
      anger = list.reduce((s, p) => s + p.will - (p.boss ? 20 : 0), 0) / Math.max(1, list.length);
    for (const p of list) p.will = clamp(p.will + 1.5);
    if (anger > 60 && chance(0.12)) {
      e.plot = 1;
      later('uprising', 1, { id: e.id });
    }
  }
});
CQ.uprising = it => {
  const e = isleOf(it.pl.id);
  if (!e) return;
  delete e.plot;
  if (!e.labour) return;
  const lead = [...crewOf(e)].sort((a, b) => b.will - a.will)[0];
  if (!lead) return;
  return {
    icon: '🔥',
    title: 'Uprising on the island',
    body: `<p>${esc(lead.name)}, who ${esc(lead.story)}, has locked your guards in the boathouse. ${crewOf(e).length} people are waiting for your answer.</p>`,
    choices: [
      {
        t: 'Let them all go',
        do: () => {
          e.labour = 0;
          e.crew = [];
          fx({ m: 10 });
          addHeat(20);
          return 'The boats leave at dawn. So, you assume, does your reputation.';
        },
      },
      {
        t: 'Cut off the food',
        big: 1,
        do: () => {
          crewOf(e).forEach(p => ((p.health = clamp(p.health - 25)), (p.will = clamp(p.will - 30))));
          fx({ m: -20, hap: -8 });
          addHeat(20);
          return 'Six days later the boathouse opens. Nobody celebrates.';
        },
      },
      {
        t: `Promise ${lead.name.split(' ')[0]} better terms ($500K)`,
        do: () => {
          if (!pay(5e5)) return 'You have nothing to offer. They keep the keys for another night.';
          crewOf(e).forEach(p => ((p.health = clamp(p.health + 15)), (p.will = clamp(p.will - 25))));
          lead.trust = clamp(lead.trust + 30);
          return 'They take the deal and keep the receipts.';
        },
      },
    ],
  };
};
