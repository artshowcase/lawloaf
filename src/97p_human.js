/* ===== people with their own wants: a sin, an ego, grudges, and things they do because of them ===== */
const HM_SINS = {
  pride: 'must be respected and never admits being wrong',
  greed: 'sees money in every friendship',
  lust: 'chases attention and attraction',
  envy: 'cannot stand anyone doing better',
  gluttony: 'always wants more food, drink and fun, preferably paid by someone else',
  wrath: 'holds grudges and settles them',
  sloth: 'wants someone else to carry the load',
};
function hmWiring(p) {
  let sin = npcePick(Object.keys(HM_SINS), p.name + (p.who.id || ''), 'sin');
  if (sin === 'lust' && p.age < 18) sin = 'envy';
  return { sin, ego: 20 + (npceHash(p.name + 'ego') % 76), good: /kind|loyal|honest/.test(p.cs.traits[0]) };
}
const hmPromptBase = mindPrompt;
mindPrompt = function (p) {
  const w = hmWiring(p);
  return `HOW YOU ARE WIRED: your weakness is ${w.sin} (${HM_SINS[w.sin]}), ego ${w.ego}/100${w.good ? ', but you have a conscience' : ''}. You act from your own wants, not to please. You may flatter, lie, use them, envy them, refuse or bring up the news because it touches you.
${hmPromptBase(p)}`;
};
const HM_VIEW = {
  pride: 'I saw it coming before anyone did. Nobody asked me, of course.',
  greed: 'All I want to know is who makes money out of it.',
  lust: 'Too grim. Tell me something that makes my heart go faster instead.',
  envy: 'Funny how it is always other people who get the lucky end.',
  gluttony: 'Heavy news. I need a proper meal before I think about it.',
  wrath: 'It makes my blood boil. Somebody should pay for this.',
  sloth: 'Someone will sort it out. Not me.',
};
const hmHeadline = () => S.news[0] && String(S.news[0].h).replace('{S}', S.name).replace(/\.$/, '');
const hmAnswerBase = npceAnswerTo;
npceAnswerTo = function (p, said) {
  const q = npceClean(said);
  if (/(think|feel).*(news|headline)|(see|seen|hear|heard) the news/.test(q) && hmHeadline())
    return `“${hmHeadline()}”? ${HM_VIEW[hmWiring(p).sin]}`;
  return hmAnswerBase(p, said);
};

/* a message that comes from them: Claude writes it where it can */
async function hmSay(key, why, text, act) {
  const p = npcePersona(key),
    life = S.id;
  if (!p) return;
  let r = null;
  if (await npceAI()) r = await npceReply(p, '', why + ' This is the first thing you say to them today.');
  if (S.id !== life) return;
  const said = r?.reply || text;
  npceCommit(p);
  p.cs.chat.push({
    who: 'them',
    done: 1,
    i: 0,
    alts: [npceAlt({ reply: said, delta: 0, mood: p.cs.mood, act: act && mindAct(p, act) })],
  });
  npceCompress(p);
  save();
  npcePopup(p, said, life);
}
const hmPeople = () =>
  Object.values(S.ppl).filter(n => n.alive && !n.pr && n.cat !== 'memorial' && n.cn !== CLOSED && n.age >= 10);
const hmLater = (key, why, text, act) => void setTimeout(() => hmSay(key, why, text, act), 500);
const hmFace = (n, size = 80) => `<div class="c">${avatarHTML({ look: n.lk, age: n.age, g: n.g }, size)}</div>`;
const hmBond = (p, d) => {
  mindBond(p, d);
  save();
};

/* what one person does this year, out of who they are */
function hmAct(n) {
  const key = 'npc:' + n.id,
    p = npcePersona(key);
  if (!p) return null;
  const w = hmWiring(p),
    s = p.cs.score,
    adults = age() >= 18 && n.age >= 18,
    first = n.first;
  /* someone who hates you and has the temper for it */
  if (adults && s <= -45 && (w.sin === 'wrath' || w.sin === 'envy') && !w.good) {
    p.cs.plot = 1;
    later('hmAttack', between(2, 8), { id: n.id });
    const friend = hmPeople().find(o => o.id !== n.id && o.bond >= 65 && o.age >= 16);
    if (friend)
      hmLater(
        'npc:' + friend.id,
        `You heard ${n.name} has been talking about hurting them. Warn them.`,
        `Listen. ${n.name} has been asking where you sleep, and not kindly. Watch your back.`,
      );
    else
      hmLater(
        key,
        'You hate them and want them to be afraid. Threaten them without describing violence.',
        'Enjoy your quiet while you have it. I have not forgotten what you are.',
      );
    return null;
  }
  if (w.sin === 'greed' && adults && !w.good && S.cash >= cost(2000)) {
    const stake = Math.min(Math.round(S.cash * 0.1), cost(20000));
    return {
      icon: '💼',
      title: `${n.name} has a “sure thing”`,
      body: `${hmFace(n)}<p>“Put in ${money(stake)} and you will see it grow by spring. I would not say this to just anyone.”</p><p class="mut sm">Their ego: ${w.ego}/100. You two: ${s > 30 ? 'close' : s < 0 ? 'cold' : 'so-so'}.</p>`,
      choices: [
        {
          t: 'Trust them',
          sub: money(stake),
          off: S.cash < stake,
          do: () => {
            S.cash -= stake;
            if (s > 30 && chance(0.6)) {
              S.cash += Math.round(stake * 1.6);
              logAdd(`${n.name}'s deal paid off.`, 'g');
              return `${esc(first)} comes through. You get ${money(Math.round(stake * 1.6))} back.`;
            }
            addFoe(n.name, 'took your money');
            hmBond(p, -35);
            logAdd(`${n.name} used you and kept ${money(stake)}.`, 'b');
            return `${esc(first)} stops answering. The money is gone. You were used.`;
          },
        },
        { t: 'Refuse', do: () => (hmBond(p, -8), `${esc(first)} smiles thinly. “Your loss.”`) },
      ],
    };
  }
  if (w.sin === 'envy' && !w.good && (S.fame >= 10 || S.cash >= 1e6) && s < 40) {
    fx({ pub: -6, hap: -4 });
    logAdd(`${n.name} has been spreading rumours about you out of envy.`, 'b');
    hmLater(
      key,
      'You envy them and have been talking behind their back. Speak to them with sweet poison.',
      'People are saying things about how you got your money. I defended you, mostly.',
    );
    return null;
  }
  if (w.sin === 'lust' && adults && p.tier === 'Partner' && !w.good && s < 30 && chance(0.5)) {
    return {
      icon: '💔',
      title: `${n.name} has been seeing someone else`,
      body: `${hmFace(n)}<p>A message lights up their phone while they are out of the room. It is not the first one.</p>`,
      choices: [
        {
          t: 'Confront them',
          do: () => (
            hmBond(p, -20),
            fx({ hap: -8 }),
            hmLater(
              key,
              'They just caught you cheating. React with your pride.',
              'You went through my phone? Sit down. We are not doing this standing up.',
            ),
            'You put the phone in front of them.'
          ),
        },
        { t: 'Say nothing', do: () => (fx({ hap: -12 }), 'You keep it to yourself. It does not stop hurting.') },
        {
          t: 'End it',
          do: () => {
            if (S.spouse === n.id) S.spouse = null;
            n.official = 0;
            n.rel = null;
            p.cs.tier = '';
            hmBond(p, -30);
            fx({ hap: -6 });
            logAdd(`You left ${n.name} after finding out they cheated.`, 'b');
            return 'You pack up what is yours.';
          },
        },
      ],
    };
  }
  const want = {
    pride:
      s < 0
        ? ['You want an apology and will not ask nicely.', 'I am waiting. You know what you owe me, and it is an apology.']
        : [
            'Boast about something of yours.',
            'Before you hear it from someone else: I am doing very well. Better than most people you know.',
          ],
    greed: [
      'You want money from them.',
      'You have been doing well, I hear. Help me out, would you?',
      { type: 'ask', amount: cost(500) },
    ],
    lust:
      adults && s > 20 && loveOk(n) && !isKin(n)
        ? [
            'You are attracted to them. Flirt, keep it non-explicit.',
            'I keep thinking about the way you looked last time. Are you free?',
            { type: 'meet' },
          ]
        : ['You want attention.', 'Nobody has asked about me all week. You go first.'],
    envy: ['Compare your life with theirs.', 'Must be nice to be you. Some of us are still waiting for our turn.'],
    gluttony: [
      'You want a night of food and drink with them.',
      'There is a table with our names on it. Come eat, and bring your wallet.',
      { type: 'meet' },
    ],
    wrath:
      s < 0
        ? ['You are angry with them. Say why.', 'Do not think I let it go. I am still angry.']
        : ['Someone wronged you and you want them on your side.', 'Someone crossed me today. Tell me you are on my side.'],
    sloth: [
      'You want them to do something for you.',
      'I cannot face the bills this month. Cover me, you are better at this.',
      { type: 'ask', amount: cost(200) },
    ],
  }[w.sin];
  if (w.good && s > 40 && adults && chance(0.5)) {
    hmLater(
      key,
      'You care and want to help them with money, unprompted.',
      'You looked worn out. Take a little from me and do not argue.',
      { type: 'give', amount: mindCap(p) },
    );
    return null;
  }
  hmLater(key, want[0], want[1], want[2]);
  return null;
}
CQ.hm = it => {
  const n = S.ppl[it.pl.id];
  return n?.alive && !inside() && NPCE.auto ? hmAct(n) : null;
};
CQ.hmAttack = it => {
  const n = S.ppl[it.pl.id],
    p = n?.alive && npcePersona('npc:' + n.id);
  if (!p || !NPCE.auto || inside()) return null;
  delete p.cs.plot;
  if (p.cs.score > -35) return null; /* you made peace in time */
  const end = (hurt, text) => {
    if (hurt) {
      fx({ H: -hurt, hap: -12 });
      if (S.stats.H <= 0) {
        die('Murdered', `${n.name} attacked you.`);
        return '';
      }
    }
    logAdd(`${n.name} tried to kill you. ${text}`, 'b');
    addFoe(n.name, 'tried to kill you');
    return `<p>${esc(text)}</p>`;
  };
  return {
    icon: '🔪',
    title: `${n.name} is trying to kill you`,
    body: `${hmFace(n)}<p>Late, outside your door. ${esc(n.first)} steps out with a knife. This is not a warning.</p>`,
    choices: [
      {
        t: 'Fight back',
        sub: 'your Stamina decides',
        big: 1,
        do: () =>
          chance(0.25 + S.stats.S / 160)
            ? end(12, 'You got the knife away. Neighbours held them down.')
            : end(55, 'You were stabbed before help came.'),
      },
      {
        t: 'Run and shout',
        big: 1,
        do: () =>
          chance(0.7)
            ? end(0, 'You ran, shouting, until doors opened.')
            : end(35, 'They caught your arm with the blade before you got away.'),
      },
      {
        t: 'Talk them down',
        sub: 'your Charm decides',
        big: 1,
        do: () =>
          chance(0.15 + S.stats.C / 170)
            ? (hmBond(p, 25), end(0, 'They lower the knife and walk off crying.'))
            : end(45, 'Talking did not work.'),
      },
    ],
  };
};

/* ---------- the world is not always kind: adults only ---------- */
CQ.hmShot = () => {
  if (inside() || !NPCE.auto) return null;
  const done = (text, o) => (fx(o), logAdd(text, 'b'), `<p>${esc(text)}</p>`);
  return {
    icon: '🚨',
    title: 'Someone is killed in front of you',
    body: '<p>Two men argue outside a shop. One pulls a gun and fires twice. The other falls a few steps from you. There is blood on the pavement, people scream, and the shooter looks straight at you before he runs.</p>',
    choices: [
      {
        t: 'Try to save him',
        sub: 'your Intellect helps',
        do: () =>
          chance(0.2 + S.stats.I / 250)
            ? done('You held pressure until the ambulance came. He lived.', { hap: -6, pub: 8, m: 8 })
            : done('You tried to stop the bleeding. He died under your hands.', { hap: -18, m: 5 }),
      },
      {
        t: 'Call the police and give a statement',
        do: () => done('You saw a man shot dead and told the police what you saw.', { hap: -10, pub: 4, m: 4 }),
      },
      { t: 'Walk away', do: () => done('You saw a man shot dead and walked away.', { hap: -14, m: -8 }) },
    ],
  };
};
const HM_HELP =
  '<p class="mut sm">If this is ever real for you or someone close to you, contact your local emergency number or a crisis line.</p>';
/* a person in trouble you can reach. Nothing about how is ever shown */
CQ.hmCrisis = it => {
  const n = S.ppl[it.pl.id];
  if (!n?.alive || inside() || !NPCE.auto) return null;
  const safe = text => {
    n.bond = clamp(n.bond + 20);
    logAdd(text, 'g');
    save();
    return `<p>${esc(text)}</p>${HM_HELP}`;
  };
  return {
    icon: '🕯️',
    title: `${n.name} is not safe tonight`,
    body: `${hmFace(n)}<p>A message arrives: “I am so tired. I do not think I can keep going.”</p>${HM_HELP}`,
    choices: [
      { t: 'Go to them now', big: 1, do: () => safe(`You went to ${n.name} and stayed until help arrived. They are alive.`) },
      { t: 'Call emergency help for them', big: 1, do: () => safe(`You got help to ${n.name} in time. They are alive.`) },
      {
        t: 'Say you are busy',
        do: () => {
          if (!chance(0.3)) return safe(`Someone else reached ${n.name} that night. They are alive.`);
          n.alive = false;
          if (S.spouse === n.id) S.spouse = null;
          fx({ hap: -25 });
          logAdd(`${n.name} died by suicide.`, 'b');
          save();
          return `<p>${esc(n.name)} died by suicide that night. Grief stays with everyone who knew them.</p>${HM_HELP}`;
        },
      },
    ],
  };
};

YEAR_HOOKS.unshift(a => {
  if (!NPCE.auto || a < 13 || inside()) return;
  const all = hmPeople();
  if (all.length) {
    /* those with strong feelings move first */
    const moved = shuffle(all.slice()).sort((x, y) => Math.abs((y.bond ?? 30) - 30) - Math.abs((x.bond ?? 30) - 30));
    if (chance(0.7)) later('hm', between(1, 10), { id: pick(moved.slice(0, 6)).id });
    if (chance(0.35)) later('hm', between(1, 10), { id: pick(all).id });
    const head = hmHeadline(),
      n = pick(all),
      p = head && chance(0.5) && npcePersona('npc:' + n.id);
    if (p)
      hmLater(
        p.key,
        `The news says: "${head}". Say what you think of it and why it matters to you.`,
        `Did you see? “${head}.” ${HM_VIEW[hmWiring(p).sin]}`,
      );
  }
  if (a < 18) return;
  if (chance(S.rep.und >= 30 ? 0.1 : 0.04)) later('hmShot', between(1, 11), {});
  const low = all.filter(n => n.age >= 18);
  if (!X().crisis && low.length && chance(0.02)) {
    X().crisis = 1; /* once in a life */
    later('hmCrisis', between(1, 11), { id: pick(low).id });
  }
});
