/* ============================ npcEngine.js ============================
   Free-form NPC chat: character sheets, lookism and social distance, two-tier memory, a live feed of what
   you have done, and encounters that come to you. Replies are written by Claude on the claude.ai page
   (the `sample` capability); anywhere else a small word-mixer answers.
   Public API: recordPlayerAction(text, visibility) · triggerRandomEncounter(force) · NPCE.open(key)
   ===================================================================== */
const NPCE = { ai: undefined, busy: 0, auto: true, key: '' };

/* ---------- what you have done ---------- */
/* visibility: 'public' anyone may know, 'circle' people close to you, 'secret' only a rumour */
function recordPlayerAction(actionText, visibility = 'public') {
  if (!S || !actionText) return;
  const feed = X().seen || (X().seen = []);
  if (feed[0]?.x === actionText && feed[0].t === S.t) return;
  feed.unshift({ t: S.t, x: String(actionText).slice(0, 180), v: visibility });
  if (feed.length > 60) feed.length = 60;
}
/* everything worth knowing already goes through the life log */
const npceLog = logAdd;
logAdd = function (text, cls) {
  npceLog(text, cls);
  if ((cls === 'g' || cls === 'b') && /^You /.test(text)) npceStir(text, cls); /* only your own deeds, never raw reports */
  recordPlayerAction(
    text,
    /stole|steal|brib|launder|killed|murder|smuggl|evad|affair|cheat/i.test(text)
      ? 'secret'
      : /asked|dat|married|baby|family|mum|dad|school|money|loan|debt|paid|sick|diagnos|cancer|therap/i.test(text)
        ? 'circle'
        : 'public',
  );
};
const npceCrime = crime;
crime = function () {
  npceCrime();
  recordPlayerAction('You broke the law.', 'secret');
};

/* ---------- character sheets ---------- */
const NPCE_TIERS = ['Stranger', 'Acquaintance', 'Friend', 'Parent', 'Family', 'Partner', 'Boss', 'Rival', 'Enemy'];
const NPCE_SWEAR = ['never swears', 'swears mildly', 'swears freely', 'swears constantly'];
const NPCE_POOL = {
  back: [
    'grew up over a shop that never closed',
    'was the quiet one until a bad year changed that',
    'moved towns three times before turning sixteen',
    'raised two younger siblings and resents it a little',
    'peaked in school and knows it',
    'lost money on a friend and never forgot',
  ],
  mind: [
    'reads people fast and trusts slowly',
    'needs to win small arguments',
    'is soft underneath the noise',
    'worries about money all the time',
    'gets bored and stirs things up',
    'keeps score of favours',
  ],
  quirk: [
    'short sentences',
    'ends thoughts with "yeah?"',
    'trails off with "…"',
    'calls people "boss"',
    'asks a question back before answering',
    'laughs at their own jokes',
    'speaks very precisely',
    'all lowercase, lazy typing',
  ],
  motive: [
    'wants someone to owe them',
    'is quietly looking for a way out of this town',
    'wants to be taken seriously',
    'is hunting for money',
    'wants a real friend and would never say it',
    'wants to see you fail',
  ],
  mood: ['calm', 'restless', 'cheerful', 'tired', 'irritable', 'curious'],
};
const npceHash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const npcePick = (list, seed, k) => list[npceHash(seed + k) % list.length];
/* the engine works on a "persona": {key, who (the saved object), name, age, g, lk, role, tier} */
function npcePersona(key) {
  const [kind, a, b] = String(key).split(':');
  let who, o;
  if (kind === 'npc') {
    who = S.ppl[a];
    if (!who || !who.alive) return null;
    o = { name: who.name, age: who.age, g: who.g, lk: who.lk, role: who.role };
  } else if (kind === 'hall') {
    who = X().hall?.[a]?.[+b];
    if (!who) return null;
    o = { name: who.name, age: HALL[+b][1], g: HALL[+b][2], lk: who.lk, role: HALL[+b][3], temper: HALL[+b][4], elo: who.elo };
  } else if (kind === 'str') {
    who = (X().strangers || []).find(s => s.id === a);
    if (!who) return null;
    o = { name: who.name, age: who.age, g: who.g, lk: who.lk, role: who.role };
  } else return null;
  return npceSheet({ key, kind, who, ...o });
}
function npceSheet(p) {
  const w = p.who,
    seed = p.name + p.age + p.role;
  const cs =
    w.cs ||
    (w.cs = {
      backstory: npcePick(NPCE_POOL.back, seed, 'b'),
      traits: [w.trait || npcePick(TRAITS, seed, 't'), npcePick(NPCE_POOL.mind, seed, 'm')],
      quirks: npcePick(NPCE_POOL.quirk, seed, 'q'),
      profanity: p.age < 16 ? 0 : p.temper === 'hothead' ? 3 : npceHash(seed + 'p') % 4,
      motive: npcePick(NPCE_POOL.motive, seed, 'v'),
      example: '',
      mood: npcePick(NPCE_POOL.mood, seed, 'o'),
      tier: '',
      score: clamp(Math.round(kindScore(p)), -100, 100),
      chat: [],
      ltm: [],
    });
  if (!cs.example) cs.example = npceExample(p, cs);
  /* everyone has something of their own going on, new each year */
  if (!cs.now || cs.now.y !== year()) cs.now = { y: year(), x: npceLife(p) };
  p.cs = cs;
  npceSync(p);
  p.tier = cs.tier || npceTier(p);
  return p;
}
const kindScore = p => (p.kind === 'npc' ? (p.who.bond - 30) * 1.4 - (p.who.cat === 'rival' ? 40 : 0) : p.who.like || 0);
/* closeness has one source of truth (bond). The chat score only ever moves it by the difference, and follows it when
   something outside the chat moves it */
function npceSync(p) {
  if (p.kind !== 'npc') return;
  const c = p.cs,
    b = p.who.bond;
  if (c.b === undefined) c.s = c.score = clamp(Math.round(kindScore(p)), -100, 100);
  else if (c.b !== b) {
    const was = c.score;
    c.score = clamp(Math.round(c.score + (b - c.b) * 1.4), -100, 100);
    c.s += c.score - was;
  }
  c.b = b;
}
function npceBond(p) {
  if (p.kind !== 'npc') return;
  const c = p.cs;
  c.b = p.who.bond = clamp(Math.round(p.who.bond + (c.score - c.s) / 1.4), -100, 100);
  c.s = c.score;
}
function npceTier(p) {
  const n = p.who;
  if (p.kind === 'str') return 'Stranger';
  if (p.kind === 'hall') return p.cs.score <= -30 ? 'Rival' : n.w + n.l ? 'Acquaintance' : 'Stranger';
  if (n.cat === 'parent') return 'Parent';
  if (S.spouse === n.id || n.official) return 'Partner';
  if (/boss|manager|chief/i.test(n.role)) return 'Boss';
  if (n.cat === 'rival') return p.cs.score <= -50 ? 'Enemy' : 'Rival';
  if (n.cat === 'family') return 'Family';
  if (n.cat === 'friend') return 'Friend';
  return p.cs.score > -20 ? 'Acquaintance' : 'Rival';
}
/* a sample of their voice, so the model keeps it */
function npceExample(p, cs) {
  const swear = ['', 'Damn. ', 'Hell, no. ', 'Oh, for f*** sake. '][cs.profanity],
    tail = /yeah/.test(cs.quirks) ? ' Yeah?' : /trails/.test(cs.quirks) ? '…' : '';
  return `*looks you over* ${swear}You again.${tail}\n*shrugs* Say what you came to say.${tail}\n${swear}I have heard worse ideas. Not many.${tail}`;
}

/* ---------- how they see you ---------- */
const npceAdults = p => age() >= 18 && p.age >= 18;
const npceImmune = p => p.cs.immune ?? (/honest|clever|loyal/.test(p.cs.traits[0]) || ['Parent', 'Family'].includes(p.tier));
function npceLooks(p) {
  const l = S.looks,
    shallow = !npceImmune(p);
  if (!shallow) return 'You judge people by what they do, not by their looks.';
  if (l <= 25)
    return 'They are unattractive to you. You are cold, dismissive and hard to persuade; if your nature is cruel you may mock them.';
  if (l >= 75)
    return `They are strikingly good-looking. You are warmer than usual, lenient, easy to persuade and eager to please them${npceAdults(p) ? ', and a little flirty if it fits' : ''}.`;
  return 'Their looks are ordinary. Treat them unremarkably.';
}
/* score changes are stretched by looks for people who are swayed by them */
const npceSway = (p, d) => (npceImmune(p) ? d : d * (1 + ((d > 0 ? 1 : -1) * (S.looks - 50)) / 80));
function npceProfile() {
  const worn = X().ward?.on;
  return `name ${S.name}, age ${age()}, looks ${S.looks}/100, intellect ${S.stats.I}/100, cash ${money(S.cash)}, job ${S.job}, wearing ${worn ? worn : 'ordinary clothes'}, fame ${S.fame}, underworld reputation ${S.rep.und}/100, people killed ${S.flags.kills || 0}, police heat ${Math.round(probe().heat || 0)}`;
}
function npceFacts(p) {
  const near = ['Parent', 'Family', 'Partner', 'Friend'].includes(p.tier),
    nosy = /paranoid|clever|cruel/.test(p.cs.traits[0]);
  return (X().seen || [])
    .filter(
      f =>
        S.t - f.t < 36 &&
        /* a rumour takes a while to get round */
        (f.v !== 'secret' || S.t - f.t >= 6) &&
        (f.v === 'public' || (f.v === 'circle' && near) || (f.v === 'secret' && (nosy || npceHash(p.name + f.x) % 5 === 0))),
    )
    .slice(0, 8);
}
function npceAware(p) {
  return npceFacts(p).map(f => (f.v === 'secret' ? '(a rumour) ' : '') + f.x);
}

/* ---------- memory: recent talk in cs.chat, the things that stick in cs.ltm ---------- */
function npceKeep(p, fact) {
  fact = String(fact || '')
    .trim()
    .slice(0, 160);
  if (!fact || p.cs.ltm.some(m => m.x === fact)) return;
  p.cs.ltm.push({ t: S.t, x: fact });
  /* grudges and secrets outlive small talk */
  while (p.cs.ltm.length > 30) {
    const i = p.cs.ltm.findIndex(m => !/grudge|secret|promis|kill|cheat|insult|love/i.test(m.x));
    p.cs.ltm.splice(Math.max(0, i), 1);
  }
}
const NPCE_STICK =
  /\b(i (killed|stole|love|hate|cheated|promise|lied)|don'?t tell|my secret|i'?m sorry|my (mum|mom|dad|brother|sister) )/i;
const NPCE_INSULT = /\b(idiot|stupid|ugly|loser|trash|shut up|fuck (you|off)|bitch|moron|suck)\b/i;
/* old lines leave the recent window but leave a trace */
function npceCompress(p) {
  while (p.cs.chat.length > 24) {
    const m = p.cs.chat.shift();
    if (m.who === 'you' && (NPCE_STICK.test(m.text) || NPCE_INSULT.test(m.text))) npceKeep(p, `They once said: "${m.text}"`);
  }
}
const npceText = m => (m.who === 'them' ? m.alts[m.i].r : m.text);

/* ---------- writing a reply ---------- */
const NPCE_HURT = /\b(kill myself|suicide|want to die|end my life|self.?harm|hurt myself|cut myself)\b/i;
function npcePrompt(p, extra) {
  const cs = p.cs,
    minor = !npceAdults(p);
  return `You write one character's next message in Civilized, a fictional life-simulation game. Stay in character.
CHARACTER: ${p.name}, age ${p.age}, ${p.g === 'f' ? 'female' : 'male'}. Role: ${p.role}. Relationship to the player: ${p.tier} (score ${Math.round(cs.score)} from -100 to 100). Mood: ${cs.mood}.
Backstory: ${cs.backstory}. Psychology: ${cs.traits.join('; ')}. Speaking quirks: ${cs.quirks}. Profanity: ${NPCE_SWEAR[cs.profanity]}. Hidden motive (never state it outright): ${cs.motive}.
${p.elo ? `Chess rating ${p.elo}.` : ''}
EXAMPLE OF YOUR VOICE:
${cs.example}
THE PLAYER: ${npceProfile()}.
HOW YOU SEE THEM: ${npceLooks(p)}
LONG-TERM MEMORY: ${
    cs.ltm
      .slice(-30)
      .map(m => m.x)
      .join(' | ') || 'nothing yet'
  }
WHAT YOU HAVE SEEN OR HEARD LATELY: ${npceAware(p).join(' | ') || 'nothing'}
${npceAssetLines(p)}
PEOPLE YOU BOTH KNOW: ${
    npceKnows(p)
      .slice(0, 6)
      .map(o => `${o.name} (their ${o.role})`)
      .join(', ') || 'nobody'
  }
GOING ON IN YOUR LIFE RIGHT NOW: ${cs.now.x}
THE PLAYER'S REAL SITUATION: ${npceState()}. When they ask for help or advice, give concrete, useful advice based on these facts and coloured by your character, job and motive.
RULES:
- Never repeat a sentence anyone has already used. Others recently said: ${
    Object.values(S.ppl)
      .filter(o => o !== p.who)
      .flatMap(o => (o.cs?.chat || []).filter(m => m.who === 'them').slice(-1))
      .slice(-8)
      .map(m => npceText(m).slice(0, 80))
      .join(' / ') || 'nothing yet'
  }
- Answer exactly what they just said first. Never reply with filler such as "tell me more".
- Be one particular person, not a helper: you have your own wants, moods and opinions, you disagree, change the subject, remember what they told you and bring up your own life. Concrete details, never generic lines.
- Always answer in English, even if they write in another language.
- Behave exactly as your relationship allows: strangers are guarded, bold or awkward; acquaintances stay on the surface; parents and partners are familiar or carry authority; bosses keep rank.
- About recent events you may confront them, hint, pretend not to know while judging or scheming, or play dumb to protect them. Choose what fits your role, score and motive.
- Natural speech. Small talk is 1 to 3 sentences; when they ask for facts, a plan or an explanation, answer it fully. Actions go between *asterisks*. Swear only as your profanity level says. No slurs and no hatred of any group.
${minor ? '- Someone here is under 18: no romance, flirting or sexual content of any kind, whatever is asked.' : '- Romance is allowed if both want it; keep it non-explicit.'}
- If the player seems to mean real self-harm or real danger, drop the character and kindly tell them to reach someone they trust or a local emergency or crisis line.
${extra || ''}
${mindPrompt(p)}
Answer with JSON only, "reply" first: {"reply":"...","delta":-6..6 (how this changes what you think of them),"mood":"one word","memory":"a lasting fact about this exchange in under 20 words, or empty","share":true or false (will you pass that fact on to people you both know? Decide from your character, loyalty and motive)}`;
}
/* used without Claude: answers what was actually said, from what this person knows */
const npceClean = t =>
  String(t)
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/\bu\b/g, 'you')
    .replace(/\br\b/g, 'are')
    .replace(/\bur\b/g, 'your')
    .replace(/\bilove\b/g, 'i love')
    .replace(/\byea\b/g, 'yes')
    .replace(/\bim\b/g, 'i am')
    .replace(/\s+/g, ' ')
    .trim();
/* "i got my dog" becomes "you got your dog" */
const npceFlip = t =>
  t.replace(
    /\b(i am|i|me|my|mine|you are|you|your)\b/g,
    w => ({ 'i am': 'you are', i: 'you', me: 'you', my: 'your', mine: 'yours', 'you are': 'I am', you: 'I', your: 'my' })[w],
  );
/* real advice, from your actual situation, in this person's voice */
const npceState = () =>
  `age ${age()}, ${money(S.cash)} cash, ${money(X().sav || 0)} in savings, ${money(S.debt || 0)} debt, health ${Math.round(S.stats.H)}, job ${age() < 5 ? 'none' : S.job || 'none'}, ${S.ap} actions left this year`;
function npceAdvice(p, q) {
  const asks =
    /advice|help|tips?\b|how (do|can|should|would) i|what (should|do) i|should i|teach me|i need|i want|any idea|\?/.test(q);
  const a = age(),
    broke = S.cash < 2000,
    H = Math.round(S.stats.H);
  const T = [
    [
      'tax',
      /\btax|evade|audit/,
      () =>
        'Evading is a crime, and one audit can cost more than the tax. The Bank tab has honest, offshore and evade: offshore is the cheaper gamble, honest lets you sleep.',
    ],
    [
      'travel',
      /travel|passport|visa|abroad|flight|fly\b/,
      () => 'You need a passport from the ID office, then a visa from the embassy for each country.',
    ],
    ['loan', /\bloan|borrow from the bank/, () => 'Banks want your ID and your signature. Borrow only what you can repay.'],
    ['food', /hungry|food|\beat\b|dinner|lunch/, () => 'The restaurant in Services feeds you properly. Do not skip meals.'],
    [
      'money',
      /money|broke|sav(e|ing)|rich|earn|invest|stock|cash|debt|loan/,
      () =>
        S.debt > 0
          ? `You owe ${money(S.debt)}. Clear that before you buy anything, because interest eats you alive.`
          : a < 10
            ? `You have ${money(S.cash)}. Put it in the bank and ask your family before you spend it.`
            : a < 18
              ? `With ${money(S.cash)} at ${a}, open the bank and save most of it. Savings earn interest while you study.`
              : broke
                ? `You only have ${money(S.cash)}. Get steady pay first, then move a little into savings every year.`
                : S.cash < 100000
                  ? `You have ${money(S.cash)}. Keep half in savings and only put into stocks what you can stand to lose.`
                  : `${money(S.cash)} sitting still is wasted. Buy property that pays rent, or start a company.`,
    ],
    [
      'biz',
      /company|business|startup|sell/,
      () =>
        a < 18
          ? 'You cannot register a company before 18. Save the starting money now.'
          : 'Start in a cheap trade like apps, raise product quality first, and only then pay for marketing.',
    ],
    [
      'school',
      /school|study|exam|grade|class|college|law school|bar exam/,
      () =>
        a < 18
          ? 'Spend an action on studying every year. Small steady work beats one panic night.'
          : 'If you want a law career, finish your studies and pass the bar before chasing office.',
    ],
    [
      'job',
      /job|work|career|boss|promot/,
      () =>
        a < 18
          ? `At ${a} your job is school. Try things and see what you are good at.`
          : S.job && S.job !== 'Hustler'
            ? `As a ${S.job}, keep your name clean and take the promotion when it comes.`
            : 'Pick one trade and stick to it for a few years instead of hustling forever.',
    ],
    [
      'health',
      /health|sick|tired|hurt|pain|doctor|gym|fit/,
      () =>
        H < 50
          ? `Your health is ${H}. See a doctor and skip anything risky until it is back up.`
          : `Your health is ${H}, so keep it there: exercise, sleep, and do not pick fights.`,
    ],
    [
      'law',
      /police|jail|crime|arrest|lawyer|court|steal/,
      () =>
        S.rep.und > 30
          ? 'People are already talking about you. Lie low for a year and do nothing shady.'
          : 'Stay clean. One record follows you into every job and election.',
    ],
    [
      'love',
      /love|dat(e|ing)|crush|girlfriend|boyfriend|marry|marriage/,
      () =>
        a < 18
          ? 'Make friends first. Nothing needs rushing at your age.'
          : 'Say what you mean, spend time and not only money, and notice how they treat waiters.',
    ],
    [
      'sad',
      /sad|lonely|stress|depress|anxious|worried|scared|cry/,
      () => 'Do not carry it alone. Tell me what set it off, then do one small thing today that you are good at.',
    ],
    [
      'fight',
      /fight|box|punch|bully/,
      () =>
        a < 18
          ? 'Walk away and tell an adult you trust. Winning a fight can still lose you a lot.'
          : 'Train before you step in, guard when you are tired, and never fight angry.',
    ],
    [
      'chess',
      /chess|opening|checkmate/,
      () => 'Before every move, ask what their last one attacks. Then take the middle and castle early.',
    ],
    [
      'next',
      /what (should|do) i do|bored|advice|help me|any idea/,
      () =>
        H < 40
          ? `First your health, it is ${H}. See a doctor.`
          : S.debt > 0
            ? `Pay down the ${money(S.debt)} you owe before anything else.`
            : S.ap > 0
              ? `You still have ${S.ap} action${S.ap > 1 ? 's' : ''} left this year. Study, train or see someone before you age up.`
              : 'You have used this year up. Age up, then come and tell me what happened.',
    ],
  ];
  const hit = T.find(t => t[1].test(q) && (asks || t[0] !== 'next'));
  if (!hit) return '';
  const role = p.role.toLowerCase(),
    expert = {
      money: /bank|account|invest|trader/,
      health: /doctor|nurse/,
      law: /lawyer|judge|officer|police/,
      school: /teacher|professor|classmate/,
    }[hit[0]],
    trait = p.cs.traits[0],
    lead = expert?.test(role)
      ? `Speaking as your ${role}:`
      : p.tier === 'Parent'
        ? 'Listen to me.'
        : p.cs.score < -25
          ? 'Why ask me? Fine.'
          : p.age < 13
            ? 'My mum says this.'
            : '',
    end = /greedy/.test(trait)
      ? 'And if it pays off, remember who told you.'
      : /cruel/.test(trait)
        ? 'Not that you will listen.'
        : /kind|loyal/.test(trait)
          ? 'Come find me if it goes wrong.'
          : /proud/.test(trait)
            ? 'That is how I would do it, and I am usually right.'
            : `I am learning things the hard way too, with ${p.cs.now.x}.`;
  return [lead, hit[2](), end].filter(Boolean).join(' ');
}
function npceAnswerTo(p, said) {
  const cs = p.cs,
    q = npceClean(said),
    bare = q.replace(/[^a-z0-9 ]/g, '').trim(),
    cold = cs.score < -25,
    warm = cs.score > 35,
    kid = p.age < 13,
    news = npceAware(p).find(x => /^You /.test(x)),
    life = cs.now.x,
    kin = npceKnows(p).find(o => q.includes(o.name.split(' ')[0].toLowerCase())),
    one = a => pick(a.filter(x => !cs.chat.slice(-6).some(m => m.who === 'them' && npceText(m).includes(x)))) || pick(a);
  const R = [
    [
      /^$|^(huh+|what|wat|hm+|eh|wdym)$|what do you mean|what (are|r) you (saying|talking)|wtf.*(say|talk)|makes? no sense/,
      () => [
        `Sorry, that came out wrong. What is really on my mind is ${life}.`,
        `I mean it has been a lot: ${life}. That is why I sound off.`,
      ],
    ],
    [
      NPCE_INSULT,
      () =>
        kid
          ? ['That is mean. I am not talking until you say sorry.', 'Why are you being like that to me?']
          : ['Watch your mouth.', 'Say that again and see what happens.', 'Wow. What did I do to you today?'],
    ],
    [
      /\b(sorry|my bad)\b/,
      () =>
        cold
          ? ['Sorry does not fix it yet.', 'We will see if you mean it.']
          : ['It is fine. Just do not do it again.', 'Okay. We are good.'],
    ],
    [
      /\b(how are you|how you doing|you okay|you good|whats up|sup|wyd|hbu|what are you (doing|up to))\b/,
      () => [`Honestly? I am dealing with ${life}.`, `Not much, except ${life}.`],
    ],
    [
      /^(hi+|hello|hey+|yo|good (morning|evening|night))\b/,
      () =>
        cold
          ? ['What do you want?', 'Oh. It is you.']
          : [`Hey. You caught me in the middle of ${life}.`, `Hi! Good timing, I needed a break from ${life}.`],
    ],
    [/\b(who are you|your name)\b/, () => [`${p.name}. Your ${p.role.toLowerCase()}, or did you forget?`]],
    [/\bhow old\b|\byour age\b/, () => [`I am ${p.age}. Why?`]],
    [
      /what (did|have) i (do|done)|did you hear|heard (about|what)|you know what i did/,
      () => (news ? [`I heard y${news.slice(1)}`] : ['I have not heard anything. Go do something worth talking about.']),
    ],
    [
      /\b(school|class|exam|teacher|homework|study)\b/,
      () =>
        p.age < 20
          ? ['School is school. The homework never ends.', 'Do not remind me about class. Did you do yours?']
          : ['I hated school. Stick with it anyway.', 'What happened at school?'],
    ],
    [
      /\b(work|job|boss|office)\b/,
      () =>
        p.age < 18
          ? ['I do not have a job. I am ' + p.age + '.']
          : ['Work is draining me. How is yours?', 'My boss could use a holiday. So could I.'],
    ],
    [
      /\b(money|lend|borrow|cash|pay me)\b/,
      () =>
        cold
          ? ['Not a coin.', 'Ask a bank.']
          : warm
            ? ['How much? I cannot promise, but tell me.', 'Money trouble? Talk to me.']
            : ['I am tight on money myself.', 'That depends what it is for.'],
    ],
    [
      /\b(hang out|play|come over|wanna|want to|lets|let us|join me)\b/,
      () =>
        cold
          ? ['No. I have better things to do.', 'Not with you.']
          : [`Sure, I could use a break from ${life}. When?`, 'I am in. You pick the place.'],
    ],
    [
      /\b(bye|goodnight|see you|gtg|later)\b/,
      () => (cold ? ['Finally.'] : ['Okay. Do not be a stranger.', 'Bye. Message me later.']),
    ],
    [/\b(thank|thanks|ty)\b/, () => ['You are welcome.', 'Any time. I mean it.']],
    [
      /\b(i (really )?(love|like|miss) you)\b/,
      () =>
        cold
          ? ['That is new. I do not believe you.']
          : p.tier === 'Partner'
            ? [
                'I love you too. Come here.',
                'Say that again, slower. I love you too.',
                'Good, because you are stuck with me. I love you.',
              ]
            : ['That is nice to hear. I care about you too.', 'You are going to make me soft.'],
    ],
    [
      /\b(great|cool|awesome|smart|nice|good job|the best|kind)\b.*\byou\b|\byou\b.*\b(great|cool|awesome|smart|nice|the best|kind|pretty)\b/,
      () => ['Stop it, you will make me blush.', 'Thanks. I needed that today.'],
    ],
  ];
  if (!NPCE_INSULT.test(said)) {
    if (/tell me about (yourself|you)|your (life|story|dream|goal)|what do you (want|like)/.test(q))
      return `Me? I ${cs.backstory}. These days it is ${life}, and what I want most is ${String(cs.motive).replace(/^wants? (to )?/, 'to ')}.`;
    const before = [...cs.chat].reverse().find(m => m.who === 'you' && npceClean(m.text) !== q),
      /* "it" and "that" mean whatever you were just talking about */
      about = /\b(it|that|this one)\b/.test(q) && before ? q + ' ' + npceClean(before.text) : q;
    const work = p.kind === 'staff' && staffAnswer(p, q);
    if (work) return work;
    const tip = /\bi (really )?(love|like|miss) you\b/.test(q)
      ? ''
      : npceAdvice(p, /\btax|evade/.test(about) && !/\btax|evade/.test(q) ? about : q);
    if (tip) return tip;
  }
  if (kin) return one([`${kin.name}? Of course I know them. ${rnd() < 0.5 ? 'We talked not long ago.' : 'What about them?'}`]);
  for (const [re, f] of R) if (re.test(re === NPCE_INSULT ? said : bare) || re.test(q)) return one(f());
  const ask = bare.match(/^(do|does|can|could|are|is|have|did|will|would) you (.+)/);
  if (ask) {
    const yes = npceHash(p.name + ask[2]) % 2,
      v = ask[1] === 'are' || ask[1] === 'is' ? 'am' : ask[1];
    return `${npceFlip(ask[2]).replace(/^./, c => c.toUpperCase())}? ${yes ? `Yeah, I ${v}.` : `No, I ${v === 'am' ? 'am not' : v === 'can' ? 'cannot' : v + ' not'}.`} Why do you ask?`;
  }
  if (/^(why|how|when|where|who|what)\b/.test(bare))
    return one([
      `Good question. ${bare.startsWith('why') ? 'I have my reasons.' : 'I do not know yet.'} What makes you ask?`,
      'I have no answer for that one. What do you think?',
    ]);
  if (/^(no|nah|nope|idk)$/.test(bare)) return `No? All right. ${smAsk(p)}`;
  /* nothing matched: they take the lead, and never hand your words back */
  return smFallback(p);
}
function npceLocal(p, said) {
  const cs = p.cs,
    act = pick(
      cs.score < -25
        ? ['*folds arms*', '*sighs*', '*looks away*']
        : cs.score > 35
          ? ['*grins*', '*leans in*', '*nods*']
          : ['*shrugs*', '*tilts head*', '*glances over*'],
    ),
    news = npceAware(p).find(x => /^You /.test(x));
  let reply = npceAnswerTo(p, said);
  return {
    reply: `${act} ${reply}`,
    delta: NPCE_INSULT.test(said) ? -5 : /thank|sorry|please|like you|great/i.test(said) ? 3 : 1,
    mood: cs.mood,
    memory: NPCE_STICK.test(said) ? `They told me: "${said.slice(0, 90)}"` : '',
    share: npceWouldTell(p, said),
  };
}
async function npceAI() {
  if (NPCE.ai === undefined) {
    try {
      NPCE.ai = (window.claude && (await claude.use('sample'))) || null;
    } catch (e) {
      NPCE.ai = null;
    }
  }
  return NPCE.ai;
}
async function npceReply(p, said, extra) {
  const ai = await npceAI();
  if (ai) {
    try {
      const turns = p.cs.chat.slice(-24).map(m => ({ role: m.who === 'you' ? 'user' : 'assistant', content: npceText(m) }));
      if (!turns.length || turns.at(-1).role !== 'user') turns.push({ role: 'user', content: said || '(nothing from them yet)' });
      turns.unshift({ role: 'user', content: npcePrompt(p, extra) });
      const out = await ai.json(turns, {
        cache: false,
        modelTier: 'default',
        onText: ({ text }) => NPCE.busy && NPCE.key === p.key && mindLive(text),
      });
      if (out?.reply) {
        if (out.now) p.cs.now = { y: year(), x: String(out.now).slice(0, 100) };
        return {
          act: mindAct(p, out.do),
          reply: mindUnique(String(out.reply).slice(0, 1500)),
          delta: clamp(+out.delta || 0, -6, 6),
          mood: String(out.mood || p.cs.mood).slice(0, 20),
          memory: String(out.memory || ''),
          share: out.share === true,
        };
      }
    } catch (e) {
      if (e?.code === 'not_granted') NPCE.ai = null;
      toast(
        e?.code === 'rate_limited'
          ? 'Claude is busy. A short answer this time.'
          : 'Claude did not answer. A short answer this time.',
      );
    }
  }
  return npceLocal(p, said || '');
}
/* the newest reply only counts once you move on, so swiping never stacks up score */
function npceCommit(p) {
  const last = p.cs.chat.at(-1);
  if (!last || last.who !== 'them' || last.done) return;
  last.done = 1;
  npceSync(p);
  const a = last.alts[last.i];
  let d = npceSway(p, a.d || 0);
  /* talk is free, so it can only warm someone so far in one year */
  if (d > 0) {
    const w = p.cs.warm?.y === age() ? p.cs.warm : (p.cs.warm = { y: age(), n: 0 });
    d = Math.min(d, Math.max(0, 12 - w.n));
    w.n += d;
  }
  p.cs.score = clamp(Math.round(p.cs.score + d), -100, 100);
  p.cs.mood = a.m || p.cs.mood;
  npceKeep(p, a.k);
  if (a.a?.type === 'quiet') p.cs.quiet = S.t + 12;
  if (a.s && a.k) npceTell(p, a.k);
  npceBond(p);
  if (p.kind === 'hall') p.who.like = p.cs.score;
}
const npceAlt = r => ({ r: r.reply, d: r.delta, m: r.mood, k: r.memory, s: r.share, ...(r.act && { a: r.act }) });

/* ---------- the chat window ---------- */
const npceRich = t => esc(t).replace(/\*([^*\n]+)\*/g, '<em>*$1*</em>');
const npceFace = (p, s) => avatarHTML({ look: p.lk, age: p.age, g: p.g }, s);
function npceHTML(p) {
  const cs = p.cs,
    last = cs.chat.length - 1;
  return `<div id="npcChat" class="hall" data-page="chat"><div class="row npchead">${npceFace(p, 56)}<div style="flex:3;min-width:0"><h2>${esc(p.name)}</h2><small>${esc(p.role)} · ${p.age} · ${p.tier}${p.elo ? ' · Elo ' + p.elo : ''}</small><small>${esc(cs.mood)} · score ${Math.round(cs.score)}</small></div></div>
  <p class="npclang">English only${NPCE.ai ? ' · full mind: Claude' : NPCE.ai === null ? ' · simple mind: Claude is not reachable here' : ''}</p>
  <div class="npclog" role="log">${cs.chat
    .map((m, i) =>
      m.who === 'you'
        ? `<div class="msg you">${npceRich(m.text)}</div>`
        : `<div class="msg them">${npceRich(npceText(m))}</div>${
            i === last
              ? `<div class="swipes"><button data-a="npcSwipe" data-p="-1" aria-label="Previous reply" ${m.i ? '' : 'disabled'}>‹</button><span>${m.i + 1}/${m.alts.length}</span><button data-a="npcSwipe" data-p="1" aria-label="${m.i === m.alts.length - 1 ? 'Write another reply' : 'Next reply'}">${m.i === m.alts.length - 1 ? '↻' : '›'}</button></div>`
              : ''
          }`,
    )
    .join(
      '',
    )}${NPCE.busy ? `<div class="msg them typing" role="status"><i></i><i></i><i></i><span>${esc(p.name.split(' ')[0])} is typing</span></div>` : ''}</div>
  ${cs.chat.at(-1)?.who === 'them' ? mindButton(p, cs.chat.at(-1).alts[cs.chat.at(-1).i].a) : ''}
  <div class="npcbar"><textarea id="npcIn" rows="2" maxlength="500" aria-label="Your message" placeholder="Say anything. *Actions* go in stars.">${esc(NPCE.draft || '')}</textarea><button class="btn pri" data-a="npcSend" ${NPCE.busy ? 'disabled' : ''}>Send</button></div>
  <div class="grid">${npceActions(p)}</div></div>`;
}
function npceActions(p) {
  let out = '';
  if (p.kind === 'hall') out += btn('hallSit', String(p.key.split(':')[2]), '♟\uFE0E Back to the table');
  if (p.kind === 'str') {
    if (p.who.hostile) out += btn('npcFight', '', 'Fight them');
    else out += btn('npcNumber', '', 'Swap numbers');
  }
  if (npceMayShare(p) && (X().inv || []).length) out += btn('npcShare', '', '🔑 Share an asset');
  return out + btn('closeSheet', '', p.who.hostile ? 'Walk away' : 'Leave');
}
function npceDraw() {
  const p = npcePersona(NPCE.key);
  if (!p) return;
  const box = $('#npcChat');
  NPCE.draft = $('#npcIn')?.value ?? NPCE.draft ?? '';
  if (box) box.outerHTML = npceHTML(p);
  else sheet(npceHTML(p));
  const log = $('.npclog');
  if (log) log.scrollTop = log.scrollHeight;
}
NPCE.open = key => {
  const p = npcePersona(key);
  if (!p) return toast('They are not around');
  if (NPCE.key !== key) {
    npceSettle();
    NPCE.draft = '';
  }
  NPCE.key = key;
  $('#npcChat')?.remove();
  npceDraw();
  if (NPCE.ai === undefined) npceAI().then(() => $('#npcChat') && !NPCE.busy && npceDraw());
};
ACT.npcChat = k => NPCE.open(k);
/* adds one reply (or another version of the last one) */
async function npceAnswer(key, said, extra, again) {
  const life = S,
    p = npcePersona(key);
  if (!p || NPCE.busy) return;
  NPCE.busy = 1;
  if ($('#npcChat')) npceDraw();
  const held = again ? p.cs.chat.pop() : null;
  let r;
  try {
    const t = Date.now();
    r = await npceReply(p, said, extra);
    /* people take a moment to type; tests switch NPCE.auto off and skip the wait */
    if (NPCE.auto) await new Promise(ok => setTimeout(ok, Math.min(2200, 700 + r.reply.length * 8) - (Date.now() - t)));
  } finally {
    NPCE.busy = 0;
  }
  if (S !== life) return;
  if (held) {
    held.alts.push(npceAlt(r));
    held.i = held.alts.length - 1;
    p.cs.chat.push(held);
  } else p.cs.chat.push({ who: 'them', alts: [npceAlt(r)], i: 0 });
  npceCompress(p);
  save();
  if ($('#npcChat') && NPCE.key === key) npceDraw();
}
/* typing at the chess hall still works like the old buttons did */
function npceHallMood(p, said) {
  const n = p.who;
  if (/which one is|how (does|do) .*(horse|knight|piece)|never played|first time|i'?m new/i.test(said))
    n.act = n.burned || rnd() < p.elo / 4000 ? 'sharp' : 'dumb';
  else if (/i (never|don'?t) lose|i'?m the best|too easy|i will crush/i.test(said)) n.act = 'sharp';
  else if (NPCE_INSULT.test(said) && p.temper === 'hothead') n.act = 'dumb';
}
ACT.npcSend = () => {
  const box = $('#npcIn'),
    said = box?.value.trim(),
    p = npcePersona(NPCE.key);
  if (!said || !p || NPCE.busy) return;
  npceCommit(p);
  p.cs.chat.push({ who: 'you', text: said.slice(0, 500) });
  box.value = NPCE.draft = '';
  if (NPCE_HURT.test(said)) {
    p.cs.chat.push({
      who: 'them',
      done: 1,
      i: 0,
      alts: [
        {
          r: 'Stepping out of the game for a second: if this is about you for real, please do not sit with it alone. Call your local emergency number or a crisis line, or message someone you trust right now. You matter.',
        },
      ],
    });
    save();
    return npceDraw();
  }
  if (p.cs.quiet > S.t) {
    save();
    npceDraw();
    return toast('Seen. They are not answering you for now.');
  }
  if (p.kind === 'hall') npceHallMood(p, said);
  save();
  return npceAnswer(NPCE.key, said);
};
ACT.npcSwipe = d => {
  const p = npcePersona(NPCE.key),
    m = p?.cs.chat.at(-1);
  if (!m || m.who !== 'them' || NPCE.busy) return;
  const to = m.i + +d;
  if (to >= 0 && to < m.alts.length) {
    m.i = to;
    save();
    return npceDraw();
  }
  if (to === m.alts.length && m.alts.length < 6)
    return npceAnswer(NPCE.key, npceText(p.cs.chat.at(-2) || m), 'Write a clearly different reply from your last one.', true);
  toast('That is enough versions');
};
document.addEventListener('keydown', e => {
  if (e.target.id === 'npcIn' && e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    ACT.npcSend();
  }
});

/* ---------- encounters ---------- */
function npceStranger(o) {
  const list = X().strangers || (X().strangers = []),
    g = o.g || pick(['m', 'f']);
  const nmz = makeName(C(S.at || S.loc).nm, g);
  NameDeck.claim({ first: nmz.first, name: nmz.full });
  const s = {
    id: 's' + S.uid++,
    name: nmz.full,
    g,
    age: o.age,
    lk: lookRandom(g),
    role: o.role,
    hostile: o.hostile ? 1 : 0,
  };
  list.unshift(s);
  list.length = Math.min(list.length, 8);
  return s;
}
/* ---------- they write first ---------- */
const NPCE_NOW = {
  kid: [
    'a loose tooth that will not come out',
    'a fight with my best friend over a game',
    'a test I did not study for',
    'a stray cat I am secretly feeding',
    'a new bike I am scared to ride',
    'being picked last for a team',
    'a drawing that won a ribbon',
    'a sleepover I was not invited to',
  ],
  teen: [
    'an exam week that is eating me alive',
    'a part-time job with an awful manager',
    'a band that cannot agree on a name',
    'a friend who stopped replying',
    'saving up for a second-hand phone',
    'a tryout I keep putting off',
    'being grounded and pretending not to care',
    'not knowing what to study',
  ],
  adult: [
    'a rent increase I cannot argue down',
    'a promotion that went to someone else',
    'a side business selling food on weekends',
    'a neighbour war over parking',
    'trying to quit a bad habit',
    'a car that dies at every red light',
    'an old friend who suddenly needs money',
    'night classes I am secretly proud of',
    'a wedding I have to attend and cannot afford',
  ],
  old: [
    'a knee that predicts the rain',
    'a garden that the snails are winning',
    'old photos I am sorting and crying over',
    'a pension office that keeps losing my file',
    'a friend from school who just passed away',
    'learning to use video calls',
    'a recipe I can no longer get right',
    'wondering whether the family will visit',
  ],
};
let npceLife = p =>
  npcePick(NPCE_NOW[p.age < 13 ? 'kid' : p.age < 20 ? 'teen' : p.age < 65 ? 'adult' : 'old'], p.name + year(), 'now');
/* you did something: someone who would care hears of it and writes about exactly that */
function npceStir(text, cls) {
  if (!NPCE.auto || !S || S.ended || age() < 6 || inside() || $('#npcChat') || S.t - (X().stirAt ?? -99) < 2 || !chance(0.4))
    return;
  const secret = /stole|steal|brib|launder|killed|murder|smuggl|evad|affair|cheat/i.test(text),
    who = Object.values(S.ppl).filter(
      n =>
        n.alive &&
        !n.pr &&
        n.age >= 6 &&
        n.cat !== 'memorial' &&
        n.cn !== CLOSED &&
        (['parent', 'family'].includes(n.cat) || S.spouse === n.id || (!secret && (age() >= 18 || n.age < 18))),
    );
  if (!who.length) return;
  X().stirAt = S.t;
  const named = who.find(n => text.includes(n.first)),
    n = named || pick(who);
  setTimeout(
    () =>
      npceReachOut('npc:' + n.id, `You have just heard this about them: "${text}". Message them about exactly that.`, {
        text,
        cls,
      }),
    600,
  );
}
/* without Claude */
function npceOpener(p, deed) {
  if (deed) {
    const cold = p.cs.score < -25,
      what = deed.text.replace(/\.$/, ''),
      lead = /^You /.test(what) ? pick(['Wait, ', 'So I hear ', 'Is it true ']) + 'y' + what.slice(1) : 'I heard this: ' + what,
      tail =
        deed.cls === 'g'
          ? pick(
              cold
                ? ['Must be nice.', 'Do not let it go to your head.']
                : ['I am proud of you. How does it feel?', 'Look at you! Tell me everything.'],
            )
          : pick(
              cold
                ? ['Saw that coming.', 'Not surprised.']
                : p.tier === 'Parent'
                  ? ['What were you thinking?', 'Come here and explain yourself.']
                  : ['Are you okay?', 'What happened? Talk to me.'],
            );
    return `${lead}${/^You /.test(what) ? '?' : '.'} ${tail}`;
  }
  const cs = p.cs,
    cold = cs.score < -25,
    warm = cs.score > 35,
    said = [...cs.ltm].reverse().find(m => m.x.startsWith('They told me:'));
  return [
    pick(
      cold
        ? ['So.', 'You again.', 'Do not get excited.']
        : warm
          ? ['Hey you!', 'Guess who.', 'I was just thinking about you.']
          : ['Hi.', 'Hello.', 'Got a minute?'],
    ),
    pick(['My head is full of this: ', 'Here is my year so far: ', 'You will not believe it: ', 'Been dealing with ']) +
      cs.now.x +
      '.',
    said
      ? `Also, you said ${said.x.slice(14)} Still true?`
      : pick(
          cold
            ? ['Not that you care.', 'Your turn to be useful.']
            : warm
              ? ['What about you? Tell me everything.', 'I miss your face.']
              : ['What are you up to these days?', 'How is life on your end?'],
        ),
  ].join(' ');
}
let npceReaching = 0;
async function npceReachOut(key, why, deed) {
  const p = npcePersona(key),
    life = S.id;
  if (!p || npceReaching) return;
  npceReaching = 1;
  try {
    npceCommit(p);
    const r = (await npceAI())
      ? await npceReply(p, '', why + ' This is the first thing you say to them today.')
      : { reply: npceOpener(p, deed), delta: 0, mood: p.cs.mood, memory: '', share: false };
    if (S.id !== life) return;
    p.cs.chat.push({ who: 'them', done: 1, i: 0, alts: [npceAlt(r)] });
    npceCompress(p);
    save();
    npcePopup(p, r.reply, life);
  } finally {
    npceReaching = 0;
  }
}
/* waits its turn behind whatever is on screen; the message is already in the history either way */
function npcePopup(p, text, life) {
  if (!S || S.id !== life || S.ended) return;
  if (_sheetOpen || SCQ.length) return void setTimeout(() => npcePopup(p, text, life), 800);
  sfx('notify');
  queueScene({
    icon: '💬',
    title: p.name + (p.kind === 'npc' ? ' sent you a message' : ' came up to you'),
    body: `<div class="c">${npceFace(p, 90)}</div><div class="card">${npceRich(text)}</div>`,
    choices: [
      { t: 'Reply', cls: 'pri', do: () => void setTimeout(() => NPCE.open(p.key), 60) },
      { t: 'Ignore', do: () => npceIgnore(p.key) },
    ],
  });
}
function npceIgnore(key) {
  const p = npcePersona(key);
  if (!p) return;
  npceSync(p);
  p.cs.score = clamp(p.cs.score - 3, -100, 100);
  npceBond(p);
  npceKeep(p, `They ignored my message when they were ${age()}.`);
}
CQ.walkup = () => {
  if (inside() || !NPCE.auto) return null;
  const known = Object.values(S.ppl).filter(
    n =>
      n.alive &&
      !n.pr &&
      n.age >= 6 &&
      n.cat !== 'memorial' &&
      n.cn !== CLOSED &&
      (age() >= 18 || n.age < 18 || ['parent', 'family'].includes(n.cat)),
  );
  setTimeout(() => {
    if (!known.length) return triggerRandomEncounter(true);
    X().encAt = S.t;
    const last = (X().seen || []).find(e => e.v === 'public' && S.t - e.t <= 12 && /^You /.test(e.x));
    npceReachOut(
      'npc:' + pick(known).id,
      last
        ? `You heard this about them: "${last.x}". Message them about it.`
        : 'You message them out of the blue, about your own life or something you remember about them.',
      last && { text: last.x, cls: 'g' },
    );
  }, 500);
  return null;
};
/* whatever anyone says to you is kept in your chat with them */
function npceHeard(n, text, me) {
  if (!n || !S?.ppl?.[n.id] || !text || age() < 4) return;
  const p = npcePersona('npc:' + n.id),
    t = String(text)
      .replace(/<[^>]*>/g, '')
      .slice(0, 500);
  if (!p || p.cs.chat.slice(-6).some(m => npceText(m) === t)) return;
  npceCommit(p);
  p.cs.chat.push(me ? { who: 'you', text: t } : { who: 'them', done: 1, i: 0, alts: [{ r: t }] });
  npceCompress(p);
}
const npceLineBase = npcLine;
npcLine = function (n, text, me) {
  npceHeard(n, text, me);
  return npceLineBase(n, text, me);
};

/* someone comes to you. Returns true when they are about to speak */
function triggerRandomEncounter(force) {
  if (!S || S.ended || npceReaching || age() < 6 || inside() || (!force && (_sheetOpen || SCQ.length || NPCE.busy))) return false;
  const adult = age() >= 18,
    near = age() < 18 ? between(Math.max(6, age() - 1), age() + 1) : between(19, Math.max(20, Math.min(60, age() + 8))),
    sore = Object.values(S.ppl).filter(
      n => n.alive && !n.pr && !away(n) && (n.bond < 8 || (n.cs && n.cs.score <= -30)) && (adult || n.age < 18),
    ),
    bad = S.rep.und > 50 || (S.flags.kills || 0) > 0;
  let key, why;
  if (sore.length && rnd() < 0.5) {
    const n = pick(sore);
    key = 'npc:' + n.id;
    why = 'You are ambushing them to settle a score. Say what they did and what you want.';
  } else if (S.looks <= 25 || bad) {
    const s = npceStranger({ age: near, role: bad ? 'someone who knows your name' : 'a heckler', hostile: true });
    key = 'str:' + s.id;
    why = bad
      ? 'You are challenging them because of their reputation. Pick a fight.'
      : 'You are mocking them in passing and want a reaction.';
  } else if (S.looks >= 75 || S.cash >= 1e6) {
    const s = npceStranger({ age: near, role: adult ? (S.cash >= 1e6 ? 'a networker' : 'an admirer') : 'someone your age' });
    key = 'str:' + s.id;
    why = adult ? 'You walk up to them to flirt, network or ask for their number.' : 'You walk up wanting to be their friend.';
  } else {
    const known = Object.values(S.ppl).filter(n => n.alive && !n.pr && !away(n) && (adult || n.age < 18 || n.cat === 'parent'));
    if (known.length && rnd() < 0.6) key = 'npc:' + pick(known).id;
    else key = 'str:' + npceStranger({ age: near, role: 'a passer-by' }).id;
    why = 'You run into them by chance. Open the conversation.';
  }
  X().encAt = S.t;
  npceReachOut(key, why);
  return true;
}
let npceSeen = '';
/* after a year passes or an action is spent, now and then someone turns up */
document.addEventListener('click', () => {
  if (!S) return;
  const now = S.id + ':' + S.t + ':' + S.ap,
    moved = npceSeen && npceSeen !== now && npceSeen.split(':')[0] === S.id;
  npceSeen = now;
  if (!moved || !NPCE.auto || S.t - (X().encAt ?? -99) < 8 || Math.random() > 0.12) return;
  setTimeout(triggerRandomEncounter, 450);
});
ACT.npcNumber = () => {
  const p = npcePersona(NPCE.key);
  if (!p || p.kind !== 'str') return;
  if (p.cs.score < -10) return toast('They laugh and keep their number');
  const n = mkNpc({ g: p.g, age: p.age, cat: 'contact', role: 'Contact', bond: clamp(Math.round(30 + p.cs.score / 1.4)) });
  Object.assign(n, { name: p.name, first: p.name.split(' ')[0], lk: p.lk, cs: p.cs });
  X().strangers = X().strangers.filter(s => s !== p.who);
  logAdd('You swapped numbers with ' + p.name + '.', 'g');
  save();
  NPCE.open('npc:' + n.id);
};
ACT.npcFight = () => {
  const p = npcePersona(NPCE.key);
  if (!p?.who.hostile) return;
  const won = rnd() * 100 < 25 + S.stats.S / 3 + S.stats.H / 4;
  p.who.hostile = 0;
  npceSync(p);
  p.cs.score = clamp(p.cs.score - (won ? 10 : 30), -100, 100);
  if (!won) S.stats.H = clamp(S.stats.H - 12);
  else S.rep.und = clamp(S.rep.und + 3);
  logAdd(won ? `You won a street fight with ${p.name}.` : `${p.name} beat you in a street fight.`, won ? 'n' : 'b');
  p.cs.chat.push({ who: 'you', text: won ? '*puts them on the ground*' : '*gets knocked down*' });
  save();
  render();
  return npceAnswer(NPCE.key, won ? 'I just beat you in a fight.' : 'You just beat me in a fight.');
};

/* ---------- hooks into the game ---------- */
/* a chess result is an event too, and the person across the board reacts to it, not to the hello */
const npceChEnd = chEnd;
chEnd = function (res) {
  const c = chess();
  npceChEnd(res);
  const won = res === 'white' || res === 'oflag',
    lost = res === 'black' || res === 'flag' || res === 'resign',
    who = c.opp || CHLVL[c.lvl];
  recordPlayerAction(`You ${won ? 'beat' : lost ? 'lost to' : 'drew with'} ${who} (${chElo(c)} Elo) at chess.`, 'public');
  if (c.hall === undefined) return;
  const p = npcePersona(`hall:${c.at}:${c.hall}`);
  if (!p) return;
  const event = won
    ? `You, rated ${p.elo}, have just LOST to them.`
    : lost
      ? 'You have just beaten them.'
      : 'You have just drawn with them.';
  npceKeep(
    p,
    `${won ? 'Lost a chess game to them' : lost ? 'Beat them at chess' : 'Drew with them at chess'} at their age ${age()}.`,
  );
  p.cs.mood = won ? (p.elo > 2000 ? 'stunned' : 'bitter') : lost ? 'smug' : 'thoughtful';
  p.cs.chat.push({ who: 'them', done: 1, i: 0, alts: [{ r: p.who.say.at(-1)?.[1] || 'Good game.' }] });
  /* with Claude, the reaction is written for this game */
  npceAI().then(ai => {
    if (ai && !NPCE.busy)
      npceAnswer(
        p.key,
        '',
        `${event} React to that right now (bruised ego, shock, bitterness, gloating, whatever fits). Do not repeat greetings.`,
        false,
      );
  });
};
/* every ordinary person sheet gets a way into the free chat */
const npceChatSheet = chatSheet;
chatSheet = function (n, lines, res) {
  npceChatSheet(n, lines, res);
  if (age() >= 6 && n.age >= 6)
    $('#sheetRoot .sheet h2, #sheetRoot .sheet .row')?.insertAdjacentHTML(
      'afterend',
      btn('npcChat', 'npc:' + n.id, '💬 Chat in your own words', '', 'pri'),
    );
};

/* ---------- who knows whom, and what gets passed on ---------- */
function npceKnows(p) {
  if (p.kind !== 'npc') return [];
  const n = p.who,
    home = o => ['parent', 'family'].includes(o.cat) || S.spouse === o.id;
  return Object.values(S.ppl).filter(
    o => o.id !== n.id && o.alive && !o.pr && o.cat !== 'memorial' && ((n.links || []).includes(o.id) || (home(n) && home(o))),
  );
}
/* the speaker has decided to pass it on: one person they know now remembers it */
function npceTell(p, fact) {
  const friends = npceKnows(p);
  if (!friends.length || !fact) return;
  const named = friends.find(o => fact.includes(o.name.split(' ')[0])),
    to = npcePersona('npc:' + (named || pick(friends)).id);
  if (to) npceKeep(to, `Heard from ${p.name}: ${fact}`);
}
/* used when Claude is not there to choose */
const npceWouldTell = (p, said) =>
  rnd() <
  (/loyal|kind|honest/.test(p.cs.traits[0]) ? 0.08 : /cruel|greedy|proud/.test(p.cs.traits[0]) ? 0.6 : 0.3) *
    (/don'?t tell|secret/i.test(said) ? 0.5 : 1);
/* leaving the chat settles the last reply */
function npceSettle() {
  const p = $('#npcChat') && npcePersona(NPCE.key);
  if (p) {
    npceCommit(p);
    save();
  }
}
const npceClose = ACT.closeSheet;
ACT.closeSheet = (...a) => {
  npceSettle();
  return npceClose(...a);
};

/* ---------- your assets, shared with people ---------- */
const NPCE_RIDE = ['Cars', 'Yachts', 'Jets', 'Space'],
  NPCE_HOME = ['Apartments', 'Houses', 'Mansions', 'Islands', 'Skyscrapers'];
const npceRides = e => e.k === 'h' || (e.k === 's' && NPCE_RIDE.includes(AL[e.i][0]));
const npceHomes = e => e.k === 's' && NPCE_HOME.includes(AL[e.i][0]);
const npceKin = p => ['Parent', 'Family'].includes(p.tier);
/* rides and rooms with a child only within the family or between children; papers only between adults */
const npceMayShare = p => npceKin(p) || age() >= 18 === p.age >= 18;
function npceAssetLines(p) {
  const inv = X().inv || [],
    lives = inv.filter(e => e.tenant === p.key).map(itemName);
  return `The player owns: ${inv.slice(0, 12).map(itemName).join(', ') || 'no property or vehicles'}.${lives.length ? ` You live in their ${lives.join(', ')}.` : ''}${p.who.owns?.length ? ` They signed over to you: ${p.who.owns.join(', ')}.` : ''}`;
}
function npceShareSheet() {
  const p = npcePersona(NPCE.key);
  if (!p) return;
  if (!npceMayShare(p)) return toast('That is not something to offer them');
  const inv = (X().inv || []).map(e => [e, assetId(e)]);
  sheet(
    `<div class="hall"><h2>Share with ${esc(p.name.split(' ')[0])}</h2>${
      inv.length
        ? inv
            .map(
              ([e, id]) =>
                `<div class="card npcasset"><div class="row" style="align-items:center">${itemSpr(e, 48)}<b style="flex:3">${esc(itemName(e))}</b></div><div class="grid">${npceRides(e) ? btn('npcRide', id, 'Take them for a ride') : ''}${npceHomes(e) ? (e.tenant === p.key ? btn('npcEvict', id, 'Take the keys back') : btn('npcLive', id, e.tenant ? 'Move them in instead' : 'Let them live there')) : ''}${age() >= 18 && p.age >= 18 ? btn('npcDeedAsk', id, 'Sign over the papers') : ''}</div></div>`,
            )
            .join('')
        : '<p>You own nothing to share yet. Buy something under Assets first.</p>'
    }${btn('npcChat', p.key, 'Back to the chat', '', 'pri')}</div>`,
  );
}
ACT.npcShare = npceShareSheet;
const npceAsset = id => (X().inv || []).find(e => String(assetId(e)) === String(id));
/* one offer: they accept or refuse, it shows in the chat, and they answer it */
function npceOffer(e, deed, floor, gain, offer, done, refused) {
  const p = npcePersona(NPCE.key);
  if (!p || !e || NPCE.busy || !npceMayShare(p) || (deed && (age() < 18 || p.age < 18))) return;
  npceCommit(p);
  const yes = p.cs.score > floor;
  p.cs.chat.push({ who: 'you', text: offer });
  if (yes) {
    done(p);
    /* the same thing only impresses once a year */
    const seen = p.cs.gave || (p.cs.gave = {}),
      k = gain + ':' + assetId(e);
    npceSync(p);
    if (seen[k] !== age()) p.cs.score = clamp(p.cs.score + gain, -100, 100);
    seen[k] = age();
    npceBond(p);
  }
  save();
  NPCE.open(p.key);
  return npceAnswer(p.key, offer, yes ? 'You accept. React to it as yourself.' : `You refuse (${refused}). React as yourself.`);
}
ACT.npcRide = id => {
  const e = npceAsset(id);
  if (!e || !npceRides(e)) return;
  return npceOffer(
    e,
    false,
    -20,
    4,
    `*holds the door of the ${itemName(e)}* Get in, I am taking you for a ride.`,
    p => logAdd(`You took ${p.name} for a ride in your ${itemName(e)}.`, 'g'),
    'you will not get in with them',
  );
};
ACT.npcLive = id => {
  const e = npceAsset(id);
  if (!e || !npceHomes(e)) return;
  return npceOffer(
    e,
    false,
    -10,
    10,
    `*holds out the keys* The ${itemName(e)} is yours to live in.`,
    p => {
      if (!e.tenant) e.was = e.rent;
      e.tenant = p.key;
      e.rent = 0;
      logAdd(`${p.name} moved into your ${itemName(e)}.`, 'g');
    },
    'you do not want to owe them a roof',
  );
};
ACT.npcEvict = id => {
  const e = npceAsset(id),
    p = npcePersona(NPCE.key);
  if (!e || !p || e.tenant !== p.key || NPCE.busy) return;
  npceCommit(p);
  delete e.tenant;
  if (e.was === undefined) delete e.rent;
  else e.rent = e.was;
  delete e.was;
  npceSync(p);
  p.cs.score = clamp(p.cs.score - 15, -100, 100);
  npceBond(p);
  const said = `I need the keys to the ${itemName(e)} back.`;
  p.cs.chat.push({ who: 'you', text: said });
  logAdd(`You asked ${p.name} to move out of your ${itemName(e)}.`, 'n');
  save();
  NPCE.open(p.key);
  return npceAnswer(p.key, said);
};
ACT.npcDeedAsk = id => {
  const e = npceAsset(id),
    p = npcePersona(NPCE.key);
  if (!e || !p) return;
  sheet(
    `<div class="hall"><h2>Sign the papers?</h2><p>The <b>${esc(itemName(e))}</b>, worth ${money(e.v)}, becomes ${esc(p.name)}'s. You cannot take it back.</p>${btn('npcDeed', id, 'Sign it over', '', 'pri')}${btn('npcShare', '', 'Keep it')}</div>`,
  );
};
ACT.npcDeed = id => {
  const e = npceAsset(id);
  if (!e) return;
  return npceOffer(
    e,
    true,
    -60,
    15,
    `*slides the signed papers across* The ${itemName(e)} is yours now.`,
    p => {
      (p.who.owns || (p.who.owns = [])).push(itemName(e));
      X().inv.splice(X().inv.indexOf(e), 1);
      logAdd(`You signed your ${itemName(e)} over to ${p.name}.`, 'g');
    },
    'you want nothing from them',
  );
};

/* ---------- nothing anyone says is ever said twice: one book for every person and every life ---------- */
let NPCE_BOOK = null;
function npceBook() {
  if (!NPCE_BOOK) {
    let kept = [];
    try {
      kept = JSON.parse(localStorage.getItem('civ_said')) || [];
    } catch (e) {}
    NPCE_BOOK = new Set(kept);
  }
  return NPCE_BOOK;
}
const npceKey = s =>
  npceHash(
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim(),
  );
const npceUsed = s => npceBook().has(npceKey(s));
const npceMark = s => npceBook().add(npceKey(s));
function npceSaveBook() {
  try {
    localStorage.setItem('civ_said', JSON.stringify([...npceBook()]));
  } catch (e) {} /* shortcut: a full store forgets only after a reload; prune oldest if it ever fills */
}
const NPCE_LEAD =
    'Honestly|Look|Well|Listen|Okay|Anyway|So|Seriously|Hmm|Right|Alright|Truly|For real|I mean|Come on|Mind you|To be fair|Between us|Frankly|Now|Oh|Hey|Still|Again'.split(
      '|',
    ),
  NPCE_TAIL =
    'you know|I guess|if you ask me|for what it is worth|believe me|no joke|that is all|I swear|just saying|more or less|these days|at least|trust me|mind you|really|apparently|somehow|as always|for now|between us|I think|you hear|is what I say|and that is that'.split(
      '|',
    );
/* the same sentence, said a way nobody has said it */
function npceVary(s) {
  const end = s.match(/[.!?]+$/)?.[0] || '.',
    body = s.slice(0, s.length - (s.match(/[.!?]+$/)?.[0] || '').length),
    low = /^(I\b|I’|I')/.test(body) ? body : body[0].toLowerCase() + body.slice(1),
    lead = npceHash(body) % NPCE_LEAD.length;
  for (let j = 0; j <= NPCE_TAIL.length; j++)
    for (let i = 0; i < NPCE_LEAD.length; i++) {
      const out = `${NPCE_LEAD[(lead + i) % NPCE_LEAD.length]}, ${low}${j ? ', ' + NPCE_TAIL[j - 1] : ''}${end}`;
      if (!npceUsed(out)) return out;
    }
  return s;
}
const NPCE_HOW =
  'slowly|quickly|a little|for a moment|without thinking|and waits|and blinks|with a frown|with half a smile|again, differently|and looks up|and looks down|under one brow|like it is nothing|after a pause|and exhales|and shifts weight|with a small nod|and rubs an eye|and glances at the door|and checks the time|and leans back|and scratches an ear|and taps a finger|and clears throat|and hesitates|and bites a lip|with narrowed eyes|and fidgets|and sits up'.split(
    '|',
  );
/* drop: sentences already said are left out, as long as something new remains */
function npceUnique(text, drop) {
  const clean = String(text).replace(/\b([a-z’']{2,})( \1\b)+/gi, '$1'),
    parts = clean.match(/\*[^*]*\*|[^*]+?(?:[.!?]+(?=\s|\*|$)|(?=\*)|$)/g) || [clean],
    seen = new Set(),
    out = [];
  let acts = '';
  for (const raw of parts) {
    const s = raw.trim();
    if (!s || seen.has(npceKey(s))) continue;
    seen.add(npceKey(s));
    if (!/[a-z0-9]/i.test(s)) out.push(s);
    else if (!npceUsed(s)) out.push(s);
    else if (s.startsWith('*')) {
      /* a gesture already made gets done a different way */
      const v = shuffle(NPCE_HOW.slice())
        .map(h => `${s.slice(0, -1)} ${h}*`)
        .find(x => !npceUsed(x));
      if (v) out.push(v);
    } else if (!drop) out.push(npceVary(s));
    else acts = acts || s;
  }
  if (acts && !out.some(s => !s.startsWith('*') && /[a-z]/i.test(s))) out.push(npceVary(acts));
  out.forEach(npceMark);
  npceSaveBook();
  return out.join(' ');
}
const npceOpenerBase = npceOpener;
npceOpener = (p, deed) => npceUnique(npceOpenerBase(p, deed));
const npceSayBase = say;
say = function (n, o, extra) {
  const line = npceSayBase(n, o, extra);
  return n ? npceUnique(line) : line;
};
