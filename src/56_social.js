/* ===== social layer: npcs talk to each other, gossip travels, every action ripples, wealth changes how people treat you, prison roster ===== */
const tl = () => {
  const n = netWorth();
  return n >= 1e12 ? 3 : n >= 1e9 ? 2 : n >= 1e6 ? 1 : 0;
};
const TIERN = ['', 'Millionaire', 'Billionaire', 'Trillionaire'];
const tierOfNW = v => (v >= 1e12 ? 'Trillionaire' : v >= 1e9 ? 'Billionaire' : v >= 1e6 ? 'Millionaire' : '');
const isKin = n => n.cat === 'parent' || n.cat === 'family' || (S.fam || []).includes(n.id);
const liveNpcs = () => Object.values(S.ppl).filter(n => n.alive && !n.pr && n.cat !== 'memorial');
const KID_SAFE = ['insult', 'curse', 'threat', 'warn', 'flirt', 'bribe'];
const safeI = (n, i) => (n.age < 18 && KID_SAFE.includes(i) ? 'refuse' : i);
function npcNW(age, o) {
  if (o.nw != null) return o.nw;
  return Math.round(Math.pow(10, 2.5 + rnd() * 2.5 + (o.cls === 'rich' ? 1.5 : 0)) * (0.3 + age / 40));
}
function linkUp(n) {
  n.links = n.links || [];
  const pool = liveNpcs().filter(o => o.id !== n.id && (o.cat === n.cat || chance(0.3)));
  for (let i = Math.min(pool.length, between(1, 3)); i > 0; i--) {
    const o = pick(pool);
    if (!n.links.includes(o.id)) {
      n.links.push(o.id);
      (o.links = o.links || []).push(n.id);
    }
  }
}
const linked = n => (n.links || []).map(id => S.ppl[id]).filter(o => o && o.alive && !o.pr && o.cat !== 'memorial');
/* an npc's line, translated honestly: foreign speakers open with a real native phrase, then the translated body */
function npcLine(n, text, me) {
  if (me || n.lang[0] === 'en' || fluent(n.lang[0]) >= 85) return bubbleHTML({ t: text, en: text, lang: 'en' }, me);
  return `<div class="bub"><small>translated from ${esc(LNAME(n.lang[0]))}</small>${esc(text)}</div>`;
}
const feed = () => (X().feed = X().feed || []);
function pushFeed(c) {
  const f = feed();
  c.id = S.uid++;
  c.t = S.t;
  f.unshift(c);
  if (f.length > 40) f.length = 40;
  return c;
}

/* ---- npc to npc conversations ---- */
function convo(a, b) {
  const me = S.name.split(' ')[0],
    r = rnd(),
    op = moodOf(a);
  let c, t;
  if (r < 0.4 && age() < 12) {
    const t =
      age() < 4
        ? pick([me + ' is the sweetest baby.', me + ' kept me up half the night.', 'Look how much ' + me + ' has grown.'])
        : pick([me + ' asks a hundred questions a day.', me + ' was very kind today.', me + ' is growing up fast.']);
    c = {
      topic: 'me',
      d: 1,
      kid: 1,
      lines: [
        [a.id, t],
        [
          b.id,
          pick([
            'Yesterday I found a sock in the fridge. Coincidence?',
            'Wait till it learns the word “no”.',
            'Better you than me. I need sleep.',
            'Takes after nobody I know. Suspicious.',
          ]),
        ],
      ],
      s: a.first + ' and ' + b.first + ' talked about how you are growing',
    };
  } else if (r < 0.4) {
    const rich = tl() > 0 && chance(0.5),
      d = op > 5 ? 1 : op < -5 ? -1 : 0;
    t = rich
      ? pick([
          me + ' must be ' + (TIERN[tl()] || 'rich') + ' by now.',
          'Everyone knows ' + me + ' has money. Everyone wants a piece.',
          'How does ' + me + ' afford all of that?',
        ])
      : d > 0
        ? pick([
            'Honestly, ' + me + ' has been good to me.',
            'I like ' + me + '. Straight shooter.',
            '' + me + ' is doing really well lately.',
          ])
        : d < 0
          ? pick([
              me + ' is trouble. Keep your distance.',
              'I heard ' + me + ' did something shady.',
              'I cannot stand ' + me + '.',
            ])
          : pick(['Have you seen ' + me + ' lately?', 'Not sure what to make of ' + me + '.']);
    const re = pick(
      d > 0
        ? ['Really? They still owe me a pen.', 'You only say that because they fed you.', 'Huh. I had them down as a biter.']
        : d < 0
          ? ['Oh shit. What did they do this time?', 'Says the person who stole my charger.', 'Spill. I brought snacks.']
          : rich
            ? [
                'Rich? They split a coffee with me last week.',
                'Then they can pay me back, can’t they?',
                'Probably a secret second job. Mime, I bet.',
              ]
            : ['I saw them arguing with a door.', 'Why, do you want their number or something?', 'Still alive, still weird.'],
    );
    b.bond = clamp(b.bond + d * 2, -100, 100);
    remember(b, 'heard about you from ' + a.first, d * 3, 'gossip');
    if (rich && ['greedy', 'proud'].includes(b.trait)) b.bond -= 1;
    c = {
      topic: 'me',
      d,
      lines: [
        [a.id, t],
        [b.id, re],
      ],
      s: a.first + ' told ' + b.first + ' ' + (d > 0 ? 'good things' : d < 0 ? 'bad things' : 'what they think') + ' about you',
    };
  } else if (r < 0.62) {
    const ob = a.nb[b.id] || 0,
      up = chance(0.5 + ob / 200),
      dv = up ? between(3, 9) : -between(3, 9);
    a.nb[b.id] = clamp(ob + dv, -100, 100);
    b.nb[a.id] = clamp((b.nb[a.id] || 0) + dv, -100, 100);
    c = {
      topic: 'bond',
      d: up ? 1 : -1,
      lines: pick(
        up
          ? [
              ['We should hang out more.', 'Bring food and I’ll pretend to be free.'],
              ['I owe you one, you know.', 'You owe me nine. I keep a spreadsheet.'],
              ['That haircut actually works.', 'Who are you and what did you do with my friend?'],
              ['I saved you a slice.', 'Marry me. Kidding. Give me the slice.'],
            ]
          : [
              ['You never listen to me.', 'Sorry, what?'],
              ['You borrowed my umbrella in March.', 'And it has a good home now.'],
              ['Did you eat my yogurt?', 'Define “your”.'],
              ['You said you’d call.', 'I thought about it really hard. Counts.'],
            ],
      ).map((t, i) => [i ? b.id : a.id, t]),
      s: a.first + ' and ' + b.first + (up ? ' grew closer' : ' had an argument'),
    };
  } else if (r < 0.8) {
    const cs = linked(a).filter(o => o.id !== b.id);
    if (!cs.length) return;
    const x = pick(cs);
    if (x.secret && chance(0.6)) {
      remember(b, 'heard ' + x.first + ' ' + x.secret, -2, 'secret');
      c = {
        topic: 'secret',
        x: x.id,
        d: -1,
        lines: [
          [a.id, 'Do not tell anyone, but ' + x.first + ' ' + x.secret + '.'],
          [
            b.id,
            pick([
              'Holy shit. I’m telling one person. Maybe nine.',
              'I knew it! I mean, I didn’t. But I knew it.',
              'Why would you tell me that before lunch?',
            ]),
          ],
        ],
        s: a.first + ' shared a secret about ' + x.first + ' with ' + b.first,
      };
    } else {
      c = {
        topic: 'chat',
        lines: [
          [a.id, 'Did you see ' + x.first + ' today?'],
          [
            b.id,
            pick([
              'Yeah, wearing two different shoes.',
              'I hid behind a mailbox, so no.',
              'Unfortunately. Still talking about crypto.',
            ]),
          ],
        ],
        s: a.first + ' and ' + b.first + ' talked about ' + x.first,
      };
    }
  } else {
    const wk = pick([
      'work is slow',
      'prices keep climbing',
      'the news is crazy',
      'the weather has been awful',
      'a new place opened downtown',
    ]);
    c = {
      topic: 'chat',
      lines: [
        [a.id, 'Can you believe it? ' + wk[0].toUpperCase() + wk.slice(1) + '.'],
        [
          b.id,
          pick([
            'I blame pigeons.',
            'Cool. Anyway, look at this mole.',
            'Don’t start, I just calmed down.',
            'You said that yesterday, with more spit.',
          ]),
        ],
      ],
      s: a.first + ' and ' + b.first + ' chatted (' + wk + ')',
    };
    a.nb[b.id] = clamp((a.nb[b.id] || 0) + 1, -100, 100);
  }
  c.a = a.id;
  c.b = b.id;
  return pushFeed(c);
}

/* ---- consequences: every social action travels to the people around the target ---- */
const SIGN = { talk: 1, joke: 1, favor: 1, gift: 1.5, flirt: 1, bribe: -1, threat: -2, insult: -2, invest: 1, loan: 1 };
function ripple(n, k, ok) {
  let s = SIGN[k] || 0;
  if (!s) return '';
  if (!ok) s = s > 0 ? -0.5 : s;
  const w = linked(n).slice(0, 3),
    out = [];
  for (const o of w) {
    const ally = (o.nb[n.id] || 0) > 0 || (isKin(n) && isKin(o)),
      d = Math.round(s * 2 * (ally ? 1.5 : 1));
    if (!d) continue;
    o.bond = clamp(o.bond + d, -100, 100);
    remember(o, 'saw you with ' + n.first, s * 3, 'ripple');
    out.push(o.first);
  }
  if (out.length) {
    pushFeed({
      topic: 'ripple',
      a: n.id,
      b: n.id,
      d: s > 0 ? 1 : -1,
      lines: [],
      s: out.join(', ') + ' heard how you treated ' + n.first,
    });
    return `<br><small>Word travels: ${esc(out.join(', '))} hear${out.length > 1 ? '' : 's'} about it.</small>`;
  }
  return '';
}

/* ---- monthly world of people ---- */
MONTH_HOOKS.push(() => {
  if (S.ended) return;
  prisonTick();
  for (const n of liveNpcs())
    if (!n.links) {
      n.links = [];
      n.nb = {};
      linkUp(n);
    }
  const L = liveNpcs().filter(n => n.age >= 8);
  if (L.length >= 2) {
    for (let i = between(1, 3); i > 0; i--) {
      const a = pick(L),
        p = linked(a).filter(o => o.age >= 8);
      if (!p.length) continue;
      const c = convo(a, pick(p));
      const x = X();
      if (c && c.topic === 'me' && S.t - (x.lastOv || -9) >= 3 && chance(0.35)) {
        x.lastOv = S.t;
        later('overheard', 0, { cid: c.id });
      }
    }
  }
  wealthTick();
});

CQ.overheard = it => {
  const c = feed().find(f => f.id === it.pl.cid),
    a = c && S.ppl[c.a],
    b = c && S.ppl[c.b];
  if (!c || !a || !b) return;
  const g = age(),
    body = c.lines.map(([id, t]) => npcLine(S.ppl[id], t)).join('');
  const up = (n, v, msg) => () => {
    a.bond = clamp(a.bond + n, -100, 100);
    b.bond = clamp(b.bond + v, -100, 100);
    return msg;
  };
  if (g < 4)
    return {
      icon: '👶',
      title: 'Grown-up voices',
      body: body + '<p class="mut sm">You are too little to follow the words.</p>',
      choices: [
        { t: 'Giggle', do: up(4, 4, 'They both turn round and melt.') },
        { t: 'Cry for attention', do: up(2, 1, 'The talking stops. Somebody picks you up.') },
        { t: 'Watch quietly', do: () => 'Warm voices. You drift off.' },
      ],
    };
  if (g < 12)
    return {
      icon: '👂',
      title: 'You overhear the grown-ups',
      body,
      choices: [
        { t: 'Give them a hug', do: up(5, 3, 'They are surprised, then very pleased.') },
        { t: 'Ask what they mean', do: up(1, 1, 'They say you will understand when you are older.') },
        { t: 'Go back to playing', do: () => 'Grown-up talk is boring anyway.' },
      ],
    };
  return {
    icon: '👂',
    title: 'You overhear something',
    body: body + `<p class="mut sm">${esc(a.first)} and ${esc(b.first)} have not noticed you.</p>`,
    choices: [
      {
        t: c.d < 0 ? 'Step in and correct them' : 'Step in and thank them',
        sub: c.d < 0 ? 'Depends on how persuasive you are' : '',
        do: () => {
          if (c.d < 0) {
            if (chance(clamp(0.25 + S.stats.C / 120, 0.1, 0.85))) {
              b.bond += 6;
              a.bond += 2;
              remember(b, 'set the record straight', 5);
              return 'They hear you out. The story softens.';
            }
            a.bond -= 6;
            remember(a, 'caught you listening', -6);
            return 'It goes badly. They accuse you of eavesdropping.';
          }
          a.bond += 5;
          b.bond += 3;
          return 'They are pleased to see you.';
        },
      },
      {
        t: 'Listen longer',
        do: () => {
          const x = linked(b).find(o => o.secret);
          if (x && chance(0.5)) {
            remember(S.ppl[x.id], 'secret overheard', 0);
            return `You learn that ${x.first} ${x.secret}.`;
          }
          return 'Nothing more worth hearing.';
        },
      },
      {
        t: 'Spread it around',
        do: () => {
          const w = linked(a).filter(o => o.id !== b.id)[0];
          if (w) {
            w.bond = clamp(w.bond + (c.d || 0) * 2, -100, 100);
          }
          a.bond -= 2;
          fx({ pub: -1 });
          return 'It spreads. People wonder who started it.';
        },
      },
      { t: 'Walk away' },
    ],
  };
};

/* ---- wealth: tiers change how people treat you; tier npcs seek you out ---- */
const TIERR = ['', 'Millionaire entrepreneur', 'Billionaire tycoon', 'Trillionaire magnate'];
function spawnTier(t) {
  const nw = t === 1 ? 1e6 * between(2, 40) : t === 2 ? 1e9 * between(1, 30) : 1e12 * (1 + rnd() * 5);
  const n = mkNpc({ cn: S.loc, age: between(35, 72), role: TIERR[t], cat: 'contact', cls: 'rich', bond: between(0, 15), nw });
  n.fame = 1;
  return n;
}
function wealthTick() {
  const t = tl(),
    x = X(),
    was = x.tl || 0;
  if (t > was) {
    x.tl = t;
    logAdd('You are now a ' + TIERN[t] + '.', 'g');
    S.news.unshift({ t: S.t, h: S.name + ' joins the ranks of the ' + TIERN[t].toLowerCase() + 's', k: 'neutral' });
    fx({ fame: t * 6 });
    spawnTier(t);
  } else if (t < was) {
    x.tl = t;
    logAdd('You are no longer a ' + TIERN[was].toLowerCase() + '.', 'b');
  }
  if (t > 0 && chance(0.03 + 0.03 * t)) spawnTier(chance(0.6) ? t : Math.max(1, t - 1));
  const w = netWorth();
  if (w > 1e5 && age() >= 16) {
    let p = 0.025 + 0.03 * t;
    if (chance(p)) {
      const r = rnd();
      later(r < 0.5 ? 'beg' : r < 0.75 ? 'scam' : t > 0 ? 'gala' : 'beg', 0);
    }
  }
  if (t > 0)
    for (const n of liveNpcs())
      if (n.cat !== 'parent' && ['proud', 'greedy', 'cruel'].includes(n.trait) && n.nw < w / 50 && chance(0.04))
        n.bond = clamp(n.bond - 1, -100, 100);
}
CQ.beg = () => {
  const c = liveNpcs().filter(n => n.age >= 18 && n.nw < 5e4 && n.cat !== 'parent' && n.cat !== 'prison');
  if (!c.length) return;
  const n = pick(c),
    amt = Math.round(clamp(netWorth() * 0.0004, 500, 60000) / 100) * 100;
  return {
    icon: '🙏',
    title: n.name + ' asks for money',
    body:
      npcLine(
        n,
        pick([
          'I am in trouble and you are the only one I can ask.',
          'You have done so well. Could you spare something for me?',
          'Just a loan, I will pay you back. I promise.',
        ]),
      ) + `<p class="sm mut">${esc(n.role)} · asks for ${money(amt)}</p>`,
    choices: [
      {
        t: 'Give it',
        sub: money(amt),
        off: S.cash < amt,
        do: () => {
          pay(amt);
          n.bond += 12;
          remember(n, 'helped me when I was down', 12);
          n.nw += amt;
          linked(n).forEach(o => (o.bond += 2));
          fx({ pub: 1 });
          return 'They are overwhelmed. People hear about your kindness.';
        },
      },
      {
        t: 'Lend it',
        sub: money(amt) + ', due in a year',
        off: S.cash < amt,
        do: () => {
          pay(amt);
          n.bond += 5;
          later('repay', 12, { who: n.id, amt }, 1);
          return 'They promise to pay it back.';
        },
      },
      {
        t: 'Offer them a job instead',
        do: () => {
          n.job = 'Your company';
          n.bond += 6;
          n.nw += amt / 10;
          fx({ biz: 1 });
          return 'They accept, relieved.';
        },
      },
      {
        t: 'Refuse',
        do: () => {
          n.bond -= 15;
          remember(n, 'refused to help', -15);
          linked(n).forEach(o => {
            o.bond -= 3;
            remember(o, 'heard you refused ' + n.first, -3, 'ripple');
          });
          pushFeed({ topic: 'ripple', a: n.id, b: n.id, d: -1, lines: [], s: n.first + ' tells everyone you turned them down' });
          return 'They leave hurt. They will not keep quiet about it.';
        },
      },
    ],
  };
};
CQ.repay = it => {
  const n = S.ppl[it.pl.who];
  if (!n) return;
  const amt = it.pl.amt,
    good = n.trait === 'honest' || n.trait === 'loyal' || chance(0.5);
  if (good) {
    earn(amt);
    n.bond += 6;
    return {
      icon: '💵',
      title: n.name + ' pays you back',
      body: `<p>${money(amt)} returned, with thanks.</p>`,
      choices: [{ t: 'Nice' }],
    };
  }
  return {
    icon: '💸',
    title: n.name + ' cannot repay',
    body: '<p>They ask for more time.</p>',
    choices: [
      {
        t: 'Forgive the loan',
        do: () => {
          n.bond += 10;
          return 'They will not forget this.';
        },
      },
      {
        t: 'Demand it back',
        do: () => {
          n.bond -= 20;
          remember(n, 'demanded repayment', -15);
          earn(Math.round(amt * 0.4));
          return 'You recover part of it. The friendship suffers.';
        },
      },
    ],
  };
};
CQ.scam = () => {
  const amt = Math.round(clamp(netWorth() * 0.002, 1000, 500000) / 1000) * 1000;
  return {
    icon: '🎭',
    title: 'A "perfect" investment',
    body: `<p>A smooth stranger offers you a guaranteed return of 40%. Minimum ${money(amt)}. He knows your name, and your net worth.</p>`,
    choices: [
      {
        t: 'Invest',
        sub: money(amt),
        off: S.cash < amt,
        do: () => {
          pay(amt);
          if (chance(0.2)) {
            earn(Math.round(amt * 1.4));
            return 'It was real, somehow. You are paid in full.';
          }
          fx({ m: -3 });
          return 'He vanishes. The number is disconnected.';
        },
      },
      {
        t: 'Investigate him',
        do: () => {
          if (chance(clamp(0.3 + S.stats.I / 120, 0.2, 0.9))) {
            fx({ pub: 1 });
            return 'He is a known fraudster. You tip off the police.';
          }
          return 'You find nothing either way. You pass.';
        },
      },
      { t: 'Ignore', do: () => 'You delete his message.' },
    ],
  };
};
CQ.gala = () => {
  const t = Math.max(1, tl()),
    cost = [0, 25000, 250000, 2500000][t];
  return {
    icon: '🥂',
    title: 'Charity gala invitation',
    body: `<p>The city's ${TIERN[t].toLowerCase()}s gather tonight. Tickets ${money(cost)}. Everyone you know in business will be there.</p>`,
    choices: [
      {
        t: 'Attend and donate',
        sub: money(cost),
        off: S.cash < cost,
        big: 1,
        do: () => {
          pay(cost);
          fx({ fame: 3 * t, pub: 3 });
          const n = spawnTier(t);
          n.bond = between(15, 35);
          return 'You meet ' + n.name + ', a ' + n.role.toLowerCase() + '.';
        },
      },
      {
        t: 'Send regrets',
        do: () => {
          fx({ pub: -1 });
          return 'The seat stays empty.';
        },
      },
    ],
  };
};

/* ---- wealth-dependent interactions + safeguards on existing ones ---- */
INTER.flirt.can = n => age() >= 18 && n.age >= 18 && !isKin(n);
INTER.flirt.p = n => clamp(0.15 + S.stats.C / 200 + n.bond / 250 + (S.looks - 50) / 300 + tl() * 0.06, 0.05, 0.85);
INTER.bribe.can = INTER.threat.can = INTER.insult.can = n => n.age >= 18;
Object.assign(INTER, {
  ask: {
    l: 'Ask what is going on',
    ap: 0,
    min: 4,
    p: n => 0.85,
    ok: n => {
      const f = feed()
        .filter(c => c.a === n.id || c.b === n.id)
        .slice(0, 2);
      return f.length ? 'They tell you: ' + f.map(c => '“' + esc(c.s) + '”').join('; ') : 'Nothing much, they say.';
    },
    no: n => {},
    say: 'greet',
    sayOk: 'thanks',
    sayNo: 'goodbye',
  },
  intro: {
    l: 'Ask for an introduction',
    ap: 1,
    min: 16,
    can: n => n.age >= 18 && n.bond >= 15,
    p: n => clamp(n.bond / 110 + n.respect / 300, 0.1, 0.85),
    ok: n => {
      const o = mkNpc({
        cn: n.cn,
        role: pick(['Contact', 'Investor', 'Journalist', 'Official', 'Manager']),
        cat: 'contact',
        bond: between(15, 30),
        cls: chance(0.3) ? 'rich' : '',
      });
      o.links = [n.id];
      n.links.push(o.id);
      remember(o, 'introduced by ' + n.first, 4);
      return 'They introduce you to ' + o.name + ', ' + o.role.toLowerCase() + '.';
    },
    no: n => {
      n.bond -= 2;
    },
    say: 'favor',
    sayOk: 'agree',
    sayNo: 'refuse',
  },
  invest: {
    l: 'Pitch an investment',
    ap: 1,
    min: 18,
    can: n => n.nw >= 1e6 && n.age >= 18,
    p: n => clamp(n.bond / 150 + S.stats.I / 200 + tl() * 0.08 - (n.trait === 'paranoid' ? 0.15 : 0), 0.05, 0.8),
    ok: n => {
      const amt = Math.round(Math.min(n.nw * 0.01 * (0.2 + rnd() * 1.3), 5e8) / 1000) * 1000;
      earn(amt);
      n.bond += 4;
      remember(n, 'invested in you', 5);
      later('investorReturn', between(24, 48), { who: n.id, amt });
      return `They invest ${money(amt)}. They expect returns.`;
    },
    no: n => {
      n.bond -= 4;
      remember(n, 'rejected your pitch', -3);
    },
    say: 'favor',
    sayOk: 'agree',
    sayNo: 'refuse',
  },
  loan: {
    l: 'Ask for a loan',
    ap: 1,
    min: 18,
    can: n => n.nw >= 1e5 && n.age >= 18 && !isKin(n),
    p: n => clamp(n.bond / 120 + (n.trait === 'loyal' ? 0.15 : 0) - (n.trait === 'greedy' ? 0.1 : 0), 0.05, 0.75),
    ok: n => {
      const amt = Math.round(Math.min(n.nw * 0.05, 1e7) / 500) * 500;
      earn(amt);
      n.bond -= 2;
      later('loanDue', between(12, 24), { who: n.id, amt });
      return `They lend you ${money(amt)}.`;
    },
    no: n => {
      remember(n, 'refused you a loan', -2);
    },
    say: 'favor',
    sayOk: 'agree',
    sayNo: 'refuse',
  },
});
CQ.investorReturn = it => {
  const n = S.ppl[it.pl.who];
  if (!n || !n.alive) return;
  const amt = it.pl.amt,
    back = Math.round(amt * 1.5);
  return {
    icon: '📈',
    title: n.name + ' wants returns',
    body: npcLine(n, 'It has been a while. I would like to see what my ' + money(amt) + ' turned into.'),
    choices: [
      {
        t: 'Pay 1.5x',
        sub: money(back),
        off: S.cash < back,
        big: 1,
        do: () => {
          pay(back);
          n.bond += 12;
          fx({ fame: 1, biz: 2 });
          return 'They shake your hand. "Anytime."';
        },
      },
      {
        t: 'Negotiate',
        do: () => {
          if (chance(clamp(0.3 + S.stats.C / 150, 0.2, 0.8))) {
            pay(Math.min(S.cash, amt));
            n.bond += 2;
            return 'You settle at your original stake. They are fine with it.';
          }
          n.bond -= 12;
          return 'They walk out of the meeting.';
        },
      },
      {
        t: 'Refuse to pay',
        big: 1,
        do: () => {
          n.bond -= 35;
          remember(n, 'stiffed me', -35);
          fx({ pub: -6, biz: -3 });
          later('reported', between(1, 4), { who: n.id }, 0.8);
          return 'They call their lawyers.';
        },
      },
    ],
  };
};
CQ.loanDue = it => {
  const n = S.ppl[it.pl.who];
  if (!n || !n.alive) return;
  const amt = it.pl.amt,
    due = Math.round(amt * 1.1);
  return {
    icon: '🏦',
    title: 'Loan from ' + n.name + ' is due',
    body: `<p>${money(due)} with interest.</p>`,
    choices: [
      {
        t: 'Repay',
        sub: money(due),
        off: S.cash < due,
        do: () => {
          pay(due);
          n.bond += 8;
          return 'Clean slate.';
        },
      },
      {
        t: 'Ask for more time',
        do: () => {
          if (chance(0.5)) {
            later('loanDue', 6, it.pl);
            return 'They give you six months.';
          }
          n.bond -= 10;
          S.debt = (S.debt || 0) + due;
          return 'They refuse; the debt moves onto your record.';
        },
      },
    ],
  };
};

/* ---- prison roster: convicted npcs leave contacts/friends/work at once; family stays with a badge ---- */
function prisonTick() {
  for (const n of Object.values(S.ppl)) {
    if (!n.alive) continue;
    if (n.jail && !n.pr && n.jail > S.t) {
      n.pr = 1;
      n.cat0 = n.cat;
      n.vis = 0;
      if (!isKin(n)) n.cat = 'prison';
    } else if (n.pr && (!n.jail || S.t >= n.jail)) {
      n.pr = 0;
      n.jail = 0;
      n.cat = n.cat0 && n.cat0 !== 'prison' ? n.cat0 : 'contact';
      if (!isKin(n) && n.cat === 'friend') n.cat = 'contact';
      n.role = isKin(n) ? n.role : 'Ex-convict';
      n.bond = clamp(n.bond - 8 + n.vis * 5, -100, 100);
      n.nw = Math.round(n.nw * 0.3);
      if (chance(0.5)) n.trait = pick(['cruel', 'proud', 'paranoid', 'kind', 'honest']);
      remember(n, 'came home from prison', -2);
      logAdd(n.name + ' is released from prison. They seem changed.', 'g');
      S.news.unshift({ t: S.t, h: n.name + ' released from prison', k: 'neutral' });
    }
  }
}
function prisonSheet(n, res) {
  sheet(`<div class="row" style="align-items:center">${avatarHTML(n, 54)}<div style="flex:3"><h2>${esc(n.name)}</h2><div class="mut sm">${esc(n.role)} · <span class="rar r1">In prison</span> · ${Math.max(0, n.jail - S.t)} months left</div></div></div>
  ${res || lineFor(n).join('') + replyBtns(n)}<div class="grid mt">${btn('prVisit', n.id, 'Visit', '1 AP')}${age() >= 6 ? btn('prLetter', n.id, 'Write a letter', '1 AP') : ''}${S.pres ? btn('pardon', n.id, 'Pardon', 'costs public support') : ''}</div>`);
}
ACT.prVisit = id => {
  const n = S.ppl[id];
  if (!n || S.ap < 1) return toast('Not enough AP');
  S.ap--;
  n.bond = clamp(n.bond + 6, -100, 100);
  n.vis++;
  remember(n, 'visited me in prison', 8);
  fx({ m: 2 });
  toast('You visit ' + n.first);
  save();
  render();
  prisonSheet(n);
};
ACT.prLetter = id => {
  const n = S.ppl[id];
  if (!n || age() < 6 || S.ap < 1) return toast('Not enough AP');
  S.ap--;
  n.bond = clamp(n.bond + 3, -100, 100);
  n.vis++;
  remember(n, 'wrote me in prison', 4);
  toast('Letter sent');
  save();
  render();
  prisonSheet(n);
};

/* ---- yearly cleanup: the dead leave (only family keeps a memorial), forgotten strangers fade ---- */
YEAR_HOOKS.push(() => {
  const P = S.ppl;
  for (const id in P) {
    const n = P[id];
    if (!n.alive && !isKin(n)) delete P[id];
  }
  const ids = Object.keys(P);
  if (ids.length > 140) {
    ids
      .map(i => P[i])
      .filter(n => !isKin(n) && n.cat === 'contact' && n.bond < 15 && !n.pr)
      .sort((a, b) => a.met - b.met)
      .slice(0, ids.length - 140)
      .forEach(n => delete P[n.id]);
  }
  for (const id in P) if (P[id].links) P[id].links = P[id].links.filter(i => P[i]);
});

/* ---- people tab pieces ---- */
function buzzHTML() {
  const f = feed().slice(0, 6);
  if (!f.length) return '';
  return `<div class="card"><h3>What people are saying</h3>${f.map(c => `<div class="sm" style="margin:6px 0">${c.topic === 'me' ? '💬' : c.topic === 'ripple' ? '📣' : c.topic === 'secret' ? '🤫' : '🗣️'} ${esc(c.s)}<small class="mut"> · ${monthLbl(c.t)}</small></div>`).join('')}</div>`;
}
const monthLbl = t => {
  const d = S.t - t;
  return d <= 0 ? 'this month' : d + ' mo ago';
};

/* a presidency does not freeze the world: stocks, property, pets and people still move once a year */
function presYear() {
  YEAR_HOOKS.forEach(h => h(age()));
  for (const id in S.ppl) {
    const n = S.ppl[id];
    if (!n.alive) continue;
    n.age++;
    n.mood = moodOf(n);
    n.bond = clamp(n.bond - 1, -100, 100);
    if (n.age > 82 && chance((n.age - 80) / 40)) {
      const kin = isKin(n);
      n.alive = false;
      n.cat = 'memorial';
      logAdd(n.name + ' (' + n.role + ') passed away.', 'b');
      if (kin) fx({ hap: -15 });
    }
  }
}
