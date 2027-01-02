/* ===== people who are busy with their own lives, and talk the way their age talks =====
   one rule for every voice: a baby cannot talk, and nobody brings an adult's worries to a child.
   each entry: [what they are doing, what they say, answer if kind, if joking, if brushed off] */
const stage = a => (a < 3 ? 'baby' : a < 6 ? 'little' : a < 13 ? 'kid' : a < 18 ? 'teen' : a < 65 ? 'adult' : 'old');
const ST = {
  /* speakers under three never use words */
  baby: [
    ['is chewing the ear off a cloth rabbit', '*gurgles*'],
    ['is trying very hard to pull off one sock', '*squeals*'],
    ['is staring at a ceiling fan', '*blows a bubble*'],
    ['has just discovered their own feet', '*kicks happily*'],
    ['is banging a spoon on anything that rings', '*shrieks with joy*'],
    ['is fast asleep with one fist up', '*sighs*'],
    ['is crawling somewhere they should not', '*babbles*'],
  ],
  /* grown-ups, when you are a baby */
  toBaby: [
    ['is pulling a silly face at you', 'Boo! Where did I go?'],
    ['is humming while folding washing nearby', 'Hush now, little one.'],
    ['leans over to look at you', 'Look at those cheeks!'],
    ['is warming a bottle', 'Nearly ready. Patience, boss.'],
    ['is telling someone how little you sleep', 'Yes, we are talking about you.'],
    ['holds out one finger for you to grab', 'Strong grip! Oh, I am not getting that back.'],
    ['is taking your photo again', 'One more. The last one. Maybe.'],
  ],
  little: [
    ['is lining up pebbles by colour', 'Don’t touch the blue one.', 'Okay. You can have a grey one.', 'No! Silly!', 'Hmph.'],
    [
      'is wearing one boot and one slipper',
      'I did it by myself!',
      'I know! I’m big.',
      'They’re supposed to be like that.',
      'You’re not looking!',
    ],
    [
      'is hiding behind a chair',
      'Shh. I’m a tiger.',
      'You can be a tiger too.',
      'Tigers don’t laugh. Okay, a bit.',
      'I’m going to eat you.',
    ],
    ['is pouring sand into a shoe', 'It’s soup.', 'Do you want some soup?', 'It has a sock in it!', 'No soup for you.'],
    [
      'is talking to a snail',
      'His name is Button.',
      'He likes you. I think.',
      'Buttons don’t have shells, silly.',
      'You made him go inside.',
    ],
  ],
  kid: [
    [
      'is counting marbles on the step',
      'I have forty-one. I had forty-two.',
      'Help me look? It’s the green one.',
      'If you ate it I’m telling.',
      'Fine, I’ll find it myself.',
    ],
    [
      'is practising a cartwheel that keeps going sideways',
      'Did you see that one?',
      'You try! Hands first.',
      'That was not a fall. That was a move.',
      'Whatever. It was good.',
    ],
    [
      'is guarding a cardboard box',
      'You need the password to come in.',
      'It’s “pancake”. Don’t tell.',
      'That’s wrong but it’s funny. Come in.',
      'Then you can’t see the inside.',
    ],
    [
      'is drawing a dog with six legs',
      'He’s fast, that’s why.',
      'I’ll draw you riding him.',
      'Seven legs? Now you’re being silly.',
      'You don’t even know dogs.',
    ],
    [
      'is trading stickers with great seriousness',
      'Two plain ones for one shiny. Deal?',
      'Deal. No take-backs.',
      'Three! You drive a hard bargain.',
      'Your loss. It’s the shiny fox.',
    ],
    [
      'is sulking about a lost game',
      'Deniz cheats at hide and seek.',
      'Will you be on my team next time?',
      'Ha. Yes, behind the same curtain every time.',
      'Nobody ever listens.',
    ],
    [
      'is poking a puddle with a stick',
      'How deep do you think it is?',
      'Let’s both jump on three.',
      'If there’s a shark I’m having it.',
      'I’ll measure it without you.',
    ],
  ],
  teen: [
    [
      'is rewriting a message for the fifth time',
      'Does “hey” sound desperate?',
      'Okay. “Hey” it is. If it goes wrong it’s your fault.',
      'Sending a duck instead. Genius.',
      'Forget I asked.',
    ],
    [
      'is revising with the book upside down',
      'I have read this page nine times.',
      'Quiz me? Just five questions.',
      'It does make more sense this way, actually.',
      'Yeah, go. Leave me with the mitochondria.',
    ],
    [
      'is carrying a guitar with five strings',
      'We have a band. We do not have a drummer.',
      'Come on Friday. You can hold the tambourine.',
      'You’d be our best drummer and you can’t drum.',
      'Your loss when we’re famous.',
    ],
    [
      'is dodging a call from home',
      'If that’s my mum, you haven’t seen me.',
      'Thanks. I’ll ring her in ten. Probably.',
      'Say I joined the navy.',
      'Wow. Snitch energy.',
    ],
    [
      'is counting coins outside a food stall',
      'I am one coin short of dumplings.',
      'You’re a legend. I’ll get you back Monday.',
      'A dumpling is a basic right, yes.',
      'Fine. I’ll stare at it.',
    ],
    [
      'is pretending not to wait for someone',
      'What time do you have? No reason.',
      'Okay, there is a reason. Do I look all right?',
      'Fashionably abandoned. Great.',
      'Nobody asked you to hang about.',
    ],
  ],
  toKid: [
    [
      'is watering plants over a low wall',
      'Careful of the step, it’s wet.',
      'Good manners. Tell your family I said hello.',
      'Ha! You are quick for your size.',
      'Off you go, then.',
    ],
    [
      'is fixing a bicycle chain',
      'Want to see how this goes back on?',
      'Hold this. There, you’re a mechanic now.',
      'No, you cannot have the bike.',
      'Suit yourself. Mind your fingers.',
    ],
    [
      'is selling fruit from a cart',
      'This one is bruised. Want it for free?',
      'Eat it before you get home or you’ll lose it.',
      'Your opinion on mangoes is noted.',
      'More for the birds.',
    ],
    [
      'is reading on a bench',
      'Shouldn’t you be somewhere, young one?',
      'Well, sit a minute and then go straight there.',
      'A secret mission. I see.',
      'Quite right not to chat. Run along.',
    ],
  ],
  adult: [
    [
      'is arguing with a parking meter',
      'It took my coin and gave me nothing.',
      'A witness. Good. Remember this face, machine.',
      'I’ll sue it. Do you know a lawyer?',
      'Yes, walk on. It’s between me and the meter.',
    ],
    [
      'is carrying a cake that is leaning badly',
      'Tell me honestly, can you see the lean?',
      'Walk on that side of me, block the wind.',
      'It’s a design choice now. Thank you.',
      'Right. I’ll panic alone.',
    ],
    [
      'is pasting up a poster of a missing cat',
      'Grey, one white paw, answers to Admiral.',
      'Here, take one. Check under cars, would you?',
      'He outranks both of us, yes.',
      'If you see him, you’ll feel bad about this.',
    ],
    [
      'is eating lunch out of a van door',
      'Fourteen deliveries left and one sandwich.',
      'You’ve cheered me up more than the sandwich.',
      'The sandwich is also late.',
      'Fair. I’m not much company.',
    ],
    [
      'is practising a speech under their breath',
      'Best man. Tomorrow. Can I try the joke on you?',
      'Cut the middle bit? Yes. You’re right.',
      'So it needs a better joke. Noted.',
      'That is how the room will react, isn’t it.',
    ],
    [
      'is locked out, looking up at a window',
      'Do I look like someone who could climb that?',
      'My neighbour has a key. I just hate asking.',
      'Correct. I do not.',
      'Then I live here now, on the step.',
    ],
    [
      'is haggling hard for a lamp',
      'He wants double what it’s worth. Back me up.',
      'You see? My friend here agrees.',
      'Fine, buy it yourself, you comedian.',
      'Traitor.',
    ],
    [
      'is walking a dog that will not walk',
      'He has decided this is where he lives.',
      'Call him. He likes strangers more than me.',
      'We’re both paying rent on this pavement.',
      'Enjoy your working legs, then.',
    ],
    [
      'is sitting on a box of office things',
      'Twelve years. One box. Funny, isn’t it.',
      'Thank you. I didn’t know I needed to say it.',
      'The stapler is mine now. That’s justice.',
      'No, fair enough. Everyone’s busy.',
    ],
    [
      'is filming a pigeon with total focus',
      'Quiet. He is about to steal that whole bun.',
      'You get it. Nobody at home gets it.',
      'He’ll have an agent by Friday.',
      'Your noise. My footage. Ruined.',
    ],
  ],
  old: [
    [
      'is feeding crumbs to sparrows',
      'That little one always arrives last.',
      'Sit. You look like you rush everywhere.',
      'Yes, he takes after my late husband.',
      'Go on. The birds have time for me.',
    ],
    [
      'is doing a crossword in ink',
      'Seven letters, “to start again”.',
      'Restart. Of course. You’re useful.',
      'That is eleven letters and very rude.',
      'Then I shall be here until spring.',
    ],
    [
      'is looking at an old photograph',
      'That building used to be a cinema.',
      'I had my first kiss in row F. There, now you know.',
      'No, I am not older than the cinema.',
      'Nobody wants to hear about rows of seats. Quite.',
    ],
    [
      'is pulling a trolley up the kerb',
      'These kerbs get taller every year.',
      'Bless you. Careful, the eggs are on top.',
      'If I fly off, keep the shopping.',
      'I managed Everest this morning. I’ll manage.',
    ],
  ],
};
/* nobody hears the same line twice until the whole set has gone round */
function stPick(k) {
  const x = X(),
    seen = x.street || (x.street = {}),
    used = seen[k] || (seen[k] = []);
  if (used.length >= ST[k].length) used.splice(0, used.length - 1);
  const i = pick(ST[k].map((_, i) => i).filter(i => !used.includes(i)));
  used.push(i);
  return ST[k][i];
}
const ST_SAY = {
  baby: [
    ['Smile at them', 2],
    ['Reach for them', 0],
    ['Cry', -2],
  ],
  little: [
    ['Say hi', 2],
    ['Pull a funny face', 0],
    ['Hide', -2],
  ],
  kid: [
    ['Say hi', 2],
    ['Crack a joke', 0],
    ['Walk away', -2],
  ],
  teen: [
    ['Be friendly', 2],
    ['Crack a joke', 0],
    ['Brush them off', -2],
  ],
};
const stSay = () => ST_SAY[stage(age())] || ST_SAY.teen;

/* who is around depends on who you are */
crowdRoll = function () {
  const a = age(),
    c = C(S.loc),
    me = stage(a),
    out = [],
    mix =
      me === 'baby'
        ? ['toBaby', 'toBaby', 'toBaby', 'baby']
        : me === 'little' || me === 'kid'
          ? [me, me, me, 'toKid']
          : me === 'teen'
            ? ['teen', 'teen', 'teen', 'toKid']
            : ['adult', 'adult', 'adult', 'old'];
  for (const k of mix) {
    const g = pick(['m', 'f']),
      years =
        k === 'baby'
          ? between(0, 2)
          : k === 'toBaby' || k === 'toKid'
            ? between(22, 70)
            : k === 'adult'
              ? between(19, 64)
              : k === 'old'
                ? between(65, 88)
                : clamp(a + between(-1, 1), ...(k === 'little' ? [3, 5] : k === 'kid' ? [6, 12] : [13, 17])),
      e = stPick(k);
    out.push({
      g,
      age: years,
      k,
      name: makeName(c.nm, g).first,
      lk: lookRandom(g),
      doing: e[0],
      line: e[1],
      re: e.slice(2),
      done: 0,
    });
  }
  X().crowd = { t: S.t, v: 2, l: out };
};
const stCrowd = () => {
  const c = X().crowd;
  /* a list saved by an older version is thrown away, not shown */
  if (!c || c.t !== S.t || c.v !== 2) crowdRoll();
  return X().crowd;
};
crowdCard = function () {
  return `<div class="card"><h3>Around you</h3>${
    stCrowd()
      .l.map((p, i) =>
        p.done
          ? ''
          : `<button class="btn who" data-a="crowd" data-p="${i}">${avatarHTML({ look: p.lk, age: p.age, g: p.g }, 40)}<span><b>${esc(p.name)}</b><small>${esc(p.doing)}</small></span></button>`,
      )
      .join('') || '<div class="mut sm">Everyone has gone about their day.</div>'
  }</div>`;
};
crowdSheet = function (i, said) {
  const p = stCrowd().l[i];
  if (!p) return;
  const bub = (t, me) => bubbleHTML({ t, en: t, lang: 'en' }, me);
  sheet(
    `<div class="c">${avatarHTML({ look: p.lk, age: p.age, g: p.g }, 96)}</div><h2 class="c">${esc(p.name)}</h2><p class="c mut sm">${esc(p.name)} ${esc(p.doing)}.</p>${bub(p.line)}${
      said
        ? `<p class="c sm mut">You ${esc(said[0].toLowerCase())}.</p>` +
          bub(said[1]) +
          (p.age >= 6 && age() >= 6 && stage(p.age) === stage(age()) && !p.kept
            ? btn('crowdKeep', i + '', 'Keep in touch', 'adds them to your people')
            : '')
        : stSay()
            .map((s, k) => btn('crowdSay', i + '|' + k, s[0]))
            .join('')
    }${btn('closeSheet', '', said ? 'Done' : 'Leave them to it')}`,
  );
};
ACT.crowdSay = v => {
  const [i, k] = v.split('|').map(Number),
    p = stCrowd().l[i],
    s = stSay()[k];
  if (!p || !s || p.done) return;
  p.done = 1;
  p.warm = s[1];
  fx(s[1] > 0 ? { hap: 1 } : s[1] < 0 ? { pub: -0.5 } : { C: 0.3 });
  /* the very young answer with their whole body, not a speech */
  const wordless = p.k === 'baby' ? ['*grins back*', '*grabs your sleeve*', '*looks startled, then cries too*'] : null,
    toBaby = p.k === 'toBaby' ? ['Oh, that smile! You win.', 'You want up? Up you come.', 'There, there. I have got you.'] : null,
    reply = wordless ? wordless[k] : toBaby ? toBaby[k] : p.re[k];
  save();
  crowdSheet(i, [s[0], reply]);
};

/* ---------- your own people: a baby (you, or them) cannot hold a conversation ---------- */
const ST_BABY = {
  'Make a silly face': ['laughs so hard they get hiccups', 5, 3],
  'Hold them': ['grabs your collar and settles', 4, 4],
  'Talk softly': ['watches your mouth as if it were the best thing on earth', 3, 2],
};
function babySheet(n, res) {
  sheet(
    `<div class="c">${avatarHTML(n, 130)}<h2>${esc(n.first)}</h2><div class="mut sm">${esc(n.role)} · ${n.age}</div></div><p class="c sm">${esc(n.first)} is too little for words.</p>${res ? `<div class="card sm">${esc(res)}</div>` : ''}${Object.keys(
      ST_BABY,
    )
      .map(k => btn('babyDo', n.id + '|' + k, k))
      .join('')}${btn('closeSheet', '', 'Close')}`,
  );
}
ACT.babyDo = v => {
  const [id, k] = v.split('|'),
    n = S.ppl[id],
    r = n && ST_BABY[k];
  if (!r) return;
  if (n.babyAt !== S.t) {
    n.babyAt = S.t;
    n.bond = clamp(n.bond + r[2], -100, 100);
    fx({ hap: r[1] / 2 });
    save();
  }
  babySheet(n, `${n.first} ${r[0]}.`);
};
const stChatBase = ACT.chat;
ACT.chat = id => {
  const n = S.ppl[id];
  if (!n || !n.alive || n.pr || away(n)) return stChatBase(id);
  /* you are the baby: people coo at you, nothing else */
  if (age() < 3) return n.age < 3 ? babySheet(n) : chatSheet(n, [npcLine(n, stPick('coo'))], '');
  return n.age < 3 ? babySheet(n) : stChatBase(id);
};

/* ---------- named people are in the middle of something of their own ---------- */
Object.assign(ST, {
  coo: [
    'Who’s a little sleepyhead?',
    'There you are. I missed that face.',
    'Come here, you. Up we go.',
    'Did you just smile at me? Do it again.',
    'Ten tiny fingers. All present.',
    'Shh, shh. I’ve got you.',
    'You smell like milk and trouble.',
    'Say “ba”. No? Maybe tomorrow.',
  ],
  d_little: [
    'is building a tower out of cups',
    'is wearing a blanket as a cape',
    'is hunting under the bed for a lost sock',
    'is feeding a toy pretend porridge',
    'is drawing on the back of an envelope',
    'is jumping off the bottom step again and again',
  ],
  d_kid: [
    'is gluing something that does not want to be glued',
    'is reading under the table',
    'is sorting bottle caps',
    'is practising a whistle that only hisses',
    'is making a fort out of chairs',
    'is watching ants carry a crumb',
    'is arguing the rules of a game with nobody',
  ],
  d_teen: [
    'is lying on the floor with one earphone in',
    'is trying on three jackets in a row',
    'is eating cereal straight from the box',
    'is typing, deleting, typing',
    'is sketching in the margin of homework',
    'is pretending to tidy',
  ],
  d_adult: [
    'is halfway through washing up',
    'is frowning at a pile of receipts',
    'is fixing a drawer that sticks',
    'is on hold, phone on the table',
    'is repotting a sad plant',
    'is cooking something that smells of garlic',
    'is looking for keys that are in plain sight',
    'is folding one shirt very slowly',
  ],
  d_old: [
    'is shelling peas into a bowl',
    'is napping with the radio on',
    'is mending a button under a lamp',
    'is pruning the same bush as yesterday',
    'is reading the paper with a magnifying glass',
    'is writing a shopping list in capitals',
  ],
  l_little: [
    'Look what I made!',
    'I’m not tired. My eyes are.',
    'Can you be the dog?',
    'I saw a big bird. Bigger than a house.',
    'Why is the moon following us?',
    'I want the red cup. The RED one.',
  ],
  l_kid: [
    'Want to hear a secret about a frog?',
    'I can nearly whistle. Listen. Nearly.',
    'Nobody is allowed in the fort without a biscuit.',
    'Did you know octopuses have three hearts?',
    'Someone took my good pencil and I have suspects.',
    'If you had to be an animal, which one? I already picked.',
    'I made up a game. The rules change.',
  ],
  l_teen: [
    'Do not ask how the test went.',
    'I found a song. You have to hear it all the way through.',
    'Everyone has plans this weekend except, apparently, me.',
    'I’m thinking of cutting my own hair. Talk me out of it.',
    'I stayed up way too late for no reason.',
    'There’s someone I might like. Might. Drop it.',
  ],
  l_adult: [
    'I bought a lemon tree. I do not know how to keep one alive.',
    'Do you ever open the fridge just to think?',
    'I slept badly and then blamed the pillow.',
    'I’ve started walking in the evenings. Ten minutes. Don’t laugh.',
    'Somebody on my street is learning the trumpet.',
    'I keep meaning to call people and then it is midnight.',
    'I tried a new recipe. We will not be discussing it.',
    'I found an old ticket in my coat and lost an hour to it.',
  ],
  l_old: [
    'The tomatoes have finally decided to be red.',
    'I counted the birds this morning. One is missing.',
    'Your generation folds towels strangely.',
    'I remembered a song from when I was twenty and now it will not leave.',
    'My knees forecast rain. They are usually right.',
    'Sit a moment. The kettle is slow but it gets there.',
  ],
  l_tochild: [
    'Have you had something to eat?',
    'You’ve grown. Stop it at once.',
    'Show me what you’ve been making.',
    'Shoes off first, then tell me everything.',
    'I saved you the corner piece.',
    'Did you drink any water today, or only juice?',
    'Help me with this and you may choose the song.',
  ],
  about: [
    'I keep thinking about {t}.',
    'Most of my week has been {t}.',
    'If I seem far away, it’s {t}.',
    '{T}. That’s where my head is.',
    'I was going to act normal about {t}. I can’t.',
  ],
  work: [
    'Work as a {j} is fine until somebody says “quick question”.',
    'A {j} sees some strange things. Today was a mild one.',
    'I was a {j} all day and now I am a chair.',
    'Someone at work called me the best {j} they know. I suspect they want something.',
  ],
});
function ownNow(n) {
  if (n.now && n.now.t === S.t) return n.now;
  const s = stage(n.age),
    h = n.hist?.at(-1);
  let line;
  if (age() < 13 && n.age >= 18) line = stPick('l_tochild');
  else if (n.age >= 13 && h && S.t - h.t < 24 && chance(0.6))
    line = stPick('about').replace('{t}', h.topic).replace('{T}', cap(h.topic));
  else if (n.job && n.age >= 18 && n.age < 65 && chance(0.35)) line = stPick('work').replaceAll('{j}', n.job);
  else line = stPick('l_' + s);
  return (n.now = { t: S.t, doing: stPick('d_' + s), line });
}
const stOwnBase = ACT.chat;
ACT.chat = id => {
  stOwnBase(id);
  const n = S.ppl[id];
  if (!n || !n.alive || n.pr || away(n) || age() < 3 || n.age < 3) return;
  const w = ownNow(n);
  $('#sheetRoot .sheet h2')
    ?.closest('.c')
    ?.insertAdjacentHTML('afterend', `<p class="c sm mut own-now">${esc(n.first)} ${esc(w.doing)}.</p>${npcLine(n, w.line)}`);
  save();
};
/* nobody unloads adult troubles on a child */
const stOpenBase = npceOpener;
npceOpener = (p, deed) =>
  !deed && p.kind === 'npc' && age() < 13 ? stPick(p.who.age >= 18 ? 'l_tochild' : 'l_' + stage(p.who.age)) : stOpenBase(p, deed);
