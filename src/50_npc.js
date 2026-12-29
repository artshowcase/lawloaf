/* ===== people: memory-driven npcs, strict friend list, chat ===== */
const TRAITS = ['loyal', 'greedy', 'honest', 'ambitious', 'paranoid', 'kind', 'cruel', 'lazy', 'clever', 'proud'];
const CATS = {
  parent: 'Parents',
  family: 'Family',
  friend: 'Friends',
  contact: 'Contacts',
  work: 'Work',
  rival: 'Rivals',
  staff: 'Staff',
};
function mkNpc(o) {
  const cn = o.cn || S.at || S.loc,
    c = C(cn),
    g = o.g || pick(['m', 'f']),
    nmz = makeName(c.nm, g),
    ag = o.age ?? between(20, 55);
  const n = {
    id: npcId(),
    first: nmz.first,
    name: nmz.full,
    g,
    age: ag,
    born: S.t - ag * 12,
    cn,
    lang: c.lang.slice(),
    dial: dialFor(cn, ag, o.cls),
    role: o.role || 'Acquaintance',
    cat: o.cat || 'contact',
    trait: o.trait || pick(TRAITS),
    mood: 0,
    bond: o.bond ?? between(5, 35),
    fear: 0,
    respect: between(10, 40),
    mem: [],
    alive: true,
    job: o.job || '',
    secret: chance(0.35)
      ? pick([
          'took a bribe once',
          'cheats on taxes',
          'hides a gambling debt',
          'has a criminal record',
          'is secretly loaded',
          'lied on a résumé',
        ])
      : '',
    lk: lookRandom(g),
    lean: pick(['left', 'right', 'center']),
    met: S.t,
    rel: o.rel || '',
    links: [],
    nb: {},
    vis: 0,
    nw: npcNW(ag, o),
  };
  /* family share a surname; the first name is still theirs alone */
  if (o.sharedLastName) n.name = n.first + ' ' + o.sharedLastName;
  voiceOf(n);
  NameDeck.claim(n);
  S.ppl[n.id] = n;
  linkUp(n);
  return n;
}
function remember(n, k, w, txt) {
  n.mem.push({ k, t: S.t, w, x: txt || '', ...memTraits(k, w) });
  /* grudges that lock things are the last to be forgotten */
  if (n.mem.length > 30)
    n.mem.splice(
      Math.max(
        0,
        n.mem.findIndex(e => !memTraits(e.k, e.w).mechanical_locks.length),
      ),
      1,
    );
}
function moodOf(n) {
  let m = 0;
  for (const e of n.mem) {
    const dt = S.t - e.t;
    m += e.w * Math.max(0, 1 - dt / 48);
  }
  return clamp(m + (n.bond - 30) * 0.4 - n.fear * 0.15 + (n.vibe || 0), -100, 100);
}
function isFriend(n) {
  return n.cat === 'friend' || n.cat === 'parent';
}
const NPCS = cat => Object.values(S.ppl).filter(n => n.alive && n.cat === cat);
function npcCard(n) {
  return `<button class="btn" data-a="chat" data-p="${n.id}"><div class="row" style="align-items:center">${avatarHTML(n, 40)}<div style="flex:3"><b>${esc(n.name)}</b><small>${esc(n.role)} · ${n.age}${n.cat === 'friend' || n.cat === 'parent' ? '' : ' · not a friend'}${tierOfNW(n.nw) && !n.role.includes(tierOfNW(n.nw)) ? ' · ' + tierOfNW(n.nw) : ''}${n.pr ? ' · <span class="rar r1">In prison</span>' : ''}</small>${age() >= 4 ? `<small class="thinks">${esc(thinks(n))}</small>` : ''}</div></div></button>`;
}
/* social interactions: [id,label,minAge,ap,successFn(n)->p,onOk,onFail] */
const INTER = {
  cry: {
    l: 'Cry',
    ap: 0,
    max: 2,
    p: n => 0.9,
    ok: n => {
      n.bond += 2;
      return 'They come running.';
    },
    say: 'goodbye',
    sayOk: 'greet',
    sayNo: 'greet',
  },
  hug: {
    l: 'Hug',
    ap: 0,
    max: 7,
    p: n => 0.9,
    ok: n => {
      n.bond += 4;
      remember(n, 'hug', 4);
    },
    say: 'greet',
    sayOk: 'thanks',
    sayNo: 'goodbye',
  },
  play: {
    l: 'Play',
    ap: 0,
    max: 11,
    p: n => 0.8,
    ok: n => {
      n.bond += 4;
      remember(n, 'played together', 4);
    },
    no: n => {},
    say: 'greet',
    sayOk: 'agree',
    sayNo: 'refuse',
  },
  talk: {
    l: 'Chat',
    ap: 0,
    min: 3,
    p: n => 0.9,
    ok: n => {
      n.bond += 4 + Math.round(looksMod() * 2);
      remember(n, 'chat', 3);
    },
    say: 'greet',
    sayOk: 'thanks',
    sayNo: 'goodbye',
  },
  joke: {
    l: 'Tell a joke',
    ap: 0,
    min: 5,
    p: n => 0.35 + S.stats.C / 200 + (n.trait === 'proud' ? -0.15 : 0),
    ok: n => {
      n.bond += 5;
      remember(n, 'joke', 4);
    },
    no: n => {
      n.bond -= 3;
      remember(n, 'bad joke', -5);
    },
    say: 'joke',
    sayOk: 'agree',
    sayNo: 'insult',
  },
  favor: {
    l: 'Ask for a favor',
    ap: 1,
    min: 12,
    p: n => clamp(n.bond / 100 + n.respect / 300 + (n.trait === 'loyal' ? 0.15 : 0) - (n.trait === 'lazy' ? 0.15 : 0), 0.05, 0.9),
    ok: n => {
      n.bond -= 3;
      remember(n, 'did you a favor', -2);
      fx({ pol: 2, pub: 1 });
      return 'They agree to help.';
    },
    no: n => {
      remember(n, 'refused you', -1);
    },
    say: 'favor',
    sayOk: 'agree',
    sayNo: 'refuse',
  },
  gift: {
    l: 'Give a gift ($200)',
    ap: 1,
    min: 8,
    cash: 200,
    p: n => (n.trait === 'honest' ? 0.55 : 0.85),
    ok: n => {
      n.bond += 8;
      n.respect += 2;
      remember(n, 'gift', 6);
    },
    no: n => {
      n.bond -= 2;
      remember(n, 'awkward gift', -3);
    },
    say: 'thanks',
    sayOk: 'thanks',
    sayNo: 'refuse',
  },
  flirt: {
    l: 'Flirt',
    ap: 1,
    min: 18,
    p: n => clamp(0.15 + S.stats.C / 200 + n.bond / 250 + (S.looks - 50) / 300, 0.05, 0.8),
    ok: n => {
      n.bond += 10;
      remember(n, 'flirted', 7);
      if (n.bond > 60) n.rel = 'dating';
    },
    no: n => {
      n.bond -= 8;
      remember(n, 'rejected you', -8);
    },
    say: 'flirt',
    sayOk: 'flirt',
    sayNo: 'refuse',
  },
  bribe: {
    l: 'Offer a bribe ($2,000)',
    ap: 1,
    min: 18,
    cash: 2000,
    dirty: 1,
    p: n =>
      clamp((C(S.loc).corr / 100) * 0.6 + (n.trait === 'greedy' ? 0.35 : 0) - (n.trait === 'honest' ? 0.45 : 0) + 0.1, 0.03, 0.9),
    ok: n => {
      n.bond += 2;
      remember(n, 'took your bribe', -1, 'bribe');
      n.fear += 5;
      fx({ und: 3, m: -6 });
      S.flags.bribed = (S.flags.bribed || 0) + 1;
      later('bribeLeak', between(3, 14), { who: n.id }, 0.35);
    },
    no: n => {
      remember(n, 'refused your bribe', -12);
      fx({ m: -3 });
      later('reported', between(1, 4), { who: n.id }, 0.6);
    },
    say: 'bribe',
    sayOk: 'agree',
    sayNo: 'warn',
  },
  threat: {
    l: 'Threaten',
    ap: 1,
    min: 16,
    p: n => clamp(S.stats.P / 120 + n.fear / 150 - (n.trait === 'proud' ? 0.2 : 0), 0.05, 0.85),
    ok: n => {
      n.fear += 15;
      n.bond -= 15;
      remember(n, 'threatened you', -20);
      fx({ m: -6, und: 2 });
    },
    no: n => {
      n.bond -= 20;
      remember(n, 'threatened you', -25);
      fx({ pub: -4, m: -4 });
      later('reported', between(1, 3), { who: n.id }, 0.7);
    },
    say: 'threat',
    sayOk: 'agree',
    sayNo: 'insult',
  },
  insult: {
    l: 'Insult',
    ap: 0,
    min: 8,
    p: n => 0.9,
    ok: n => {
      n.bond -= 12;
      remember(n, 'insulted you', -15);
      fx({ m: -2 });
    },
    no: n => {},
    say: 'insult',
    sayOk: 'curse',
    sayNo: 'curse',
  },
};
ACT.chat = id => {
  const n = S.ppl[id];
  if (!n) return;
  if (n.pr) return prisonSheet(n);
  if (away(n)) return awaySheet(n);
  n.mood = moodOf(n);
  /* a pending answer comes once time has passed; otherwise they bring up what they last remember */
  const first = n.pend != null && S.t > n.pend ? answerAsk(n) : recallLine(n);
  save();
  /* from six up people hold a real conversation; little ones just get greeted */
  if (age() >= 6 && n.age >= 6) {
    n.ask = n.said === S.t ? null : n.ask || makeTopic(n);
    const opener = hello(n) + say(n, n.mood < -25 ? 'GREET_COLD' : 'GREET');
    chatSheet(n, [first, npcLine(n, opener), ...(n.ask ? [npcLine(n, n.ask.q)] : [])], '');
    if (n.ask) $('#sheetRoot .grid').insertAdjacentHTML('beforebegin', banterBtns(n));
    return;
  }
  chatSheet(n, [first, npcLine(n, hello(n) + say(n, n.mood < -25 ? 'GREET_COLD' : 'GREET'))], '');
};
/* partners, your children and (while you are a child) your parents travel with you; everyone else stays where they live */
const CLOSED = 'North Korea';
function away(n) {
  const here = S.at || S.loc;
  if (!n.cn || n.cn === here || n.cat === 'staff' || n.cat === 'memorial') return false;
  const withYou = n.id === S.spouse || n.rel === 'dating' || n.cat === 'child' || (age() < 18 && n.cat === 'parent');
  return !withYou || n.cn === CLOSED;
}
function awaySheet(n, said = '') {
  const cut = n.cn === CLOSED || (S.at || S.loc) === CLOSED;
  sheet(
    `<div class="c">${avatarHTML(n, 120)}<h2>${esc(n.first)}</h2><div class="mut sm">${esc(n.role)} · lives in ${esc(n.cn)}</div></div>${said}${
      cut
        ? '<p>The border is closed. No calls, no letters, no visits.</p>'
        : '<p class="sm mut">You are in different countries. Fly there to see them in person.</p>' +
          (age() >= 6 ? btn('farCall', n.id, '📞 Call them', n.called === S.t ? 'already called' : 'free') : '') +
          (age() >= 18 ? btn('travel', n.cn, '✈️ Visit ' + esc(n.cn)) : '')
    }${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.farCall = id => {
  const n = S.ppl[id];
  if (!n || !away(n) || n.cn === CLOSED || (S.at || S.loc) === CLOSED) return;
  if (n.called !== S.t) {
    n.called = S.t;
    n.bond = clamp(n.bond + 3, -100, 100);
    remember(n, 'you called from far away', 3);
    save();
  }
  awaySheet(n, npcLine(n, say(null, 'ME_far'), true) + npcLine(n, say(n, 'FAR')));
};
function chatSheet(n, lines, res) {
  const mood = n.mood < -25 ? '😠' : n.mood < 5 ? '😐' : n.mood < 35 ? '🙂' : '😄';
  const opts = Object.entries(INTER).filter(
    ([k, x]) =>
      (x.min || 0) <= age() &&
      age() <= (x.max ?? 999) &&
      (!x.can || x.can(n)) &&
      (x.ap || 0) <= S.ap &&
      (!x.cash || S.cash >= x.cash),
  );
  sheet(`<div class="c">${avatarHTML(n, 150)}<h2>${esc(n.first)}${age() >= 4 ? ' felt ' + FELT[opinion(n)] : ''}</h2><div class="mut sm">${esc(n.name)} · ${esc(n.role)} · ${n.age} · ${mood} · speaks ${n.lang.map(LNAME).join(', ')}</div></div>${age() >= 4 ? `<div class="c sm thinks">${esc(thinks(n))}</div>` : ''}
  ${memCard(n)}<div class="mt">${lines.map(l => (typeof l === 'string' ? l : bubbleHTML(l.me ? l.sp : l, l.me))).join('')}</div>${res ? `<div class="card sm">${res}</div>` : ''}
  ${n.rel === 'dating' && deck().card ? btn('lvSwipe', '', '← Keep swiping', deck().left + ' left') : ''}
  ${staffButtons(n)}${romanceBtns(n)}${childButtons(n)}
  <div class="grid mt">${opts.map(([k, x]) => `<button class="tile" data-a="inter" data-p="${n.id}|${k}">${x.l}</button>`).join('')}</div>
  ${age() >= 5 && n.cat !== 'friend' && n.cat !== 'parent' ? `<div class="mt">${btn('befriend', n.id, 'Send friend request', n.bond >= 20 ? 'They might accept' : 'Needs more trust first')}</div>` : ''}`);
}
ACT.inter = p => {
  const [id, k] = p.split('|'),
    n = S.ppl[id],
    x = INTER[k];
  if (!n || !x || n.pr || away(n) || (x.can && !x.can(n)) || age() < (x.min || 0) || age() > (x.max ?? 999)) return;
  const grudge = locked(n, LOCK_OF[k]);
  if (grudge) return refuseLocked(n, k, grudge);
  if (x.ap) S.ap -= x.ap;
  if (x.cash) S.cash -= x.cash;
  if (x.dirty) S.dirty += 0;
  const ok = chance(clamp(x.p(n) + goalBias(n, k), 0.02, 0.98));
  let r = (ok ? x.ok : x.no)(n) || '';
  r += ripple(n, k, ok);
  n.mood = moodOf(n);
  /* a minor never answers the adult actions in kind */
  const said = safeI(n, ok ? x.sayOk : x.sayNo),
    mine = say(null, 'ME_' + (Math.min(age(), n.age) < 13 && !['hug', 'cry', 'play'].includes(k) ? 'kid' : k)),
    theirs = say(n, outcomeOf(n, k, said === 'refuse' ? false : ok));
  if (said === 'curse' || said === 'insult') {
    const sw = (cnt().swore = cnt().swore || []);
    if (!sw.includes(n.id)) sw.push(n.id);
  }
  logAdd(`${x.l} → ${n.name}: ${ok ? 'it worked' : 'it did not'}.`, ok ? 'g' : 'b');
  save();
  render0();
  const furious = age() >= 6 && (k === 'insult' || (!ok && ['threat', 'flirt', 'joke'].includes(k) && chance(0.6)));
  if (furious) {
    const sc = outScene(n, theirs);
    sc.body =
      npcLine(n, mine, true) + sc.body + ((ok ? '' : '⚠️ ') + r ? `<div class="card sm">${(ok ? '' : '⚠️ ') + r}</div>` : '');
    closeSheet();
    return queueScene(sc);
  }
  chatSheet(n, [npcLine(n, mine, true), npcLine(n, theirs)], (ok ? '' : '⚠️ ') + r);
};
function render0() {
  const t = $('.top');
  if (t) {
    const w = t.querySelector('.c');
    if (w) w.innerHTML = `<b>${money(S.cash)}</b><small>${S.ap} AP</small>`;
  }
}
ACT.befriend = id => {
  const n = S.ppl[id];
  if (!n || age() < 5) return;
  const grudge = locked(n, 'block_friend');
  if (grudge) return refuseLocked(n, 'befriend', grudge);
  if (n.bond >= 20 && chance(0.7 + n.bond / 300)) {
    n.cat = 'friend';
    remember(n, 'became friends', 10);
    toast(n.name + ' accepted');
    logAdd(n.name + ' is now your friend.', 'g');
  } else {
    remember(n, 'declined friendship', -3);
    toast('They declined');
  }
  save();
  ACT.chat(id);
};
/* people tab: parents pinned; friends is a strict list; everything else under its own header */
VIEW.people = el => {
  const pr = Object.values(S.ppl).filter(n => n.alive && n.pr && isKin(n)),
    sec = (h, l) => (l.length ? `<div class="card"><h3>${h}</h3>${l.map(npcCard).join('')}</div>` : '');
  el.innerHTML =
    buzzHTML() +
      (age() >= 18
        ? btn('staffList', '', '👥 Your people', myCrew().length + ' working for you') +
          (exPres() ? '' : btn('leaders', '', '📞 World leaders', 'they remember what you did'))
        : '') +
      Object.keys(CATS)
        .map(k => sec(CATS[k], NPCS(k)))
        .join('') +
      sec('In prison (family)', pr) || '<div class="card mut">You have not met anyone yet.</div>';
};
CQ.bribeLeak = it => {
  const n = S.ppl[it.pl.who];
  if (!n) return;
  return {
    icon: '🗞️',
    title: 'Your bribe leaked',
    body: `<p>${esc(n.name)}\'s “friend at the paper” has a story about an envelope.</p>`,
    choices: [
      {
        t: 'Deny everything',
        sub: 'Works if the press is weak here',
        big: 1,
        do: () => {
          if (chance(profile(S.loc).press < 50 ? 0.45 : 0.2)) {
            fx({ pub: -2 });
            return 'The story dies. For now.';
          }
          fx({ pub: -12, pol: -8, m: -3 });
          S.flags.stain = 1;
          return 'A second source appears. It becomes a scandal.';
        },
      },
      {
        t: 'Pay the editor',
        sub: money(5000),
        off: S.cash < 5000,
        big: 1,
        do: () => {
          S.cash -= 5000;
          fx({ und: 3, m: -4 });
          return 'The story is “held for further verification.” Forever.';
        },
      },
    ],
  };
};
CQ.reported = it => {
  const n = S.ppl[it.pl.who];
  if (!n) return;
  return {
    icon: '🚔',
    title: 'You were reported',
    body: `<p>${esc(n.name)} went to the authorities.</p>`,
    choices: [
      {
        t: 'Hire a defense lawyer',
        sub: money(3000),
        off: S.cash < 3000,
        big: 1,
        do: () => {
          S.cash -= 3000;
          return chance(0.7)
            ? (fx({ pub: -2 }), 'Charges dropped after a quiet talk.')
            : (fx({ pub: -8, pol: -6 }), 'You settle with a fine and a stain.');
        },
      },
      {
        t: 'Handle it yourself',
        big: 1,
        do: () => {
          if (S.stats.I + S.stats.C > 110 && chance(0.6)) {
            return 'You talk your way out of it.';
          }
          fx({ pub: -10, m: -2, cash: -4000 });
          return 'It costs you a fine and some respect.';
        },
      },
    ],
  };
};
