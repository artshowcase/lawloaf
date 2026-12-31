/* ===== simple mind: the offline brain. Entry point: npceReply() -> npceLocal(p, said), used whenever Claude is not reachable ===== */
const smAge = p => (p.age < 13 ? 'kid' : p.age < 18 ? 'teen' : p.age < 30 ? 'young' : p.age < 55 ? 'mid' : 'senior');
/* any words in a custom or generated sheet set the tone, so no character needs its own code */
const SM_TONES = [
  ['tsundere', /tsundere/],
  ['cold', /\bcold|distant|reserved|aloof|stoic/],
  ['greedy', /greed|money|hunting for|owe/],
  ['chaotic', /chaotic|chaos|wild|stirs things|reckless/],
  ['flirty', /flirt|seduc|charmer/],
  ['strict', /strict|stern|judge|boss|speaks very precisely|keeps score/],
  ['shy', /\bshy|quiet|timid|nervous/],
  ['lawyer', /lawyer|attorney|legal/],
  ['warm', /kind|loyal|warm|soft underneath|gentle/],
];
function smTone(p) {
  const c = p.cs,
    words = `${c.traits.join(' ')} ${c.quirks} ${c.backstory} ${c.motive} ${p.role}`.toLowerCase();
  return SM_TONES.find(t => t[1].test(words))?.[0] || 'plain';
}
const smMood = p => (p.cs.score < -25 ? 'sour' : p.cs.score > 30 ? 'fond' : 'even');
/* what a body does, by age and by how they feel about you */
const SM_ACTS = {
  kid: {
    fond: ['bounces on their heels', 'grins widely', 'tugs your sleeve'],
    even: ['kicks at the floor', 'peers up at you', 'swings their arms'],
    sour: ['crosses their arms', 'sticks out their lip', 'turns half away'],
  },
  teen: {
    fond: ['grins', 'nudges your shoulder', 'perks up'],
    even: ['shrugs', 'fiddles with a sleeve', 'looks over'],
    sour: ['rolls their eyes', 'stares at the floor', 'crosses their arms'],
  },
  young: {
    fond: ['smiles and leans closer', 'grins at you', 'bumps your arm', 'tucks one leg under and faces you'],
    even: ['tilts their head', 'shrugs one shoulder', 'glances over', 'runs a hand through their hair'],
    sour: ['folds their arms', 'exhales through their nose', 'keeps their eyes on their phone'],
  },
  mid: {
    fond: ['smiles warmly', 'pulls a chair closer', 'gives you an easy look', 'rests their chin on a hand'],
    even: ['considers you for a moment', 'straightens their collar', 'sets down their cup', 'leans on the doorframe'],
    sour: ['folds their arms', 'sighs', 'checks their watch'],
  },
  senior: {
    fond: [
      'settles back with a measured smile',
      'pats the seat beside them',
      'studies you over their glasses, pleased',
      'folds their hands and beams',
    ],
    even: ['settles into the chair', 'glances toward the window', 'takes an unhurried sip', 'nods slowly'],
    sour: ['looks at you without blinking', 'sets their cup down hard', 'turns toward the window'],
  },
};
const SM_FLAVOUR = {
  cold: ['barely looks up', 'keeps their face still'],
  tsundere: ['looks away a little too fast', 'huffs and pretends not to care'],
  greedy: ['rubs thumb against finger', 'eyes your pockets'],
  chaotic: ['spins around in place', 'drums on the table'],
  flirty: ['holds your eyes a second longer'],
  strict: ['raises one eyebrow', 'taps the table once'],
  shy: ['fidgets with their hands', 'speaks to the floor first'],
  lawyer: ['steeples their fingers', 'squares a stack of papers'],
};
const smRecent = p =>
  p.cs.chat
    .slice(-8)
    .map(m => (m.who === 'them' ? npceText(m) : ''))
    .join(' ');
const smFresh = (p, list) => {
  const seen = smRecent(p),
    free = list.filter(x => !seen.includes(x));
  const never = free.filter(x => !npceUsed(x));
  /* once every line is spent, still never the one just said */
  const said_ = p.cs.chat.filter(m => m.who === 'them').pop(),
    last = (said_ && npceText(said_)) || '',
    other = list.filter(x => !last.includes(x));
  return pick(never.length ? never : free.length ? free : other.length ? other : list);
};
function smAct(p) {
  let extra = SM_FLAVOUR[smTone(p)] || [];
  if (smTone(p) === 'flirty' && !npceAdults(p)) extra = [];
  return smFresh(p, [...SM_ACTS[smAge(p)][smMood(p)], ...extra]);
}
/* an asset is "the flats", never its catalogue name */
const smPlace = e => {
  const w = itemName(e).split(' ').pop().toLowerCase();
  return /flats?|house|apartment|mansion|villa|loft|island|penthouse|estate|cottage|tower/.test(w) ? 'the ' + w : 'that place';
};
const smHome = p => (X().inv || []).find(e => e.tenant === p.key);
const smClose = p => ['Partner', 'Parent', 'Family'].includes(p.tier);

function smLooks(p) {
  const l = S.looks,
    m = smMood(p),
    t = smTone(p),
    love = npceAdults(p) && p.tier === 'Partner';
  if (p.age < 13)
    return l > 55
      ? ['You look nice today. Is that new?', 'Yes, you look good.']
      : ['You look like you. That is fine.', 'Your hair is doing something funny.'];
  const band = l >= 75 ? 'high' : l >= 45 ? 'mid' : 'low';
  if (m === 'sour')
    return {
      high: ['You know you are. That is half the problem.'],
      mid: ['You are all right. Do not fish for more.'],
      low: ['Do you want the truth or a kind answer? Neither is free today.'],
    }[band];
  if (t === 'tsundere')
    return {
      high: ['What kind of question is that? Fine. Yes. Stop smiling.'],
      mid: ['You are not bad. That is all you are getting.'],
      low: ['Who cares? I am still looking at you, am I not?'],
    }[band];
  return {
    high: love
      ? ['Handsome enough that I still notice, and I have had time to get used to it.', 'Very. I chose well.']
      : ['You are, and people notice. Use it carefully.', 'Yes. Do not let it go to your head.'],
    mid: love
      ? ['To me you are. Especially when you are not trying.', 'You have a good face. I like it more than you do.']
      : ['You look decent. Good posture would do the rest.', 'Pleasant, I would say. A haircut could push it further.'],
    low: love
      ? ['I did not pick you off a poster. I like your face because it is yours.']
      : ['Not the first thing people praise about you. Be the sharpest one in the room instead.'],
  }[band];
}
function smResidence(p, q) {
  const e = smHome(p),
    m = smMood(p),
    old = smAge(p) === 'senior';
  if (!e)
    return smClose(p)
      ? [
          'I am only visiting. If you want me to stay, hand me a key properly.',
          'Your house? I have not moved in. Is that an offer?',
        ]
      : ['I am not living under your roof. Not yet, anyway.', 'I have my own door to lock. Why, is yours open?'];
  const place = smPlace(e);
  if (m === 'sour')
    return [
      `I am in ${place} because you offered it. Do not make me feel like a guest on trial.`,
      `A roof is a roof. It does not fix everything between us.`,
    ];
  if (smTone(p) === 'greedy')
    return [
      `I could get used to ${place}. You do have a bigger one somewhere, yes?`,
      `Nice walls. Who pays the bills, you or you?`,
    ];
  const Place = place[0].toUpperCase() + place.slice(1);
  return old
    ? [
        `It is quiet in ${place} and I have grown fond of the quiet.`,
        `${Place} has good bones. So do I, mostly.`,
        `I left a chair by the window in ${place}. It is yours when you visit.`,
        `${place[0].toUpperCase() + place.slice(1)} suits me. The morning light is kind to old bones.`,
        `Now I make tea in ${place} and you come by more often. That was the point, was it not?`,
      ]
    : [
        `I already know which floorboard creaks in ${place}.`,
        `${Place} smells of my cooking now. You are welcome.`,
        `I like it here. ${place[0].toUpperCase() + place.slice(1)} already feels less empty.`,
        `So now we share it. I get the good side of the sofa.`,
      ];
}
/* one thing they want to know, according to who they are to you */
function smAsk(p) {
  const by = {
    Partner: ['What shall we eat tonight?', 'Are you sleeping enough? You look busy.', 'When do I get an evening with just you?'],
    Parent: ['Have you eaten properly?', 'What are you planning this year?'],
    Family: ['Have you called everyone lately?', 'What is new with you?'],
    Friend: ['What are you up to this week?', 'Anyone annoying you that I should know about?'],
    Rival: ['Still chasing what I already have?', 'Come to brag, or to lose?'],
    Enemy: ['Why are you still standing here?', 'Say what you want and go.'],
    Boss: ['Where are we on your work?', 'Are you here to ask for something?'],
    Stranger: ['So who are you, really?', 'Do you always open like that?'],
    Acquaintance: ['What brings you to me today?', 'How has the year treated you?'],
  };
  return smFresh(p, p.age < 13 ? ['Do you want to play something?', 'What did you do today?'] : by[p.tier] || by.Acquaintance);
}
/* what you have done, as an opinion instead of a ledger */
function smRemark(p) {
  const t = smTone(p),
    out = [];
  if (S.cash >= 1e6)
    out.push(
      t === 'greedy'
        ? 'With the money you are sitting on, you could be a lot more generous.'
        : 'You have done well for yourself. Do not let it make you careless.',
    );
  else if (S.cash < 2000 && age() >= 18) out.push('Money looks tight. Say so before it gets worse.');
  if (S.rank > 0 && !S.pres) out.push(`They call you ${jobTitle(S.job)} now. I remember when you were nobody in particular.`);
  if (S.pres) out.push('A whole country on your desk and you still find time for me.');
  if (co()) out.push(`Is ${co().name} eating all your evenings?`);
  if (smHome(p)) out.push(`I have been rearranging things in ${smPlace(smHome(p))}. You will complain, then like it.`);
  return out;
}
/* short or unclear: they take the lead instead of shrugging */
function smFallback(p) {
  const earlier = [...p.cs.chat]
      .reverse()
      .slice(1, 8)
      .find(m => m.who === 'you' && /house|place|work|job|money|school|family|love|company/i.test(m.text)),
    topic = earlier && earlier.text.match(/house|place|work|job|money|school|family|love|company/i)[0].toLowerCase(),
    life = p.cs.now.x;
  const lines = [...smRemark(p), smAsk(p)];
  if (!smRecent(p).includes(life)) lines.push(`My own news: ${life}. Your turn.`);
  if (topic) lines.push(`You mentioned ${topic === 'love' ? 'love' : 'the ' + topic} a moment ago. Finish that thought.`);
  return smFresh(p, lines);
}
function smGesture(p, a) {
  const adult = npceAdults(p),
    warm = smMood(p) !== 'sour';
  if (/kiss/.test(a)) {
    if (!adult) return ['No. None of that.'];
    return p.tier === 'Partner' && warm
      ? ['Mm. You can do that again.', 'There you are. I was waiting for that.']
      : ['Slow down. We are not there.'];
  }
  if (/slap|punch|hit|kick|push|shove|spit/.test(a))
    return smClose(p) ? ['Do that again and I walk out. I mean it.'] : ['Touch me again and you will regret it.'];
  if (/hug|hold|cuddle|hand on|pats?\b/.test(a))
    return warm ? ['Come here, then. I needed that too.', 'Careful, I might not let go.'] : ['Not now. Arms to yourself.'];
  if (/smile|laugh|grin|wink/.test(a))
    return warm
      ? ['What is so funny? Now I am smiling too.', 'That look again. What are you planning?']
      : ['Wipe that look off and talk.'];
  if (/cry|tear|sob/.test(a)) return warm ? ['Hey. Sit down. Tell me what happened.'] : ['I am not cruel. Sit. What is it?'];
  if (/sit|lie|relax/.test(a)) return ['Make yourself comfortable. Now tell me what is on your mind.'];
  if (/leav|walks? (away|out)|goes|turns away/.test(a))
    return warm ? ['Already? Come back when you can stay.'] : ['Good. Close the door.'];
  if (/give|hands|offer|gift|money|flower/.test(a)) return ['For me? Put it down here and tell me what it is for.'];
  if (/wave|nod|bow|shake/.test(a)) return ['Hello to you too. Come closer, I am not shouting across the room.'];
  return ['I saw that. What was it supposed to tell me?'];
}
function smAnswer(p, said) {
  const acts = (String(said).match(/\*[^*]+\*/g) || []).join(' ').toLowerCase(),
    q = npceClean(String(said).replace(/\*[^*]+\*/g, ' ')),
    bare = q.replace(/[^a-z0-9 ]/g, '').trim();
  if (NPCE_INSULT.test(said)) return '';
  if (acts) {
    const reaction = smFresh(p, smGesture(p, acts));
    return bare ? `${reaction} ${smAnswer(p, q) || npceAnswerTo(p, q)}` : reaction;
  }
  if (/\byou\b.*\b(beautiful|handsome|pretty|cute|gorgeous|lovely)\b/.test(q) && !/\b(am|do) i\b/.test(q))
    return smFresh(
      p,
      smMood(p) === 'sour'
        ? ['Flattery. What do you want?']
        : smAge(p) === 'senior'
          ? ['At my age I will take that and keep it.', 'Your eyes must be going. Do not stop, though.']
          : ['Look at you, being sweet.', 'Thank you. I did try today.'],
    );
  const news = bare.match(/^i (?:just )?(got|bought|won|passed|finally|lost|failed|broke)\b/);
  if (news)
    return `${smFresh(p, /lost|failed|broke/.test(news[1]) ? ['That stings. Are you all right?', 'Sit with it tonight, then try again.', 'I am sorry. What went wrong?'] : ['Look at that. I am pleased for you.', 'Well done. That did not come free, I know.', 'Good. We should mark that somehow.'])} ${smAsk(p)}`;
  if (/handsome|\bcute\b|\bpretty\b|\bugly\b|attractive|good.?looking|how do i look|do i look|am i hot\b/.test(q))
    return smFresh(p, smLooks(p));
  if (
    /\b(my|this|our|the) (house|place|flat|flats|home|apartment|mansion)\b|you.*\b(in|at) my\b|\bstaying\b|mov(e|ed|ing) in\b|living (here|with me)|you.*\bhere now\b/.test(
      q,
    ) &&
    !/how (do|can|to)|how much|what do i own|buy|sell|rent out/.test(q)
  )
    return smFresh(p, smResidence(p, q));
  if (/^(so )?(what now|now what|so what)\b/.test(bare))
    return `${smFresh(p, smClose(p) ? ['Now we enjoy it.', 'Now you stop rushing and stay a while.'] : ['Now you tell me what you came for.', 'That depends on you.'])} ${smAsk(p)}`;
  if (/do you (still )?(like|love|miss|trust|care about) me/.test(bare))
    return p.cs.score > 30
      ? smFresh(
          p,
          smClose(p)
            ? ['You know I do. I would not still be here otherwise.', 'More than I say out loud.']
            : ['Yes. You have earned it.'],
        )
      : p.cs.score > -25
        ? smFresh(p, ['I am still making up my mind. Keep showing up.', 'Some days more than others.'])
        : smFresh(p, ['Not much, right now. You know why.']);
  if (/^why\b/.test(bare) && bare.split(' ').length < 4)
    return smFresh(p, [
      `Because I am ${p.age} and I have seen how this goes.`,
      `Because of who we are to each other. I will not pretend otherwise.`,
    ]);
  if (/^(ok|okay|k|kk|lol|haha+|hmm+|yeah|yes|yep|sure|nice|cool|fine|right|mhm|oh|alright)$/.test(bare)) return smFallback(p);
  return '';
}
const smAnswerBase = npceAnswerTo;
npceAnswerTo = function (p, said) {
  return smAnswer(p, said) || smAnswerBase(p, said);
};
/* the gesture that goes with the words is chosen here, never the same one twice running */
const smLocalBase = npceLocal;
npceLocal = function (p, said) {
  const r = smLocalBase(p, said),
    words = r.reply.replace(/^\*[^*]*\*\s*/, '');
  /* the permanent ban on repeated sentences covers the words; the gesture only avoids the last few turns */
  r.reply = `*${smAct(p)}* ${npceUnique(words, true)}`;
  return r;
};
