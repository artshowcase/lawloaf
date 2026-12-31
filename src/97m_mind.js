/* ===== the mind: everyone who talks to you knows this world, and can act in it ===== */
/* [when someone asks about it, how it really works here, where the button takes you] */
const MIND_GUIDE = [
  [
    /national id|\bid card\b|\bid\b/,
    'National ID: Life tab, Services, ID office. From age 15, $20. Loans and adult passports need it.',
    'idoffice',
  ],
  [/passport/, 'Passport: the ID office, $120. Adults need the national ID first.', 'idoffice'],
  [
    /visa|embassy/,
    'Visa: Life tab, Services, Embassy window (18+). Needs a passport, costs a fee, lasts 5 years, and a bad underworld name can get it refused.',
    'embassy',
  ],
  [
    /travel|fly\b|flight|abroad|go to another country|holiday/,
    'Flying: 18+, with a passport and that country’s visa, then pick the country on the World tab map and tap Travel.',
    'world',
  ],
  [
    /loan|borrow from|mortgage/,
    'Loans: Bank, 18+. You need your national ID, you sign the agreement, and your credit score must be high enough (580, or 640 for a mortgage).',
    'bank',
  ],
  [
    /bank|savings|interest|bankrupt/,
    'Bank: savings earn 3% a year, loans are repaid there, and bankruptcy wipes heavy debt at a price.',
    'bank',
  ],
  [
    /tax|evade|audit/,
    'Tax: the Bank has honest, offshore and evade. Evading is a crime and an audit can cost more than the tax.',
    'bank',
  ],
  [
    /stock|invest|crypto|coin|market|trade|shares|ipo/,
    'Markets: the Market tab (16+). Deposit cash, then buy, sell, short or set orders. You can also hire an investor on a salary or for a share of profit.',
    'market',
  ],
  [
    /house|apartment|car\b|yacht|jet|property|asset|island|mansion/,
    'Assets: the Assets tab (18+). Buy homes and vehicles, rent them out, or share them with people from a chat.',
    'assets',
  ],
  [
    /company|business|startup|factory/,
    'Company: Work tab, Company card (18+). Pick a trade, fill the seats, develop parts, launch products, find investors.',
    'work',
  ],
  [
    /president|election|politic|govern|minister|mayor/,
    'Politics: finish law school, pass the bar, then climb the ladder from the Work tab with Run for. Reputation, money and looks sway votes. A president governs month by month.',
    'work',
  ],
  [
    /bar exam|lawyer|law school|judge|career/,
    'Law career: study while young, take the bar exam on the Work tab at 24 (ten questions, six to pass), then rise.',
    'work',
  ],
  [/doctor|medical|surgery|surgeon/, 'Medicine: the Work tab has the doctor path: enrol, exams, clinic and surgery.', 'work'],
  [
    /marry|dating|girlfriend|boyfriend|wife|husband|wedding|child|baby/,
    'Love: the Phone has the dating app (18+). Chat to raise the bond, then marry, and have children from the Love tab.',
    'love',
  ],
  [/health|sick|hospital|check.?up|gym/, 'Health: the Health tab, or a check-up at the Clinic under Services.', 'health'],
  [/eat|food|hungry|restaurant|cafe|coffee/, 'Food: the Restaurant and Café are under Services on the Life tab.', 'restaurant'],
  [/hotel|sleep|rest\b/, 'Hotel: under Services, 18+, a night restores mood and health.', 'hotel'],
  [
    /crime|police|report|spy|court|jail|sue/,
    'Justice: you can spy on someone from their page, file a report if they really did something, and get paid on conviction. Suing is under Court.',
    'court',
  ],
  [
    /chess|chess hall|elo|nostradamus/,
    'Chess: the chess card on the Life tab: casual games, the chess hall, and titled tournaments.',
  ],
  [/box(ing)?\b|fight club|champion/, 'Boxing: the games on the Life tab: train, spar, turn professional at 18 after 5 wins.'],
  [/casino|gambl/, 'Casino: 18+, under the games. The house usually wins.'],
  [
    /age up|next year|time pass|action point|\bap\b/,
    'Time: Age up on the Life tab moves one year and gives fresh actions. A president moves month by month.',
  ],
  [/achievement/, 'Achievements: the Me tab lists them.', 'me'],
  [/save|export|import/, 'Saves: the Me tab can export and import your life.', 'me'],
  [/leaderboard|rank/, 'The Ranks tab shows the leaderboard.', 'board'],
];
const MIND_HUBS = ['bank', 'assets', 'market', 'health', 'love', 'court'],
  MIND_TABS = ['work', 'world', 'me', 'board', 'people', 'life'],
  MIND_PLACE = {
    idoffice: 'ID office',
    embassy: 'embassy',
    restaurant: 'restaurant',
    cafe: 'café',
    hotel: 'hotel',
    clinic: 'clinic',
    police: 'police station',
    airport: 'airport desk',
  };
const mindSafe = f => {
  try {
    return f() || '';
  } catch (e) {
    return ''; /* one odd old save field must not silence a chat */
  }
};
const mindMine = n => `${n.name} (${n.role}, ${n.age})`;
const mindPeople = () =>
  Object.values(S.ppl)
    .filter(n => n.alive && !n.pr && n.cat !== 'memorial')
    .sort((a, b) => mindRank(a) - mindRank(b) || b.bond - a.bond);
const mindRank = n =>
  S.spouse === n.id ? 0 : ['parent', 'family'].includes(n.cat) ? 1 : n.cat === 'friend' ? 2 : n.cat === 'rival' ? 3 : 4;
const mindDid = () => S.log.filter(l => /^You /.test(l.x));
/* the whole save, one line per subject */
function mindFacts() {
  const d = papers(),
    x = X(),
    L = [
      [
        'Date',
        () =>
          `${dateStr()}. The player ${S.name} is ${age()}, ${S.gender === 'f' ? 'female' : 'male'}, born in ${S.country}, lives in ${S.loc}${S.at ? `, currently visiting ${S.at}` : ''}${inside() ? ', and is in jail' : ''}`,
      ],
      [
        'Body and mind',
        () =>
          `health ${Math.round(S.stats.H)}, happiness ${Math.round(S.hap)}, morality ${Math.round(S.m)} (-100 to 100), ${STATS.map(([k, n]) => n + ' ' + Math.round(S.stats[k])).join(', ')}, looks ${S.looks}`,
      ],
      [
        'Standing',
        () =>
          `fame ${Math.round(S.fame)}, ${Object.entries(RKEYS)
            .map(([k, n]) => `${n} reputation ${Math.round(S.rep[k])}`)
            .join(', ')}, job ${S.job}, ${S.ap} actions left this ${S.pres ? 'month' : 'year'}`,
      ],
      [
        'Money',
        () =>
          `cash ${money(S.cash)}, savings ${money(x.sav || 0)}, debt ${money(S.debt || 0)}, dirty cash ${money(S.dirty || 0)}, tax mode ${x.tax || 'honest'}`,
      ],
      [
        'Market',
        () =>
          S.mk &&
          `account worth ${money(mkEq())}, holding ${
            Object.entries(S.mk.hold)
              .map(([k, h]) => `${+h.q.toFixed(2)} ${k}`)
              .join(', ') || 'nothing'
          }`,
      ],
      [
        'Hired investor',
        () =>
          x.hired &&
          `${x.hired.name} manages ${money(x.hired.pot)} of the ${money(x.hired.in)} put in, deal: ${DEALS[x.hired.deal || 'share'](x.hired)}`,
      ],
      [
        'Company',
        () =>
          co() &&
          `${co().name} (${indOf(co().ind).name}): fund ${money(co().funds)}, reputation ${Math.round(co().rep)}, player owns ${coShare(coFix(co()))}%, product quality ${coQual(co()).toFixed(1)} of 5`,
      ],
      [
        'Property and vehicles',
        () =>
          (x.inv || [])
            .map(e => `${itemName(e)} (${money(e.v || 0)}${e.tenant ? ', someone lives there' : ''})`)
            .slice(0, 20)
            .join(', '),
      ],
      [
        'Papers',
        () =>
          `national ID ${d.id ? d.id.no : 'none'}, passport ${d.pp ? d.pp.no : 'none'}, valid visas ${Object.keys(d.visa).filter(hasVisa).join(', ') || 'none'}`,
      ],
      [
        'Family',
        () =>
          `spouse ${S.spouse && S.ppl[S.spouse] ? S.ppl[S.spouse].name : 'none'}; ${
            mindPeople()
              .filter(n => mindRank(n) === 1)
              .map(mindMine)
              .join('; ') || 'no living family listed'
          }`,
      ],
      [
        'Everyone they know',
        () =>
          `${mindPeople().length} people, closest: ${mindPeople()
            .slice(0, 30)
            .map(n => `${n.name} (${n.role}, ${n.age}, bond ${Math.round(n.bond)}${n.jail > S.t ? ', in jail' : ''})`)
            .join('; ')}`,
      ],
      [
        'Life so far, newest first',
        () =>
          S.log
            .slice(0, 25)
            .map(l => `[age ${Math.floor(l.t / 12) - (S.younger || 0)}] ${l.x}`)
            .join(' '),
      ],
      [
        'Headlines',
        () =>
          S.news
            .slice(0, 6)
            .map(n => String(n.h).replace('{S}', S.name))
            .join(' | '),
      ],
      [
        'Government',
        () =>
          `${S.loc} is ${GOVLABEL(C(S.loc))}, led by the ${C(S.loc).top}. ${S.pres ? `The player IS the ${C(S.loc).top}: approval ${Math.round(S.pres.app)}, economy ${Math.round(S.pres.c.growth)}, unrest ${Math.round(S.pres.c.unrest)}, treasury ${money(treasury())}` : ''}`,
      ],
      [
        'Trouble',
        () =>
          `police heat ${Math.round(probe().heat || 0)}, people killed ${S.flags.kills || 0}, open court cases ${
            Object.values(S.court || {})
              .filter(c => c.st < 3)
              .map(c => `${S.ppl[c.who]?.name} for ${c.crime}`)
              .join(', ') || 'none'
          }`,
      ],
      [
        'Pastimes',
        () =>
          [
            x.box?.w != null && `boxing ${x.box.w}-${x.box.l}`,
            x.pets?.length && `pets: ${x.pets.map(p => p.name || p.n).join(', ')}`,
          ]
            .filter(Boolean)
            .join(', '),
      ],
    ];
  return L.map(([k, f]) => [k, mindSafe(f)])
    .filter(l => l[1])
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
}
/* everything about one person the player named */
function mindPerson(n) {
  const links = (n.links || []).map(i => S.ppl[i]?.name).filter(Boolean);
  return `${n.name}: ${n.role}, ${n.age}, ${n.g === 'f' ? 'female' : 'male'}, ${n.cn}, ${n.alive ? 'alive' : 'dead'}, ${n.trait}, bond with the player ${Math.round(n.bond)}${n.jail > S.t ? ', in jail' : ''}${links.length ? ', knows ' + links.join(', ') : ''}`;
}
const mindNamed = text => {
  const words = new Set(
    String(text)
      .toLowerCase()
      .match(/[\p{L}’'-]{3,}/gu) || [],
  );
  return Object.values(S.ppl)
    .filter(n => words.has(String(n.first).toLowerCase()))
    .slice(0, 6);
};
function mindPrompt(p) {
  const said = [...p.cs.chat].reverse().find(m => m.who === 'you')?.text || '',
    named = mindNamed(said);
  return `
THE WORLD AS IT REALLY IS (you are aware of all of it, like someone who lives in it. Use the exact figures and names when asked. Never invent a fact that contradicts this. Speak of it as your character would, and do not recite it unasked):
${mindFacts()}
${named.length ? 'PEOPLE THEY JUST MENTIONED:\n' + named.map(mindPerson).join('\n') : ''}
HOW THINGS WORK HERE (give these directions correctly when asked how to do something):
${MIND_GUIDE.map(g => '- ' + g[1]).join('\n')}
THINK BEFORE YOU ANSWER: what do they really mean, what happened earlier in this conversation, what do you feel about it, and what would you want next. You are a person with a life that moves forward, not an assistant.
YOU CAN ALSO ACT. Add "do" to the JSON only when it truly fits what was said; the player then gets a button:
{"type":"give","amount":n} you offer them money. {"type":"ask","amount":n} you ask them for money, or they offered to send some. {"type":"meet"} you want to meet up now. {"type":"manage","amount":n} they want you to invest their money. {"type":"backco"} you invest in their company. {"type":"live"} you accept moving into their home. {"type":"ride"} you accept a ride. {"type":"evict"} they want you out and you agree. {"type":"go","place":"one of ${[...Object.keys(MIND_PLACE), ...MIND_HUBS, ...MIND_TABS].join('|')}"} take them to that screen. {"type":"intro","job":"lawyer"} you introduce them to someone you know. {"type":"quiet"} you are too angry and stop answering for a year.
Add "now":"..." (under 15 words) only if your own life has moved on since "GOING ON IN YOUR LIFE".`;
}

/* ---------- what they offer, done only when you tap it ---------- */
const mindCap = p => (p.age < 18 ? cost(20) : ['Parent', 'Family', 'Partner'].includes(p.tier) ? cost(2000) : cost(500));
/* refuses anything the person could not really do, whatever was suggested */
function mindAct(p, d) {
  if (!d || typeof d !== 'object') return null;
  const type = String(d.type),
    n = Math.round(+d.amount || 0),
    can = p.kind === 'npc' && npceMayShare(p),
    once = k => (p.cs['once_' + k] ?? -1) !== year();
  if (type === 'give' && can && p.cs.score >= 20 && once('give') && n > 0) return { type, amount: Math.min(n, mindCap(p)) };
  if (type === 'ask' && can && n > 0) {
    const amount = Math.min(n, Math.max(cost(50), Math.min(Math.floor(S.cash * 0.1), cost(5000))));
    return amount <= S.cash ? { type, amount } : null;
  }
  if (type === 'meet' && can && once('meet')) return { type };
  if (type === 'go' && (MIND_PLACE[d.place] || MIND_HUBS.includes(d.place) || MIND_TABS.includes(d.place)))
    return { type, place: d.place };
  if (type === 'intro' && can && p.cs.score >= 0 && once('intro')) {
    const job = String(d.job || '')
      .replace(/[^\p{L} -]/gu, '')
      .trim()
      .slice(0, 24);
    return job ? { type, job } : null;
  }
  if (type === 'quiet' && p.cs.score < -10) return { type };
  return null;
}
const mindPlace = v => MIND_PLACE[v] || v;
function mindButton(p, a) {
  if (!a || a.used || a.type === 'quiet') return '';
  const first = esc(p.name.split(' ')[0]),
    label =
      a.type === 'give'
        ? `💵 Take ${money(a.amount)}`
        : a.type === 'ask'
          ? `💸 Send ${first} ${money(a.amount)}`
          : a.type === 'meet'
            ? `🤝 Meet ${first} (1 AP)`
            : a.type === 'intro'
              ? `📇 Meet their ${esc(a.job)}`
              : `➡️ Take me to the ${esc(mindPlace(a.place))}`;
  return `<button class="btn pri mindo" data-a="mindDo">${label}</button>`;
}
const mindBond = (p, d) => {
  p.cs.score = clamp(p.cs.score + d, -100, 100);
  if (p.kind === 'npc') p.who.bond = clamp(Math.round(30 + p.cs.score / 1.4));
};
ACT.mindDo = () => {
  const p = npcePersona(NPCE.key),
    m = p?.cs.chat.at(-1),
    a = m?.who === 'them' && m.alts[m.i].a;
  if (!a || a.used || NPCE.busy) return;
  /* checked again: cash, age and the year may have moved since it was offered */
  if (a.type !== 'go' && !mindAct(p, a)) return toast('That is not on offer any more');
  if (a.type === 'go') {
    if (MIND_PLACE[a.place]) return ACT.svc(a.place);
    ACT.closeSheet();
    return MIND_HUBS.includes(a.place) ? ACT.hub(a.place) : ACT.tab(a.place);
  }
  npceCommit(p);
  if (a.type === 'give') {
    earn(a.amount);
    p.cs.once_give = year();
    logAdd(`${p.name} gave you ${money(a.amount)}.`, 'g');
  } else if (a.type === 'ask') {
    if (!pay(a.amount)) return;
    mindBond(p, 6);
    npceKeep(p, `They sent me ${money(a.amount)} when they were ${age()}. A favour I owe.`);
    logAdd(`You sent ${p.name} ${money(a.amount)}.`, 'n');
  } else if (a.type === 'meet') {
    if (S.ap < 1) return toast('No actions left this year');
    S.ap--;
    p.cs.once_meet = year();
    fx({ hap: 4 });
    mindBond(p, 6);
    npceKeep(p, `We spent time together when they were ${age()}.`);
    logAdd(`You spent time with ${p.name}.`, 'n');
  } else if (a.type === 'intro') {
    const n = mkNpc({ cat: 'contact', role: a.job[0].toUpperCase() + a.job.slice(1), age: between(25, 55), bond: 40 });
    n.links = [p.who.id];
    (p.who.links || (p.who.links = [])).push(n.id);
    p.cs.once_intro = year();
    logAdd(`${p.name} introduced you to ${n.name}, ${a.job}.`, 'g');
  }
  a.used = 1;
  save();
  render();
  npceDraw();
};

/* ---------- without Claude: straight answers from the same facts ---------- */
const mindKin = {
  mom: n => n.role === 'Mother',
  mum: n => n.role === 'Mother',
  mother: n => n.role === 'Mother',
  dad: n => n.role === 'Father',
  father: n => n.role === 'Father',
  wife: n => n.id === S.spouse,
  husband: n => n.id === S.spouse,
  spouse: n => n.id === S.spouse,
  partner: n => n.id === S.spouse || n.official,
  girlfriend: n => n.rel === 'dating' || n.official,
  boyfriend: n => n.rel === 'dating' || n.official,
  kids: n => n.role === 'Child',
  children: n => n.role === 'Child',
  family: n => ['parent', 'family'].includes(n.cat),
  friends: n => n.cat === 'friend',
  enemies: n => n.cat === 'rival',
  rivals: n => n.cat === 'rival',
  boss: n => /boss|manager/i.test(n.role),
};
function mindAnswer(p, q) {
  const d = papers(),
    has = re => re.test(q);
  if (
    has(
      /how much (money|cash|savings|debt)|how much do i (have|owe)|my (money|cash|balance|savings|debt)\b|am i (rich|broke|poor)|do i owe|net worth/,
    )
  )
    return `You have ${money(S.cash)} in cash, ${money(X().sav || 0)} in savings and you owe ${money(S.debt || 0)}.`;
  if (has(/how old am i|what is my age|whats my age/)) return `You are ${age()}. It is ${dateStr()}.`;
  if (has(/what (year|month|day|date) is it|todays date/)) return `It is ${dateStr()}.`;
  if (has(/where am i|what country (am i|do i)|where do i live/))
    return S.at ? `You are visiting ${S.at}. Home is ${S.loc}.` : `You are in ${S.loc}.`;
  if (has(/what is my job|whats my job|what do i do for (a living|work)|what am i now|where do i work/))
    return `Your job is ${S.job || 'nothing yet'}.`;
  const kin = q.match(/\bwho (?:is|are) my (\w+)/);
  if (kin && mindKin[kin[1]]) {
    const who = mindPeople().filter(mindKin[kin[1]]).slice(0, 5);
    return who.length
      ? who.map(n => `${n.name}, ${n.age}`).join('; ') + '.'
      : `As far as I know you have no ${kin[1]} right now.`;
  }
  if (has(/do i have (a |an )?(id|passport|visa)|my (id|passport|visa)s?\b/) && !has(/how (do|can|to)/))
    return `National ID: ${d.id ? d.id.no : 'you have none'}. Passport: ${d.pp ? d.pp.no : 'none'}. Visas: ${Object.keys(d.visa).filter(hasVisa).join(', ') || 'none'}.`;
  if (has(/what do i own|(what|which|list|show|how many).*\bmy (house|houses|car|cars|assets|property|properties)\b/))
    return (X().inv || []).length
      ? `You own ${X().inv.slice(0, 8).map(itemName).join(', ')}.`
      : 'You own no property or vehicles yet.';
  if (has(/how is my (company|business)|my (company|business|firm)\b/) && !has(/how (do|can|to)|start/))
    return co()
      ? `${co().name} has ${money(co().funds)} in the fund and a reputation of ${Math.round(co().rep)}.`
      : 'You have no company yet. You can start one from the Work tab at 18.';
  if (has(/my (stocks|shares|portfolio|investments)/))
    return (
      mindSafe(
        () =>
          Object.entries(S.mk.hold)
            .map(([k, h]) => `${+h.q.toFixed(2)} ${k}`)
            .join(', ') &&
          `You hold ${Object.entries(S.mk.hold)
            .map(([k, h]) => `${+h.q.toFixed(2)} ${k}`)
            .join(', ')}.`,
      ) || 'You hold no stocks right now.'
    );
  if (has(/my (health|happiness|looks|stats|reputation|fame)|how am i (doing|looking)/))
    return `Health ${Math.round(S.stats.H)}, happiness ${Math.round(S.hap)}, looks ${S.looks}, fame ${Math.round(S.fame)}.`;
  if (has(/what (did|have) i (do|done)|what happened (to me )?(this|last) year|my (past|history|life story)/)) {
    const did = mindDid().slice(0, 3);
    return did.length ? 'Lately: ' + did.map(l => l.x).join(' ') : 'Nothing worth telling yet.';
  }
  if (has(/\bnews\b|headlines|happening in the world|whats happening/))
    return S.news.length
      ? 'The latest: ' +
          S.news
            .slice(0, 2)
            .map(n => String(n.h).replace('{S}', S.name))
            .join('. ')
      : 'A quiet news day.';
  if (has(/who (is|runs|leads).*(president|leader|country|government)/))
    return S.pres
      ? `You do. You are the ${C(S.loc).top} of ${S.loc}.`
      : `${S.loc} is led by the ${C(S.loc).top}. Call it what it is: ${GOVLABEL(C(S.loc))}.`;
  if (has(/who is|tell me about|what about|do you know|how is|where is/)) {
    const found = mindNamed(q),
      n = found.find(o => o !== p.who);
    if (!n && found.length) return `That is me you are asking about. I ${p.cs.backstory}, and these days it is ${p.cs.now.x}.`;
    if (n)
      return `${n.name}: ${String(n.role).toLowerCase()}, ${n.age}, ${n.alive ? `in ${n.cn}` : 'gone now'}. ${n.alive ? (n.bond > 60 ? 'You two are close.' : n.bond < 25 ? 'Things are cold between you.' : 'You two get along well enough.') : ''}`.trim();
  }
  if (has(/how (do|can|would|should) (i|we)|how to|where (do|can) i|i (want|need) (to|a|an)|take me to/)) {
    const g = MIND_GUIDE.find(e => e[0].test(q));
    if (g) return g[1];
  }
  return '';
}
const mindAnswerBase = npceAnswerTo;
npceAnswerTo = function (p, said) {
  const q = npceClean(said);
  return (!NPCE_INSULT.test(said) && ((p.kind === 'staff' && staffAnswer(p, q)) || mindAnswer(p, q))) || mindAnswerBase(p, said);
};
const mindLocalBase = npceLocal;
npceLocal = function (p, said) {
  const r = mindLocalBase(p, said),
    q = npceClean(said || ''),
    g =
      /how (do|can|would|should) (i|we)|how to|where (do|can) i|i (want|need) (to|a|an)|take me to/.test(q) &&
      MIND_GUIDE.find(e => e[0].test(q));
  if (g?.[2]) r.act = { type: 'go', place: g[2] };
  return r;
};
/* a long sentence is never said twice; short everyday words stay free */
function mindUnique(text) {
  const out = String(text)
    .split(/(?<=[.!?])\s+/)
    .filter(s => s.split(/\s+/).length < 6 || (!npceUsed(s) && (npceMark(s), true)))
    .join(' ');
  npceSaveBook();
  return out || String(text);
}
/* the words appear as Claude writes them */
function mindLive(text) {
  const m = /"reply"\s*:\s*"((?:[^"\\]|\\.)*)/.exec(text),
    el = $('#npcChat .msg.typing span');
  if (m && el) el.textContent = m[1].replace(/\\n/g, ' ').replace(/\\(.)/g, '$1');
}
