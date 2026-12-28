/* ===== people remember: what they recall about you, a "let me think" that gets answered, and museum dates ===== */
/* memory key: how the list words it */
const MEMSAY = {
  gift: 'You gave a gift',
  'awkward gift': 'Your gift was awkward',
  flirted: 'You flirted',
  'rejected you': 'A flirt that went badly',
  'insulted you': 'You insulted them',
  'threatened you': 'You threatened them',
  chat: 'You talked',
  joke: 'Your joke landed',
  'bad joke': 'Your joke flopped',
  'a good talk': 'A good talk',
  'a sharp answer': 'A sharp answer',
  'cheated on me': 'You cheated',
  'became friends': 'Became friends',
  'asked me out': 'You asked them out',
  date: 'Went on a date',
  museum: 'Museum date',
  'said yes': 'Said yes to you',
};
/* memory key: [emotion, what it locks, years it lasts, who may hear of it, how they refer to it] */
const BETRAYED = [
  'betrayed',
  ['block_romance', 'block_favors', 'refuse_loans'],
  10,
  'circle_only',
  'what you did behind my back',
];
const MEMKEY = {
  gift: ['grateful', [], 4, 'circle_only', 'that present'],
  'awkward gift': ['awkward', [], 2, 'circle_only', 'that weird present'],
  flirted: ['charmed', [], 2, 'secret', 'that flirting'],
  'rejected you': ['uneasy', [], 2, 'secret', 'you coming on strong'],
  'turned you down': ['uneasy', [], 2, 'secret', 'that awkward night'],
  'insulted you': ['hurt', ['block_favors'], 3, 'public', 'what you called me'],
  'threatened you': ['afraid', ['block_favors', 'refuse_loans', 'block_friend'], 5, 'circle_only', 'that threat'],
  'tried to kill you off': [
    'terrified',
    ['block_romance', 'block_favors', 'refuse_loans', 'block_friend', 'block_invest', 'block_bribe'],
    40,
    'public',
    'you trying to kill me',
  ],
  'cheated on me': BETRAYED,
  'found out you cheated': BETRAYED,
  'stiffed me': ['resentful', ['refuse_loans', 'block_invest'], 12, 'circle_only', 'the money you kept'],
  'sabotaged me': [
    'betrayed',
    ['block_favors', 'refuse_loans', 'block_invest', 'block_friend'],
    15,
    'public',
    'the knife in my back',
  ],
  'refused to help': ['let down', ['block_favors'], 4, 'circle_only', 'the day you left me hanging'],
  'refused your bribe': ['wary', ['block_bribe'], 6, 'secret', 'that envelope'],
  'took your bribe': ['complicit', [], 6, 'secret', 'our little envelope'],
  'helped me': ['grateful', [], 10, 'public', 'how you showed up'],
  'lent me money': ['grateful', [], 10, 'circle_only', 'the loan'],
  chat: ['warm', [], 1, 'secret', 'our last chat'],
  joke: ['amused', [], 1, 'circle_only', 'your joke'],
  'bad joke': ['unimpressed', [], 1, 'secret', 'that joke'],
  'a good talk': ['warm', [], 2, 'secret', 'what you said'],
  'a sharp answer': ['stung', [], 2, 'secret', 'your attitude'],
  date: ['fond', [], 3, 'circle_only', 'our night out'],
  museum: ['fond', [], 3, 'secret', 'the museum'],
  'became friends': ['warm', [], 20, 'public', 'us becoming friends'],
  'asked me out': ['curious', [], 2, 'secret', 'your question'],
  'said yes': ['in love', [], 10, 'public', 'us'],
};
function memTraits(k, w) {
  const m = MEMKEY[k] || [w < 0 ? 'sore' : 'pleased', [], 3, 'secret'];
  return { event: k, emotional_tag: m[0], mechanical_locks: m[1], expires_in_years: m[2], gossip_visibility: m[3] };
}
/* older memories carry only the key, so read the rest from the table */
const full = e => (e.event ? e : Object.assign(e, memTraits(e.k, e.w)));
const fading = e => S.t - e.t < full(e).expires_in_years * 12;
const locked = (n, lock) => (lock ? (n.mem || []).find(e => fading(e) && full(e).mechanical_locks.includes(lock)) : null);
const LOCK_OF = {
  favor: 'block_favors',
  flirt: 'block_romance',
  bribe: 'block_bribe',
  loan: 'refuse_loans',
  invest: 'block_invest',
};
const memNoun = e => (MEMKEY[e.k] || [])[4] || 'last time';
/* a grudge beats any relationship bar: nothing is spent and nothing happens */
function refuseLocked(n, k, e) {
  logAdd(n.first + ' refuses. They have not let go of ' + memNoun(e) + '.', 'b');
  save();
  chatSheet(
    n,
    [npcLine(n, say(n, 'LOCKED', { noun: memNoun(e) }))],
    '🔒 ' + esc(n.first) + ' feels ' + full(e).emotional_tag + '. This stays shut for now.',
  );
}
/* ---- word gets around ---- */
function circle(n, vis) {
  const all = Object.values(S.ppl).filter(o => o !== n && o.alive && !o.pr),
    near = new Set(linked(n));
  for (const o of all) if ((isKin(n) && isKin(o)) || (n.cat === o.cat && (n.cat === 'work' || n.cat === 'friend'))) near.add(o);
  if (vis === 'public') for (const o of [...near]) for (const p of linked(o)) if (p !== n) near.add(p);
  return [...near].slice(0, 8);
}
function gossipTick() {
  const fresh = [];
  for (const n of Object.values(S.ppl))
    for (const e of n.alive ? n.mem || [] : [])
      if (e.k !== 'heard' && !e.spread && fading(e) && Math.abs(e.w) >= 4 && full(e).gossip_visibility !== 'secret')
        fresh.push([n, e]);
  /* collect first, then tell, so a rumour travels one step a year */
  for (const [n, e] of fresh) {
    e.spread = 1;
    for (const o of circle(n, e.gossip_visibility)) {
      o.bond = clamp(o.bond + Math.round(e.w / 3), -100, 100);
      remember(o, 'heard', e.w / 2, n.first);
    }
  }
}
/* ---- mood comes and goes with their own lives; bond is the long view ---- */
const LIFE = [
  ['got a raise', 14],
  ['fell in love', 12],
  ['won a little money', 10],
  ['slept well for once', 5],
  ['had a quiet year', 0],
  ['has money worries', -12],
  ['had a rough year at work', -10],
  ['lost someone close', -18],
  ['was ill for a while', -9],
  ['fought with family', -11],
];
const GOALS = {
  debt: 'paying off a debt',
  promotion: 'chasing a promotion',
  moveaway: 'planning to move away',
  money: 'hungry for money',
  love: 'looking for love',
  health: 'fighting a health scare',
};
const keyPerson = n =>
  n.alive && !n.pr && n.age >= 18 && (isKin(n) || ['friend', 'work', 'rival', 'staff'].includes(n.cat) || n.rel === 'dating');
function giveGoal(n) {
  const list = ['debt', 'moveaway', 'money', 'health'];
  if (n.cat === 'work' || n.cat === 'rival') list.push('promotion', 'promotion');
  if (!isKin(n) && !n.official) list.push('love');
  return (n.goal = { k: pick(list), t: S.t });
}
/* what they are busy with tilts how they answer you */
function goalBias(n, k) {
  const g = n.goal && n.goal.k;
  if (g === 'debt') return k === 'loan' || k === 'invest' ? -0.4 : k === 'gift' || k === 'bribe' ? 0.15 : 0;
  if (g === 'promotion') return k === 'favor' ? -0.2 : 0;
  if (g === 'moveaway') return k === 'flirt' || k === 'favor' ? -0.15 : 0;
  if (g === 'love') return k === 'flirt' ? 0.2 : 0;
  if (g === 'health') return k === 'joke' || k === 'favor' ? -0.15 : 0;
  if (g === 'money') return k === 'bribe' ? 0.2 : k === 'loan' ? -0.2 : 0;
  return 0;
}
function outcomeOf(n, k, ok) {
  if (k === 'insult') return 'RAGE';
  if (k === 'threat') return ok ? 'SCARED' : 'DEFY';
  if (k === 'flirt') return ok ? 'FLIRT_YES' : 'FLIRT_NO';
  if (k === 'joke') return ok ? 'LAUGH' : 'GROAN';
  if (ok)
    return k === 'gift' || k === 'hug'
      ? 'THANK'
      : k === 'talk' || k === 'cry' || k === 'play'
        ? 'CHAT'
        : n.bond >= 50
          ? 'ACCEPT_WARM'
          : 'ACCEPT_COLD';
  if (k === 'bribe' && n.trait === 'greedy') return 'EXTORT';
  const m = moodOf(n);
  return n.bond < 0 || m < -20
    ? 'REJECT_HOSTILE'
    : (n.vibe || 0) < 0 || n.goal?.k === 'debt'
      ? 'DEFLECT_STRESSED'
      : 'REJECT_SOFT';
}
YEAR_HOOKS.unshift(() => {
  for (const n of Object.values(S.ppl)) {
    if (!n.alive) continue;
    const [life, v] = chance(0.55) ? pick(LIFE) : ['', 0];
    if (life) n.life = life;
    else delete n.life;
    n.vibe = clamp(Math.round((n.vibe || 0) * 0.4) + v, -30, 30);
    if (keyPerson(n) && !n.goal) giveGoal(n);
  }
  gossipTick();
  /* at most one person turns up with their own agenda each year */
  const who = Object.values(S.ppl).filter(n => keyPerson(n) && n.goal);
  if (age() >= 16 && who.length && chance(0.6)) later('goal', between(1, 11), { who: pick(who).id });
});
CQ.goal = it => {
  const n = S.ppl[it.pl.who];
  if (!n || !n.alive || n.pr || !n.goal) return null;
  const g = n.goal.k,
    sum = Math.round(clamp(netWorth() * 0.002, 200, 50000) / 100) * 100;
  const end = (bond, key, w, msg) => () => {
    n.bond = clamp(n.bond + bond, -100, 100);
    remember(n, key, w);
    n.goal = null;
    save();
    return msg
      ? '<p class="mut sm">' + msg + '</p>'
      : npcLine(n, say(n, bond > 0 ? 'THANK' : bond < -10 ? 'REJECT_HOSTILE' : 'GREET_COLD'));
  };
  const paying = (label, cash, bond, key, w) => ({
    t: label,
    sub: money(cash),
    off: S.cash < cash,
    do: () => {
      pay(cash);
      return end(bond, key, w)();
    },
  });
  const scene = (ask, choices) => ({
    icon: '💬',
    title: n.first + ' is ' + GOALS[g],
    body: moodCard(n, FELT[opinion(n)], say(n, ask)),
    choices,
  });
  /* a greedy enemy does not ask, they collect */
  if ((g === 'money' || g === 'debt') && n.trait === 'greedy' && opinion(n) === 'hate')
    return scene('EXTORT', [
      paying('Pay them off', sum * 2, 5, 'lent me money', 3),
      {
        t: 'Refuse',
        do: () => {
          fx({ pub: -6 });
          publish(n.name + ' spills stories about ' + S.name, 'home', 'bad');
          return end(-15, 'refused to help', -10, 'They go to anyone who will listen.')();
        },
      },
    ]);
  if (g === 'debt' || g === 'money')
    return scene('NEED', [paying('Lend it', sum, 14, 'lent me money', 12), { t: 'Say no', do: end(-8, 'stiffed me', -8) }]);
  if (g === 'health')
    return scene('HEALTH', [
      paying('Cover the bill', sum, 18, 'helped me', 14),
      { t: 'Visit them', do: end(8, 'helped me', 6) },
      { t: 'Stay away', do: end(-10, 'refused to help', -8) },
    ]);
  if (g === 'promotion')
    return scene('PROMO', [
      { t: 'Back them', do: end(12, 'helped me', 10) },
      {
        t: 'Compete for it',
        do: () =>
          chance(0.3 + S.stats.I / 300)
            ? (fx({ pol: 4, pub: 2 }), end(-10, 'a sharp answer', -6, 'The job goes to you.')())
            : end(-4, 'a sharp answer', -3, 'They get it. You do not.')(),
      },
      { t: 'Sabotage them', do: () => (fx({ m: -8, und: 3 }), end(-30, 'sabotaged me', -30)()) },
    ]);
  if (g === 'moveaway')
    return scene('MOVING', [
      paying('Farewell present', Math.round(sum / 4), 12, 'gift', 8),
      {
        t: 'Ask them to stay',
        do: () =>
          chance(clamp(n.bond / 100, 0.05, 0.85))
            ? end(6, 'a good talk', 8, 'They stay, for you.')()
            : end(0, 'a chat', 1, 'They are still going.')(),
      },
      { t: 'Wish them luck', do: end(2, 'a chat', 2) },
    ]);
  return scene('LOVE', [
    { t: 'Help them meet someone', do: end(12, 'helped me', 9) },
    { t: 'Say love is a scam', do: end(-6, 'a sharp answer', -5) },
  ]);
};

const stageOf = b =>
  b < -20 ? 'Hostile' : b < 10 ? 'Stranger' : b < 30 ? 'Acquaintance' : b < 55 ? 'Friendly' : b < 80 ? 'Close' : 'Devoted';
const memText = e => (e.k === 'heard' ? 'Heard things from ' + e.x : MEMSAY[e.k] || e.k);
const whenAgo = t => (S.t - t < 1 ? 'just now' : S.t - t < 12 ? 'this year' : Math.floor((S.t - t) / 12) + 'y ago');
const moodLine = n =>
  `<p class="mut">Mood: ${(n.vibe || 0) > 5 ? 'up' : (n.vibe || 0) < -5 ? 'low' : 'steady'}${n.life ? ' · ' + n.life : ''}${n.goal ? ' · ' + GOALS[n.goal.k] : ''}</p>`;
function memCard(n) {
  if (age() < 4) return '';
  const last = [...(n.mem || [])].reverse().slice(0, 5);
  return `<div class="card sm memc">${meter(clamp(n.bond), 'You two: ' + stageOf(n.bond), n.bond >= 30 ? 'good' : n.bond < -20 ? 'bad' : '')}${moodLine(n)}${n.pend != null ? `<p><b>${esc(n.first)} is still thinking about your question.</b></p>` : ''}${last.length ? `<p class="mut">${esc(n.first)} remembers</p>${last.map(e => `<div class="rowx"><span>${esc(memText(e))}</span><small class="mut">${whenAgo(e.t)}</small></div>`).join('')}` : ''}</div>`;
}
/* the newest thing they have not mentioned yet */
function recallLine(n) {
  const e = (n.mem || [])[n.mem.length - 1];
  if (!e || age() < 6 || n.age < 6) return '';
  const id = e.k + e.t;
  if (n.recalled === id || !MEMKEY[e.k]) return '';
  n.recalled = id;
  return npcLine(n, say(n, 'RECALL', { noun: memNoun(e) }));
}
/* yes at bond + 10 per date of 45 or more, no below 10, otherwise still thinking */
function answerAsk(n) {
  if (n.pend == null || !adultPair(n)) return '';
  const score = n.bond + 10 * (n.dates || 0);
  if (score >= 45) {
    delete n.pend;
    n.official = 1;
    n.rel = 'dating';
    n.bond = clamp(n.bond + 10, -100, 100);
    remember(n, 'said yes', 12);
    logAdd(n.first + ' said yes. You are together.', 'g');
    fx({ hap: 10 });
    return npcLine(n, say(n, 'SAID_YES'));
  }
  if (n.bond < 10) {
    delete n.pend;
    logAdd(n.first + ' said no.', 'b');
    return npcLine(n, say(n, 'SAID_NO'));
  }
  return npcLine(n, say(n, 'THINKING'));
}
YEAR_HOOKS.unshift(() => {
  for (const n of Object.values(S.ppl))
    if (n.alive && n.pend != null) logAdd(n.first + ' is still thinking about your question. Talk to them.');
});

/* ---- museum dates ---- */
/* [what you do, which traits love it] */
const MUSEUM_SAY = [
  ['It moves me', ['honest', 'loyal', 'lazy']],
  ['I could make that', ['proud']],
  ['Guess the price', ['greedy']],
];
function museumSheet(n) {
  const i = Math.floor(hrand(n.id + 'mus' + S.t + (n.dates || 0))() * ART.length);
  sheet(
    `<div class="c museum"><small class="mut">City museum · with ${esc(n.first)}</small><div class="frame">${spr('art', i, 180)}</div><h3>${esc(ART[i])}</h3></div>${npcLine(n, say(n, 'ART_ASK', { art: ART[i] }))}${MUSEUM_SAY.map((m, k) => btn('museumSay', n.id + '|' + i + '|' + k, m[0])).join('')}`,
    { lock: true },
  );
}
ACT.museumSay = v => {
  const [id, i, k] = String(v).split('|'),
    n = S.ppl[id],
    pickd = MUSEUM_SAY[+k];
  if (!n || !pickd || !adultPair(n) || !ART[+i]) return;
  const hit = pickd[1].includes(n.trait) || +k === 0;
  n.bond = clamp(n.bond + (hit ? 6 : 2), -100, 100);
  remember(n, 'museum', hit ? 8 : 3, ART[+i]);
  save();
  render0();
  const after = answerAsk(n);
  save();
  chatSheet(
    n,
    [npcLine(n, say(null, 'ART_ME', { art: ART[+i] }), true), npcLine(n, say(n, hit ? 'ART_HIT' : 'ART_MISS')), after],
    '',
  );
};
/* dinner or museum, with a partner or with someone you are trying to win */
function goOut(n, kind) {
  if (n.bond < 0) return chatSheet(n, [npcLine(n, say(n, 'REJECT_HOSTILE'))], '');
  const price = cost(kind === 'museum' ? 60 : 200);
  if (!pay(price)) return toast('You cannot afford it');
  const again = n.dated === S.t;
  n.dated = S.t;
  n.dates = (n.dates || 0) + (again ? 0 : 1);
  n.bond = clamp(n.bond + (again ? 1 : 9), -100, 100);
  fx({ hap: 3 });
  save();
  render0();
  if (kind === 'museum') return museumSheet(n);
  remember(n, 'date', 6);
  const after = answerAsk(n);
  save();
  chatSheet(n, [npcLine(n, say(null, 'DINNER_ME'), true), npcLine(n, say(n, 'DINNER')), after], '');
}
