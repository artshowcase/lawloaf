/* ===== say it in chat: money, investing and favours, and a straight answer to "what do you mean" ===== */
/* what is behind each thing on someone's mind: the story, then what would help */
const SM_MORE = [
  [/loose tooth/, 'It wiggles when I chew and I am scared to pull it.', 'Someone said tie a string to the door. No thank you.'],
  [/best friend over a game/, 'They say I cheated. I only knew the trick first.', 'I want to say sorry but not first.'],
  [
    /test I did not study/,
    'It is numbers, and I looked at the pages the night before.',
    'If someone quizzed me I might still pass.',
  ],
  [
    /stray cat/,
    'It is grey, it waits by the gate, and I give it my leftovers.',
    'If anyone at home finds out, that is the end of it.',
  ],
  [/new bike/, 'It is taller than the old one and I fell the first try.', 'If someone held the seat, I would go again.'],
  [/picked last/, 'They chose teams and I stood there until nobody was left.', 'I want to practise where no one is watching.'],
  [/ribbon/, 'I drew our street at night. They pinned it in the hall.', 'I want you to come and see it.'],
  [/sleepover/, 'Everyone talks about it and I have to pretend I was busy.', 'Doing something with you would fix it.'],
  [
    /exam week/,
    'Three papers in four days, and I keep rereading the same page.',
    'Ask me questions out loud and I remember better.',
  ],
  [
    /awful manager/,
    'The manager changes my shifts the night before and docks me for being late.',
    'I want to quit, but I need the money first.',
  ],
  [
    /band that cannot agree/,
    'One wants something dark, one wants a joke name, and we have not rehearsed since.',
    'I may just print posters and let them argue after.',
  ],
  [/friend who stopped replying/, 'The messages show as read. Nothing comes back.', 'I keep wondering what I said.'],
  [/second-hand phone/, 'I am about halfway there and the price went up again.', 'A small loan would close the gap, honestly.'],
  [/tryout/, 'It is every Friday and every Friday I find a reason.', 'If someone walked me there I would go in.'],
  [/grounded/, 'I came home late once. Once. Now it is the whole month.', 'Visitors are still allowed, you know.'],
  [/what to study/, 'Everyone has a plan and I have a list of things I do not want.', 'How did you choose yours?'],
  [
    /rent increase/,
    'The landlord wants a lot more from next month and calls it the market.',
    'Either I find money or I find boxes.',
  ],
  [
    /promotion that went/,
    'I trained the person who got it. That is the part that stings.',
    'I am deciding whether to stay and fight or walk.',
  ],
  [
    /selling food/,
    'Saturdays sell out, Sundays I eat the leftovers.',
    'With a little money for a second burner I could double it.',
  ],
  [/neighbour war/, 'He parks across my gate and says the street is free.', 'A lawyer’s letter might end it.'],
  [/bad habit/, 'Nine days clean of it, and the evenings are the hard part.', 'Keeping busy helps. So does company.'],
  [/car that dies/, 'It stalls, people honk, and I smile like it is on purpose.', 'The repair costs more than I want to say.'],
  [
    /old friend who suddenly/,
    'No word for two years, then a long message and an account number.',
    'I do not know if saying no makes me a bad person.',
  ],
  [/night classes/, 'Two evenings a week. I am the oldest one asking questions.', 'I did not tell anyone in case I fail.'],
  [/wedding/, 'Gift, clothes, travel. I added it up and closed the notebook.', 'I could go if someone split the trip.'],
  [/knee/, 'It aches a day before the clouds arrive and nobody believes me.', 'The stairs are the worst of it.'],
  [/snails/, 'I plant at sunset and by morning there are only stems.', 'Beer traps. Do not laugh, it works on them.'],
  [/old photos/, 'Faces I loved, and on half of them nobody wrote a name.', 'Sit with me and I will tell you who they were.'],
  [
    /pension office/,
    'Three visits, three different clerks, and each one asks for the same paper again.',
    'I need someone patient to stand in the queue with me.',
  ],
  [/passed away/, 'We shared a desk at school. I meant to call in spring.', 'So I am calling people now instead.'],
  [/video calls/, 'I hold it wrong and everyone gets my ceiling.', 'Show me once more, slowly.'],
  [
    /recipe/,
    'My mother’s stew. She measured with her hand, and mine is smaller.',
    'I have tried salt, time and a different pot. Come taste it.',
  ],
  [/family will visit/, 'I cleaned the spare room twice. Nobody has given a date.', 'A day from you would be enough.'],
];
function smElaborate(p) {
  const life = p.cs.now.x,
    more = SM_MORE.find(m => m[0].test(life)),
    dug = p.cs.dug?.x === life ? p.cs.dug : (p.cs.dug = { x: life, n: 0 }),
    n = dug.n++;
  if (more && n === 0) return `About ${life}. ${more[1]}`;
  if (more && n === 1) return more[2];
  return smFresh(p, [
    'That is the whole of it. What would you do in my place?',
    'I have told you all of it. Now your honest opinion.',
    'Nothing more to add. Help me decide, or change the subject.',
  ]);
}

/* ---------- requests typed in chat ---------- */
const cmdAmount = q => {
  const m = q.match(/\$?\s?(\d[\d,]*(?:\.\d+)?)\s?(k|m|thousand|million)?\b/);
  return m ? Math.round(+m[1].replace(/,/g, '') * ({ k: 1e3, thousand: 1e3, m: 1e6, million: 1e6 }[m[2]] || 1)) : 0;
};
const cmdHome = p => (X().inv || []).find(e => npceHomes(e) && e.tenant !== p.key);
const cmdRide = () => (X().inv || []).find(npceRides);
const CMD_TYPES = ['backco', 'manage', 'live', 'ride', 'evict'];
const cmdActBase = mindAct;
mindAct = function (p, d) {
  const type = String(d?.type);
  if (!CMD_TYPES.includes(type)) return cmdActBase(p, d);
  if (p.kind !== 'npc' || !npceMayShare(p)) return null;
  const n = p.who,
    adults = age() >= 18 && p.age >= 18;
  if (type === 'backco')
    return co() &&
      coOpen() &&
      adults &&
      n.bond >= 50 &&
      co().inv.length < 5 &&
      !co().inv.some(v => v.id === n.id) &&
      !locked(n, 'block_invest')
      ? { type }
      : null;
  if (type === 'manage') {
    const amount = Math.round(+d.amount || 0) || Math.min(S.cash, 10000);
    return adults && !X().hired && p.cs.score >= 0 && amount >= 100 && amount <= S.cash ? { type, amount } : null;
  }
  const e = type === 'live' ? cmdHome(p) : type === 'ride' ? cmdRide() : smHome(p);
  return e ? { type, id: assetId(e) } : null;
};
const cmdButtonBase = mindButton;
mindButton = function (p, a) {
  if (!a || a.used || !CMD_TYPES.includes(a.type)) return cmdButtonBase(p, a);
  const first = esc(p.name.split(' ')[0]),
    label = {
      backco: `🤝 Let ${first} invest in your company`,
      manage: `📈 Give ${first} ${money(a.amount || 0)} to invest`,
      live: '🔑 Hand over the keys',
      ride: '🚗 Take them for a ride',
      evict: '🚪 Take the keys back',
    }[a.type];
  return `<button class="btn pri mindo" data-a="mindDo">${label}</button>`;
};
const cmdDoBase = ACT.mindDo;
ACT.mindDo = () => {
  const p = npcePersona(NPCE.key),
    m = p?.cs.chat.at(-1),
    a = m?.who === 'them' && m.alts[m.i].a;
  if (!a || !CMD_TYPES.includes(a.type)) return cmdDoBase();
  if (a.used || NPCE.busy) return;
  const ok = mindAct(p, a);
  if (!ok) return toast('That is not on offer any more');
  if (a.type === 'manage') {
    if (!pay(ok.amount)) return;
    const cred = 30 + (npceHash(p.name) % 60);
    X().hired = {
      name: p.name,
      cred,
      fee: Math.round(2 + cred / 10),
      crook: p.cs.score < 0 ? 1 : 0,
      yrs: Math.max(1, p.age - 20),
      ret: 0,
      pot: ok.amount,
      in: ok.amount,
      deal: 'share',
      paid: 0,
    };
    logAdd(`You gave ${p.name} ${money(ok.amount)} to invest.`, 'n');
  }
  a.used = 1;
  save();
  if (a.type === 'backco') {
    ACT.coAsk(p.who.id + '|cut');
    return NPCE.open(p.key);
  }
  if (a.type === 'manage') {
    render();
    return npceDraw();
  }
  return ACT[{ live: 'npcLive', ride: 'npcRide', evict: 'npcEvict' }[a.type]](ok.id);
};

/* what you asked for, what they say, and the button that does it */
function smCommand(p, said) {
  const q = npceClean(String(said).replace(/\*/g, ' ')),
    amt = cmdAmount(q),
    low = p.cs.score < -10,
    offer = (d, yes, no) => {
      const act = mindAct(p, d);
      return { text: smFresh(p, act ? yes : no), act };
    };
  if (NPCE_INSULT.test(said) || /\badvice\b|how (do|can|would|should) (i|we)|how to/.test(q)) return null;
  if (/invest.*(my (company|business|firm))|be my investor/.test(q))
    return offer(
      { type: 'backco' },
      ['I will put money in. Do not make me regret it.', 'All right, I am in. Show me it can grow.'],
      [!co() ? 'What company? Start one first, then ask.' : 'Not yet. I need to trust you more before I put money in.'],
    );
  if (
    /(invest|manage|grow) (my|this|some)?.*(money|cash|savings)|invest (it |\$?\d)|invest .*for me|(be|act as) my (broker|manager)/.test(
      q,
    )
  )
    return offer(
      { type: 'manage', amount: amt },
      ['I can work with that. My cut is out of the profit, not your pocket.', 'Hand it over and check back next year.'],
      [
        X().hired
          ? `You already have ${X().hired.name} handling money. One cook per pot.`
          : amt > S.cash
            ? 'You do not have that much in cash.'
            : 'I would rather not hold your money.',
      ],
    );
  if (
    /\b(give|lend|send|spare|loan) me\b.*(money|cash|\$|\d)|can i (have|borrow|get)\b.*(money|cash|\$|\d)|\bborrow\b.*money|i need (some )?money/.test(
      q,
    )
  )
    return offer(
      { type: 'give', amount: amt || mindCap(p) },
      ['Here. Pay me back with good news.', 'Take it, and no long speeches.'],
      [
        p.kind !== 'npc'
          ? 'We barely know each other.'
          : p.cs.once_give === year()
            ? 'I already helped you this year.'
            : 'No. Not as things are between us.',
      ],
    );
  if (
    /\b(i (will |can |want to )?(give|send|pay|lend)( you)?|i am (giving|sending|paying)|here is|heres|take)\b.*(money|cash|\$|\d)|\bhands? you\b.*(money|cash|\$|\d)/.test(
      q,
    )
  )
    return offer(
      { type: 'ask', amount: amt || cost(50) },
      ['You mean it? I will not pretend I cannot use it.', 'That is kind. Send it and I will remember.'],
      [amt > S.cash ? 'You do not have that much.' : 'Keep your money.'],
    );
  if (/move out|leave my (house|place|home|flat)|get out of my|keys? back/.test(q))
    return offer(
      { type: 'evict' },
      [low ? 'Fine. Take them.' : 'If that is what you want. It was nice while it lasted.'],
      ['I am not living in any place of yours.'],
    );
  if (/move in|live (with me|in my)|stay (with me|at my|in my)|you can (stay|live)/.test(q))
    return offer(
      { type: 'live' },
      ['You would really let me? Show me the keys.'],
      [cmdHome(p) ? 'Living together is for family and people my own age.' : 'With what house? Buy one first, then ask me.'],
    );
  if (/(ride|drive) with me|get in (my|the)|take you for a (ride|spin|drive)|come for a (ride|drive)/.test(q))
    return offer(
      { type: 'ride' },
      ['Now you are talking. Drive gently.'],
      [cmdRide() ? 'I am not getting in with you.' : 'A ride in what? You own nothing with wheels.'],
    );
  const who = q.match(/introduce me to (?:a |an |your |some )?([a-z]+)|do you know (?:a |an |any )(?:good )?([a-z]+)/);
  if (who)
    return offer(
      { type: 'intro', job: who[1] || who[2] },
      ['I know someone. I will put you two together.'],
      [p.cs.once_intro === year() ? 'I already introduced you to someone this year.' : 'Nobody I would risk my name on.'],
    );
  if (/hang out|meet (up|me)|(have|get) (dinner|lunch|coffee)|come over|lets (go out|eat|play)|spend time|go on a date/.test(q))
    return offer(
      { type: 'meet' },
      ['Yes. Name the day, or make it now.', 'I would like that. Come on.'],
      [low ? 'No. I have no wish to sit across from you.' : 'Not again this year, I am stretched thin.'],
    );
  const task = q.match(
    /^(?:(?:can|could|will|would) you |please |pls )?(dance|sing|cook|sit|stand|smile|laugh|jump|wave|clap|bow|pray|wait|come here|hug me|kiss me)\b/,
  );
  if (task) {
    const t = task[1];
    if (/hug|kiss/.test(t)) return { text: smFresh(p, smGesture(p, t)) };
    if (low) return { text: smFresh(p, ['No. Ask someone who likes you.', 'You do not get to order me around.']) };
    const does = {
      dance: 'does a careful little dance',
      sing: 'sings a few lines',
      cook: 'rolls up their sleeves and starts cooking',
      sit: 'sits down beside you',
      stand: 'gets up',
      smile: 'smiles for you',
      laugh: 'laughs',
      jump: 'gives a small hop',
      wave: 'waves',
      clap: 'claps',
      bow: 'bows',
      pray: 'closes their eyes and prays',
      wait: 'leans back and waits',
      'come here': 'comes closer',
    }[t];
    return { does, text: smFresh(p, ['There. Happy?', 'Only because you asked.', 'You owe me one for that.', 'How was that?']) };
  }
  return null;
}
const cmdAnswerBase = npceAnswerTo;
npceAnswerTo = function (p, said) {
  const q = npceClean(said)
    .replace(/[^a-z ]/g, '')
    .trim();
  if (
    /^(wdym|what do you mean|elaborate|explain|tell me more|go on|huh|how so|meaning|and then|continue|what is that|whats that|what about it)( please| pls)?$/.test(
      q,
    )
  )
    return smElaborate(p);
  return cmdAnswerBase(p, said);
};
const cmdLocalBase = npceLocal;
npceLocal = function (p, said) {
  const r = cmdLocalBase(p, said),
    c = smCommand(p, said || '');
  if (c) {
    r.reply = `*${c.does || smAct(p)}* ${c.text}`;
    r.act = c.act || undefined;
  }
  return r;
};
