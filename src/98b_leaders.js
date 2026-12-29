/* every country has a leader who remembers what you did, and neighbours who were watching */
const POWERS = ['United States', 'China', 'Russia', 'United Kingdom', 'France', 'India'];
const leads = () => (W_().lead = W_().lead || {});
const attOf = n => (W_().att = W_().att || {})[n] ?? 0;
const moveAtt = (n, v) => ((W_().att = W_().att || {})[n] = clamp(attOf(n) + v, -100, 100));
/* the four closest countries that still exist */
const neighbours = n =>
  WORLD.filter(c => c.n !== n && c.n !== S.loc && !erased()[c.n])
    .map(c => [
      c.n,
      Math.hypot(c.lat - C(n).lat, (((c.lon - C(n).lon + 540) % 360) - 180) * Math.cos((C(n).lat * Math.PI) / 180)),
    ])
    .sort((a, b) => a[1] - b[1])
    .slice(0, 4)
    .map(x => x[0]);
/* [key, how they are described] */
const NATURES = {
  hawk: 'a hawk who never blinks',
  coward: 'nervous and eager to survive',
  preacher: 'principled and loud about it',
  dealer: 'a dealer with a price for everything',
  fan: 'a secret admirer of strongmen',
};
function leaderOf(n) {
  let p = S.ppl[leads()[n]];
  /* ids can be reused after a new life, so check it really is that country's leader */
  if (p && p.alive && p.cat === 'leader' && p.cn === n && p.nature) return p;
  const title = C(n).top;
  p = mkNpc({ cn: n, age: between(40, 76), role: title + ' of ' + n, cat: 'leader', cls: 'rich', bond: 5 });
  p.nature = pick(Object.keys(NATURES));
  leads()[n] = p.id;
  return p;
}

/* what you did, as a leader would name it */
const DEED = { missile: 'those missiles', nuke: 'that bomb', erase: 'the hole on the map', occupy: 'that occupation' };
/* the leaders who have something to say about what happened to t */
function worldReacts(kind, t) {
  const who = [
      ...(erased()[t] ? [] : [t]),
      ...neighbours(t).slice(0, 2),
      ...POWERS.filter(n => n !== t && n !== S.loc && !erased()[n])
        .sort(() => rnd() - 0.5)
        .slice(0, 2),
    ],
    weight = { missile: 12, occupy: 18, nuke: 35, erase: 60 }[kind];
  const out = [...new Set(who)].map(n => {
    const l = leaderOf(n),
      friendly = l.nature === 'fan' || (l.nature === 'coward' && kind !== 'missile');
    moveAtt(n, friendly ? weight / 3 : -weight * (n === t ? 1.6 : 1));
    l.fear = clamp(l.fear + weight / 2);
    const line = say(l, 'WORLD_' + l.nature, { t, home: S.loc, deed: DEED[kind] });
    remember(
      l,
      'saw you ' + (kind === 'erase' ? 'erase ' : kind === 'nuke' ? 'bomb ' : kind === 'occupy' ? 'occupy ' : 'shell ') + t,
      -weight / 2,
    );
    return { n, id: l.id, line };
  });
  publish(pick(out).n + '’s leader: “' + out[0].line + '”', 'world', 'bad');
  W_().said = { kind, t, at: S.t, out };
  /* and some of them do more than talk */
  if (kind !== 'missile') later('payback', between(1, 4), { n: pick(out).n, t, kind });
  return out;
}
const reactBlock = out =>
  `<div class="card react"><h3>📣 The world reacts</h3>${out
    .map(r => {
      const l = S.ppl[r.id];
      return l
        ? `<button class="say" data-a="leader" data-p="${esc(r.n)}">${avatarHTML(l, 44)}<span><b>${flag(C(r.n).iso)} ${esc(l.name)}</b><small>${esc(l.role)}</small><q>${esc(r.line)}</q></span></button>`
        : '';
    })
    .join('')}<small class="mut">Tap a leader to answer them.</small></div>`;

/* what you can say back: [key, label, sub] */
const LEADER_TALK = [
  ['greet', '📞 Make a friendly call', '1 AP'],
  ['aid', '💰 Send them aid', '$2M'],
  ['deal', '🤝 Offer a trade deal', '1 AP'],
  ['sorry', '🙏 Apologise and pay', '$10M'],
  ['demand', '💸 Demand tribute', 'they pay, or they hate you'],
  ['threaten', '☢️ Threaten them', 'fear buys silence, sometimes'],
  ['mock', '😏 Mock them on live TV', 'your crowd loves it'],
];
function leaderSheet(n, said = '') {
  if (erased()[n])
    return sheet(`<h2>${esc(n)}</h2><p class="bad">There is nobody left to answer.</p>${btn('closeSheet', '', 'Close')}`);
  const l = leaderOf(n),
    a = attOf(n),
    used = (W_().talked = W_().talked || {});
  sheet(
    `<div class="c">${avatarHTML(l, 120)}<h2>${flag(C(n).iso)} ${esc(l.name)}</h2><div class="mut sm">${esc(l.role)} · ${l.age} · ${NATURES[l.nature]}</div></div>${meter(50 + a / 2, a > 30 ? 'Friendly' : a < -30 ? 'Furious' : 'Watching you', a > 30 ? 'good' : a < -30 ? 'bad' : 'warn')}${said}${LEADER_TALK.map(
      ([k, label, sub]) =>
        used[n + k] === year()
          ? `<div class="sm mut">✔ ${label.slice(2)} (done this year)</div>`
          : btn('talk', n + '|' + k, label, sub),
    ).join('')}${btn('closeSheet', '', 'Hang up')}`,
  );
}
ACT.leader = n => {
  if (exPres()) return toast('You hold no office now');
  if (!S.pres && age() < 18) return toast('Nobody puts a child through to a head of state');
  leaderSheet(n);
};
ACT.talk = v => {
  if (exPres()) return toast('You hold no office now');
  const [n, k] = v.split('|'),
    used = (W_().talked = W_().talked || {});
  if (!LEADER_TALK.some(t => t[0] === k) || erased()[n] || used[n + k] === year()) return;
  const l = leaderOf(n),
    cost = { aid: 2e6, sorry: 1e7 }[k];
  if (cost && !pay(cost)) return toast('You cannot afford that');
  if (k === 'greet' || k === 'deal') {
    if (!S.ap) return toast('No action points left this month');
    S.ap--;
  }
  used[n + k] = year();
  const scared = l.nature === 'coward' || l.fear > 60,
    good =
      k === 'greet'
        ? attOf(n) > -50
        : k === 'aid'
          ? attOf(n) > -60
          : k === 'deal'
            ? attOf(n) > -20 || l.nature === 'dealer'
            : k === 'sorry'
              ? l.nature !== 'preacher' || attOf(n) > -70
              : k === 'demand'
                ? scared || (l.nature === 'fan' && chance(0.5))
                : k === 'threaten'
                  ? scared || C(n).mil < 3
                  : attOf(n) > 30;
  moveAtt(
    n,
    {
      greet: good ? 8 : 0,
      aid: good ? 15 : 6,
      deal: good ? 12 : -3,
      sorry: good ? 35 : 10,
      demand: -18,
      threaten: -15,
      mock: -20,
    }[k],
  );
  if (k === 'threaten') l.fear = clamp(l.fear + 30);
  if (k === 'mock') fx({ app: 3, fame: 2 });
  if (k === 'deal' && good) {
    earn(1500000);
    if (S.pres) S.pres.c.gdp = clamp(S.pres.c.gdp + 2);
  }
  if (k === 'demand' && good) {
    const sum = C(n).gdp * 2e6;
    earn(sum, true);
    toast(money(sum) + ' received');
  }
  const line = say(l, good && (k === 'threaten' || k === 'demand') ? 'LEAD_SCARED' : good ? 'LEAD_GOOD' : 'LEAD_BAD');
  remember(l, k === 'mock' ? 'was mocked by you on TV' : 'took your call', good ? 4 : -4);
  logAdd(`${n}: ${line}`, good ? 'g' : 'b');
  if (k === 'mock' || k === 'threaten') publish(S.name + (k === 'mock' ? ' mocks ' : ' threatens ') + n, 'world', 'neutral');
  save();
  render();
  leaderSheet(n, npcLine(l, line));
};

/* a leader you wronged comes back for it */
CQ.payback = it => {
  const { n, t, kind } = it.pl;
  if (erased()[n] || n === S.loc) return;
  const l = leaderOf(n),
    paid = m => {
      if (!pay(m)) {
        fx({ app: -8 });
        return 'You cannot pay. They tell the world that too.';
      }
      moveAtt(n, 25);
      return 'The transfer clears. The anger cools a little.';
    },
    kinds = {
      hawk: {
        title: n + ' sends assassins',
        body: `<p>${esc(l.name)} has not forgotten ${esc(t)}. A car with no plates is following your motorcade.</p>`,
        choices: [
          {
            t: 'Double the guard ($3M)',
            do: () =>
              pay(3e6)
                ? 'They try. They fail. You keep the car as a trophy.'
                : (fx({ H: -30 }), 'You could not pay the guards. The bullet grazes you.'),
          },
          {
            t: 'Walk out in the open',
            big: 1,
            do: () =>
              chance(0.5)
                ? (fx({ app: 12, fame: 8 }), 'The shot misses. The photo of you not flinching is everywhere.')
                : (fx({ H: -35, app: 6 }), 'You are hit. You survive. Barely.'),
          },
        ],
      },
      preacher: {
        title: n + ' takes you to court',
        body: `<p>${esc(l.name)} has filed charges over ${esc(t)}. Cameras wait outside The Hague.</p>`,
        choices: [
          {
            t: 'Send lawyers ($5M)',
            do: () =>
              pay(5e6)
                ? 'Your lawyers drag it out for a decade.'
                : (fx({ pub: -15 }), 'No money, no lawyers. A warrant is issued.'),
          },
          {
            t: 'Call the court a circus',
            do: () => (fx({ app: 4, pub: -10 }), moveAtt(n, -15), 'Your base cheers. The warrant is real anyway.'),
          },
        ],
      },
      coward: {
        title: n + ' sends a gift',
        body: `<p>A plane lands full of gold bars and a nervous letter from ${esc(l.name)}: “${esc(say(null, 'L_GOLD', { land: t }))}”</p>`,
        choices: [
          { t: 'Keep it', do: () => (earn(4e6, true), moveAtt(n, 5), 'Very shiny. Very sweaty letter.') },
          { t: 'Send it back', do: () => (fx({ m: 8 }), moveAtt(n, 30), 'They cannot believe it. Neither can your treasurer.') },
        ],
      },
      dealer: {
        title: n + ' sends the bill',
        body: `<p>Refugees from ${esc(t)} are crowding ${esc(n)}. ${esc(l.name)} wants $6M, or the borders open toward you.</p>`,
        choices: [
          { t: 'Pay $6M', do: () => paid(6e6) },
          {
            t: 'Let them come',
            do: () => (fx({ app: -6, 'c.unrest': 8 }), 'They arrive with nothing, and with stories about you.'),
          },
        ],
      },
      fan: {
        title: n + ' wants in',
        body: `<p>${esc(l.name)}: “${esc(say(null, 'L_FAN', { land: t }))}”</p>`,
        choices: [
          {
            t: 'Shake on it',
            do: () => (moveAtt(n, 40), setRel(n, 'ally'), fx({ m: -5 }), 'You have an ally of the worst kind.'),
          },
          { t: 'Refuse', do: () => (moveAtt(n, -20), 'They look hurt. Then they look at your borders.') },
        ],
      },
    };
  return { icon: '📣', who: n, ...kinds[l.nature] };
};

function leadersSheet() {
  const said = W_().said,
    near = neighbours(S.loc),
    list = [...new Set([...near, ...POWERS, ...Object.keys(leads())])].filter(n => n !== S.loc && !erased()[n]);
  sheet(
    `<h2>📞 World leaders</h2>${said ? reactBlock(said.out.filter(r => !erased()[r.n])) : ''}<div class="grid2">${list
      .map(n => {
        const a = attOf(n);
        return btn(
          'leader',
          n,
          flag(C(n).iso) + ' ' + esc(n),
          (near.includes(n) ? 'neighbour · ' : '') + (a > 30 ? '🙂 friendly' : a < -30 ? '😠 furious' : '😐 watching'),
        );
      })
      .join('')}</div>${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.leaders = () => (exPres() ? toast('You hold no office now') : leadersSheet());
