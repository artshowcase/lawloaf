/* ===== banter: people talk to you, have opinions about you, react to your life, and the swipe deck ===== */
/* one conversation per row: what they say | your answer>their comeback (x3: warm, plain, rude) */
const rows = s =>
  s
    .trim()
    .split('\n')
    .map(l => l.split(/[|~]/));
const BANTER = {
  friend: rows(`
{me}, I ate your leftovers. I want you to hear it from me and not from the empty box.|I forgive you>Good, because I also ate tomorrow's.~That had my name on it>It did. It was delicious too.~You animal>Yes. A fed animal.
Be honest. Do I look like someone who could fight a goose?|With training, yes>Thank you. Finally, someone who believes in me.~Which goose?>You know the fucking goose.~You'd lose to a duckling>Wow. It was one duckling and it had friends.
I told my date I'm a lawyer. I need you to teach me law in eleven minutes.|Say "objection" a lot>Brilliant. I'll object to the appetizers.~That's a terrible idea>Too late, she has a parking ticket.~You can't even spell law>L, A... okay shit, point taken.
I've been doing this new thing where I wake up early.|Proud of you!>It was once. I want a medal.~How early?>Noon. But an early noon.~Liar>You don't know my life. Okay you do. Damn.
If I go to jail, would you defend me for free?|Always>I knew it. So anyway, hypothetically, what's arson?~Depends what you did>Nothing yet. That's the beauty of planning.~I'd testify against you>Judas. Judas with a briefcase.
My landlord raised the rent again. I'm thinking of becoming a ghost.|Stay with me a while>Careful, I'll never leave. I'm like mold.~Check your contract>I did. It's forty pages of "fuck you".~Ghosts pay rent too>Is nothing sacred?
I wrote a poem about you. It's mostly about how you owe me twelve dollars.|Read it to me>"Oh {me}, so fair, so cheap." That's it. That's the poem.~Here's your twelve>Now the poem has no ending.~It was eleven>There's interest, you absolute weasel.
I joined a gym. I've been twice. Once to sign up, once to cry.|I'll go with you>Great, now we can both cry. Buddy system.~Did you lift anything?>My spirits. Briefly.~Cancel it>They won't let me. It's a blood contract.
Quick question. How illegal is it to keep a raccoon that already thinks he's family?|Ask what his name is>Gerald. He has opinions about the news.~Very illegal>Then nobody tell Gerald.~You two deserve each other>That's the nicest thing you've said all year.
I just sneezed on my boss. Directly. Open mouth. Eye contact.|You'll survive this>Will I? He made a noise like a kicked accordion.~Did you apologize?>I said "bless you". To HIM.~Update your résumé>Yeah. Oh fuck, yeah.
You've been weird lately. Are you busy, or did you finally get boring?|Busy. I miss you>Gross. I miss you too. Never repeat it.~Just work>Work. The hobby of people with no hobbies.~Boring, and loving it>Then I'm staging an intervention with a karaoke machine.
I put all my savings into a cheese of the month club. No regrets. Some regrets.|Can I come over?>You're only here for the brie. I respect it.~How much?>Don't make me say numbers out loud.~You're an idiot>A lactose-intolerant idiot, actually.`),
  stranger: rows(`
Sorry, are you {me}? My cousin says you once won an argument with a vending machine.|It had it coming>A hero. An actual hero.~That was settled out of court>Holy shit, it's true.~Back off>The machine was right about you.
Excuse me, you look like someone who knows where the bathroom is.|Down the hall, left>You've saved a life and a pair of trousers.~I don't work here>Nobody does. I've checked.~Figure it out>I am figuring it out. It's figuring out right now.
Hi! I'm collecting signatures to make Mondays illegal.|Where do I sign?>Here. And here. And your soul, there.~Is that enforceable?>Don't lawyer my dream.~Get a life>I had one. It was mostly Mondays.
Hold my sandwich. Don't ask. Just hold it like it matters.|With my life>I knew you were the one. Guard the pickle.~Why?>A seagull and I have history.~Eat your own sandwich>You've doomed us both, and the pickle.
Do you believe in love at first sight, or should I walk past again?|Walk past again>*walks past, trips over a bin* ...Nailed it.~Neither>Fair. Third time's a restraining order.~Please keep walking>Rejected by a stranger. New record before lunch.
You dropped this. It's your dignity. Kidding, it's a receipt.|Thank you anyway>Two hundred bucks of instant noodles? Are you okay?~Keep it>A memento. I'll frame it.~Mind your business>Your business is forty packs of noodles.`),
  work: rows(`
The printer is jammed and I have threatened it in three languages.|Let me help>Bless you. Approach slowly, it can smell fear.~Did you try off and on?>I tried off. I want it to stay off. Forever.~Skill issue>Say that to the toner on my shirt, you prick.
Someone microwaved fish. I'm not accusing you. I'm just looking at you very hard.|It wasn't me>That's exactly what a fish person would say.~Open a window>The window filed for transfer.~It was delicious>Monster. There are children in accounting.
The boss said "quick meeting". I've packed a lunch and written a will.|Split the lunch?>Partners in survival. You get the crusts.~Just go in>Last man who just went in came out with three projects.~Your funeral>Yes, and you're invited. Bring snacks.
I replied all. To everyone. With "this guy is such a tool."|We can fix this>Can we? The tool replied "noted".~Who did you mean?>The tool. THE tool. Oh god.~Start packing>Don't. Oh shit. Oh shit shit shit.
I've been nodding through this whole case for a week. What is it about?|I'll brief you>You're a saint. Use small words and snacks.~Read the file>There are SIX files. They're breeding.~No idea either>We're both fucked, then. Lovely.
Client says he's innocent. He said it while wearing the stolen watch.|Ask him to take it off>He says it's "evidence he's very fond of".~That's bad>It's chiming. It's chiming in the meeting.~Bill him extra>I like how your rotten little brain works.
I brought donuts. There are twelve of us and nine donuts. Choose your alliances.|You take mine>Don't be nice to me, I'll cry into the glaze.~Cut them up>A diplomat. Disgusting.~All nine are mine>This means war, {me}. Sticky war.
HR says I can't call meetings "hostage situations" anymore.|Call them retreats>A retreat I can't retreat from. Poetry.~They have a point>Whose payroll are you on?~Grow up>I tried. HR didn't approve the leave.`),
  rival: rows(`
Oh look, it's {me}. I was just telling everyone how brave your haircut is.|Thank you, truly>Stop being gracious, it ruins my afternoon.~Yours is worse>Mine is a choice. Yours is a cry for help.~Kiss my ass>I'd need a wider schedule.
I've beaten you in my dreams fourteen times.|Glad I'm in your dreams>Don't you dare make it weird.~And in real life?>We don't talk about real life.~Get therapy>I am. We talk about your stupid face.
My new office has a window. Yours has a smell.|Congratulations>...You're supposed to be upset, you freak.~It has character>It has mice.~Your window faces a dumpster>It's a VERY prestigious dumpster.
I hear you're good. I also hear the earth is flat. People say things.|Come watch me work>I would, but I hate disappointment.~Ask your last client>He's fine. Ish. He's appealing.~Say it in court>Oh, I will. In a new suit, too.
Let's be civil. For instance, I civilly think you're a dickhead.|Likewise, friend>See, we can have nice things.~Noted>Put it in writing. Frame it.~Takes one to know one>Devastating. Did you pass the bar with that?
I'd shake your hand but I just washed mine.|Elbow bump?>...Fine. That was almost charming. Vomit.~Smart>Don't compliment me, it's confusing.~With what, tears?>Yes. Yours. I saved them.
Someone keyed my car. I'm not saying it was you. I'm spelling it with my eyebrows.|I'm sorry that happened>Stop it. Sincerity is cheating.~I have an alibi>Of course you have one ready, you snake.~They should've done both sides>OH you son of a bitch.`),
  family: rows(`
{me}, your aunt asked when you're getting married. I told her you're married to your inbox.|Very funny>I have been workshopping it since Tuesday.~Tell her soon>Don't give that woman hope, she'll buy a hat.~Tell her to butt out>You tell her. I want to live.
I learned to send voice messages. There are forty-six waiting for you.|I'll listen to all>Number twelve is just me chewing. Skip it.~What are they about?>Mostly the neighbor's hedge. It's a crime.~I deleted them>The hedge saga! Gone! My own child!
I'm not saying you're my least favorite. I'm saying there's a chart.|I'll bring food>You've shot up two places.~Where am I?>Below the dog, above your cousin.~Burn the chart>I have copies. I'm not an amateur.
Eat. You look like a hanger wearing a blazer.|Only if you sit too>Fine. Three helpings, both of us.~I ate>A vending machine is not a chef.~Stop nagging>I will stop when I'm dead, and I'll nag from there.
I told the whole street you're a big shot. So act like one when you take out my trash.|It's an honor>Distinguished. The bin has never felt so represented.~I'm busy>Too busy for bins. They've changed, neighbors. Changed.~Take it yourself>With THIS back? The back I broke raising you?
I found your old school report. "Talks back. Will either be a lawyer or a criminal."|Why not both?>Don't you dare. ...Is the money good?~They were right>About the talking. God, the talking.~Shred that>It's laminated, sweetheart.
The wifi is broken and you went to school, so fix it.|Let me look>You unplugged it and plugged it in? Genius. Worth every cent.~I studied law>Then sue it.~Call someone>I did. I called YOU.
I've been thinking about my funeral. I want doves. Aggressive ones.|You're not going anywhere>Aw. Still, book the doves.~How aggressive?>Your uncle should leave bleeding.~Do it cheap>Pigeons it is. You tight little shit.`),
  partner: rows(`
You said "five more minutes" two hours ago. The dinner has developed a skin.|I'm so sorry>You're lucky you're cute. Reheat it yourself.~Work ran over>Did it run over your phone too?~It's just food>Just FOOD? Sleep with the casserole, then.
Do you love me, or do you love that I kill spiders?|You, mostly>Mostly is carrying a lot of weight there.~Both>Honest. Disgusting. I'll allow it.~Spiders, obviously>Then the next one goes in your shoe.
I bought a plant. His name is Kevin. He's our son now.|Hello, Kevin>He likes you. He's photosynthesizing about it.~Can he pay rent?>He pays in oxygen, you cheap bastard.~He'll be dead by Friday>Take that back in front of the child.
You talk in your sleep. Last night you cross-examined a pancake.|Did I win?>The pancake broke down and confessed. Beautiful work.~What did it do?>Allegedly flipped without consent.~You snore>I purr. Loudly. Legally.
I told your friends the story. THE story. With the pants.|I love your stories>Good, I'm telling your family next.~You promised>I promised not to tell it badly.~You're the worst>And you married, dated, or tolerated me. Skill issue.
We need to talk. Relax, it's about the thermostat. It's still serious.|Whatever you want>That's the correct answer. Marry that answer.~Twenty-two degrees>Twenty-two? Who are you, the sun?~Don't touch it>I've already touched it. I touched it twice.
If I turned into a worm, would you still love me?|I'd build you a tiny house>With a tiny porch. Okay, you pass.~What kind of worm?>That you need to ASK.~I'd go fishing>Wow. Wow. Couch. Now.
Tell me I look good. No lawyer words. No "allegedly".|You look incredible>Again. Slower. Good.~You look fine>FINE? I spent an hour on fine?~Allegedly good>You smug little shit. Come here.`),
  teen: rows(`
{me}, I told everyone I know karate. Someone wants to see it. It's Friday.|I'll be your sensei>We train at lunch. Bring snacks, sensei.~Say you hurt your knee>Genius. Which knee do ninjas hurt?~You're doomed>Yeah. Crap. Yeah.
My mom found the report card. I'm speaking to you from the afterlife.|Come hide at mine>You're a real one. I'll be under the bed.~Was it that bad?>Let's say I got a letter that isn't in the alphabet.~Rest in peace>Delete my search history, you jerk.
I waved back at someone who wasn't waving at me. I have to move schools.|Happens to everyone>Has it? Twice? With both hands?~Who was it?>THE person. Of course it was THE person.~Embarrassing>Thank you, professor obvious.
We have a group project and you're the only one who's alive.|I've got you>I'll do the cover page. A powerful cover page.~Split it half>Fine, but I want the half with pictures.~Do it yourself>I'd rather eat the project.
Be honest, is this a pimple or a second head?|Barely visible>You're lying and I love you for it.~Small pimple>Its name is Gary and he's thriving.~It waved at me>I'm never leaving this bathroom.
I'm starting a band. You're on triangle.|I'll practice daily>That's the commitment we need. Ding.~Can I sing?>I've heard you. Triangle.~That's stupid>Stupid sells. Ask anyone famous.
The teacher just called me "sir". I'm aging. Help.|Yes, sir>Don't you start.~You have a chin hair>ONE. It's a pioneer.~You look fifty>I feel fifty. My back made a noise.
I ate the hot chili on a dare and now I can see colors that don't exist.|Drink this milk>Hero. Marry the milk for me.~Who dared you?>Me. I dared me. Big mistake.~Film it>You're evil. Get my good side.`),
  kid: rows(`
{me}, I licked the flagpole to see what it tastes like. It tastes like flag.|Are you okay?>My tongue is a little bit sorry.~What flavor?>Metal and regret.~Ew!>You're ew. You're ew forever.
I have a rock. He's my pet. He knows one trick.|Show me!>Watch. ...That was it. He's very good at it.~What's his name?>Professor Pebbles.~It's just a rock>He can HEAR you.
If you give me your cookie, you can be my second best friend.|Here you go>You're first best now. Tell no one.~Who's first?>My rock. Sorry. He was here before.~No way>Then you're eleventh. There are only ten of us.
I told a secret to the class hamster and now he looks at me funny.|He won't tell>He better not. He knows what I did.~What secret?>You're not a hamster.~He'll snitch>Oh no. Oh no no no.
Did you know grown-ups don't know everything? I asked one about worms and he just left.|Let's find out ourselves>Worm detectives! I get the hat.~Ask a librarian>She left too.~You ask weird things>Weird is where the worms are.
I can burp the whole alphabet. Well, up to C.|Teach me!>Step one: drink too much juice.~Show me>A... B... BLEH. That was extra.~Gross>Gross is my middle name. It isn't. It's Marie.`),
};
/* loud people who walk up out of nowhere: name|gender|role, then the same shape */
const CAST = rows(`
Julien|m|Barista|I spelled your name wrong on purpose. It builds character. Yours, not mine.|I love it, thanks>Don't be nice, "Grubb". I'm not ready.~It's two syllables>And I got neither.~Learn to read>And you learn to tip, champ.
Tita Baby|f|Neighborhood oracle|I know what you did. I don't know which one, but I know.|Sit, tell me more>Finally, respect. So the mailman, right...~Which one?>Exactly what a guilty person asks.~You know nothing>I know about the Tuesday.
Boris|m|Parking attendant|Your parking was so bad I took a photo. For my wall.|I'm honored>Top row. Next to the guy who parked on a bench.~The lines were faded>Your eyes are faded.~Move your wall>Move your car, you menace.
Mx. Dolores|f|Retired judge|I have sentenced thousands. Your outfit would've gotten life.|Any advice?>Burn it. Then burn the store.~I object>Overruled, you badly dressed child.~Nice robe>Flattery. Eight years instead of life.
Kenji|m|Conspiracy enthusiast|Pigeons are government drones. Why else would they walk like that? THINK.|I'm listening>Finally. Here's a binder. There are more binders.~They lay eggs>Battery pods. Wake up.~You need help>THEY need you to think that.
Aling Nena|f|Food stall owner|You didn't eat today. I can tell. You're walking like a lie.|Feed me, please>Good child. Two rices. No arguments.~I'm on a diet>A diet of what, stupidity?~Leave me alone>Fine, starve elegantly. Come back in an hour.
Chad|m|Life coach|Bro. BRO. Have you tried waking up at 4am and yelling at your reflection?|Teach me, bro>That's the energy. It's 90 percent yelling.~Does it work?>My neighbors moved, so something's happening.~No, bro>That's your inner coward, bro. I can hear him.
Lola Coring|f|Grandmother of someone|You're so thin. You're so fat. Which one hurts more? Pick.|Neither, Lola>Smart. Have a candy from 1987.~Thin, I guess>Liar. Eat.~That's rude>I'm eighty-four. Rude is my cardio.
Viktor|m|Ex-convict|Relax, I only did the small crimes. The medium ones were misunderstandings.|Want a second chance?>Damn. Nobody asked me that. ...Yes. Also, can I borrow twenty?~What medium ones?>A boat was involved.~I'm calling security>I am security. Rough world, huh?
Princess|f|Influencer|Omg can you move, you're ruining my candid. I've been candid for forty minutes.|I'll take the photo>From above. Higher. You're a genius and a tripod.~It's a sidewalk>It's CONTENT.~Get over yourself>Blocked. In real life. *turns her back*
Gustavo|m|Street musician|I wrote you a song. It's called "Give Me Money", it's about you.|Here's some change>A second verse! This one's about your generosity.~Is it long?>Until payment.~It's terrible>So is rent, my friend.
Dr. Patel|f|Overtired doctor|I've been awake thirty hours. Are you a patient or a hallucination?|Go to sleep, doc>That's... that's the nicest thing a hallucination ever said.~Patient>Take two of something. Call someone.~Hallucination>Great. Hold my coffee, ghost.
Mang Rudy|m|Tricycle driver|I know a shortcut. It goes through a wedding, but it's short.|Let's crash it>Grab a plate on the way through!~Is that safe?>For us, yes. For the cake, no.~Take the road>Coward fare is double.
Ingrid|f|Tax officer|Don't run. I'm off duty. ...Why did you almost run?|Just excited to see you>Nobody has ever said that. I'm keeping it.~Habit>Interesting habit. I'm writing it down.~I hate taxes>And they hate you back, sweetie.
Tommy|m|Guy who owes you nothing|Bro I have an investment. It's eggs. But FUTURE eggs.|Tell me more>So there's a chicken. Possibly. In theory.~Where's the chicken?>The chicken is phase two.~It's a scam>A scam with yolk potential.
Madam Zora|f|Fortune teller|I see... a great fortune... leaving your pocket and entering mine.|Worth every peso>Then I also see you're an easy mark. Lovely aura.~Anything else?>Beware a man with a binder about pigeons.~Fraud>I foresaw that. I foresee you're a jerk.
Officer Dan|m|Bored policeman|Do you know why I stopped you? Me neither. I'm lonely.|Want to talk?>So my goldfish left me. Well. Floated.~Am I free to go?>Legally yes. Emotionally, please no.~Waste of taxes>Ouch. Ticket for being mean.
Sunny|f|Very happy stranger|Hiiii! You look like you're having a terrible day! Me too! Isn't it great?|It is now>YAY! We're friends! I don't take no!~What happened to you?>Fired, dumped, pooped on by a bird. Blessed!~Too loud>I'M USING MY INSIDE SCREAM.`);
/* rough talk is for grown-ups talking to grown-ups */
const banterPool = n => {
  const a = Math.min(age(), n.age);
  if (a < 13) return 'kid';
  if (a < 18) return 'teen';
  if (n.id === S.spouse || n.rel === 'dating' || n.rel === 'spouse') return 'partner';
  if (n.cat === 'parent' || n.cat === 'family') return 'family';
  if (n.cat === 'rival') return 'rival';
  if (n.cat === 'work' || n.cat === 'staff') return 'work';
  return n.cat === 'friend' ? 'friend' : 'stranger';
};
const banterRow = k => (k[0] === '#' ? CAST[+k.slice(1)].slice(3) : BANTER[k.split(':')[0]][+k.split(':')[1]]);
/* no repeats until a pool has been used up */
function pickBanter(pool) {
  const seen = (S.flags.bx = S.flags.bx || {}),
    all = BANTER[pool].map((_, i) => i);
  let left = all.filter(i => !(seen[pool] || []).includes(i));
  if (!left.length) {
    seen[pool] = [];
    left = all;
  }
  const i = pick(left);
  (seen[pool] = seen[pool] || []).push(i);
  return pool + ':' + i;
}
const bxSay = k => me1(banterRow(k)[0]);
const bxAns = (k, i) => me1(banterRow(k)[i + 1].split('>')[0]);
function bxDo(n, k, i) {
  const theirs = me1(banterRow(k)[i + 1].split('>')[1]),
    d = [5, 1, -5][i];
  n.bond = clamp(n.bond + d, -100, 100);
  remember(n, ['a good talk', 'a chat', 'a sharp answer'][i], d, 'talk');
  return { theirs, note: d > 0 ? 'Bond +' + d : 'Bond ' + d };
}
/* the warm answer is not always on top */
const bxOrder = () => shuffle([0, 1, 2]);
function banterBtns(n) {
  return `<div class="mt">${bxOrder()
    .map(i => btn('bx', n.id + '|' + i, esc(bxAns(n.bxk, i))))
    .join('')}</div>`;
}
ACT.bx = p => {
  const [id, i] = p.split('|'),
    n = S.ppl[id];
  if (!n || !n.bxk || n.pr) return;
  const k = n.bxk,
    mine = bxAns(k, +i),
    r = bxDo(n, k, +i);
  n.bxk = null;
  n.mood = moodOf(n);
  save();
  chatSheet(
    n,
    [npcLine(n, bxSay(k)), npcLine(n, mine, true), npcLine(n, r.theirs)],
    `${r.note}. ${esc(thinks(n))} ${btn('bxMore', n.id, 'Keep talking')}`,
  );
};
ACT.bxMore = id => {
  const n = S.ppl[id];
  if (!n || n.pr) return;
  n.bxk = pickBanter(banterPool(n));
  chatSheet(n, [npcLine(n, bxSay(n.bxk))], '', false);
  $('#sheetRoot .grid').insertAdjacentHTML('beforebegin', banterBtns(n));
};

/* ---- someone walks up to you ---- */
YEAR_HOOKS.push(a => {
  if (a >= 6 && !inside() && chance(0.7)) later('walkup', between(1, 11));
});
CQ.walkup = it => {
  if (inside()) return null;
  const pl = it.pl;
  if (!pl.k) {
    const known = liveNpcs().filter(n => !n.pr && n.age >= 6);
    if (age() >= 18 && (!known.length || chance(0.5))) {
      const c = between(0, CAST.length - 1),
        [name, g, role] = CAST[c];
      let n = Object.values(S.ppl).find(x => x.castId === c);
      if (!n) {
        n = mkNpc({ g, role, cat: 'contact', age: clamp(age() + between(-8, 25), 19, 80), bond: 10 });
        n.first = n.name = name;
        n.castId = c;
      }
      Object.assign(pl, { who: n.id, k: '#' + c });
    } else {
      if (!known.length) return null;
      const n = pick(known);
      Object.assign(pl, { who: n.id, k: pickBanter(banterPool(n)) });
    }
  }
  const n = S.ppl[pl.who];
  if (!n || !n.alive) return null;
  if (opinion(n) === 'hate' && age() >= 6) return outScene(n);
  return {
    icon: '💬',
    title: '',
    body: moodCard(n, FELT[opinion(n)], bxSay(pl.k)),
    choices: bxOrder().map(i => ({
      t: bxAns(pl.k, i),
      do: () => {
        const r = bxDo(n, pl.k, i);
        return npcLine(n, r.theirs) + `<p class="mut sm">${r.note}. ${esc(thinks(n))}</p>`;
      },
    })),
  };
};

/* ---- what they actually think of you ---- */
const THINKS = {
  hate: [
    "you're an asshole",
    "you're the reason warning labels exist",
    'your face should come with an apology',
    "you'd trip an old lady for a parking spot",
    "you're a walking HR complaint",
    'hell has a chair with your name on it',
    "you're a damp sock of a human",
    "they'd pay money to watch you step on a plug",
  ],
  dislike: [
    "you're kind of a prick",
    'you talk like a terms-and-conditions page',
    "you're full of shit, politely",
    'you peaked in a dream you once had',
    'you definitely reheat fish at work',
    'your laugh should be illegal',
    "you're exhausting in small doses",
  ],
  meh: [
    "you're fine, like airport food",
    "you're probably hiding something boring",
    'your name is on the tip of their tongue and staying there',
    "you're a solid six out of ten human",
    'you might be a spy, but a bad one',
    "you're okay until you start explaining things",
  ],
  like: [
    "you're weirdly alright",
    "you'd help hide a body, but complain the whole time",
    "you're funny, mostly by accident",
    "you're good people, don't let it go to your head",
    "you'd be great if you answered your damn messages",
  ],
  love: [
    "you're the best dumbass they know",
    "they'd take a bullet for you, a small one",
    "you're family now, sorry about it",
    'you hung the moon, slightly crooked',
    "you're their favorite bad decision",
  ],
  crush: [
    'your stupid smile is ruining their productivity',
    "you're hot and it's really inconvenient",
    "they've already named your future dog",
    "you're trouble, the fun kind",
    "they're pretending to be chill about you, badly",
  ],
  mild: {
    hate: ["you're a big meanie", "you're worse than homework", 'you smell like wet crayons'],
    dislike: ["you're kind of annoying", 'you cheat at tag', "you're a bit of a know-it-all"],
    meh: ["you're okay, probably", 'you are just some person with shoes'],
    like: ["you're pretty cool", "you're fun to sit next to"],
    love: ["you're the best ever", "you're their favorite person today"],
  },
};
function opinion(n) {
  const v = moodOf(n);
  if (v <= -30) return 'hate';
  if (v < -8) return 'dislike';
  if ((n.id === S.spouse || n.rel === 'dating') && v >= 0 && n.age >= 18 && age() >= 18) return 'crush';
  return v < 10 ? 'meh' : v < 30 ? 'like' : 'love';
}
function thinks(n) {
  const o = opinion(n),
    p = Math.min(age(), n.age) < 16 ? THINKS.mild[o] || THINKS.mild.love : THINKS[o];
  return n.first + ' thinks ' + p[Math.floor(hrand('th' + n.id + o + Math.floor(S.t / 12))() * p.length)] + '.';
}

/* ---- people react to what just happened to you ---- */
const SHOUT = {
  heist: [
    'Oh shi— fuck, fuck, you actually robbed it?!',
    "That's a LOT of money in a very guilty bag.",
    'I saw nothing. I saw nothing and I want ten percent.',
    'Are you out of your goddamn mind?',
    'Holy shit. Burn the shoes. BURN THE SHOES.',
    'You said you were going to the ATM!',
  ],
  crime: [
    'Did you just... oh, shit.',
    'I am looking at the ceiling. The ceiling is lovely.',
    'That was illegal as hell and you know it.',
    'If anyone asks, we were bowling.',
    'Jesus Christ, in broad daylight?',
    'You absolute gremlin.',
  ],
  jail: [
    'Oh fuck. Oh fuck. Who feeds your plants?',
    "Don't drop the soap, don't trust the meatloaf.",
    'I TOLD you. I told you with slides.',
    'Well, shit. Can I have your chair?',
    'Orange is going to do nothing for you.',
    "I'll visit! Monthly. Ish. Holidays.",
  ],
  married: [
    'Somebody actually said YES?',
    "Holy crap, congratulations! Who's paying for the bar?",
    'I give it forever. I bet money on forever, so don’t screw it up.',
    'Finally, someone else has to listen to you.',
    'I am not crying, you’re crying, shut up.',
  ],
  divorce: [
    'Damn. Ice cream or arson? I’m flexible.',
    'Half? HALF? Oh, that’s rough as hell.',
    'Their loss. Mostly. A bit yours. Half yours, legally.',
    'Welcome back to eating cereal over the sink.',
    'Well, shit. You want the couch or the floor?',
  ],
  bar: [
    'YOU passed? The bar? The actual one?',
    'Holy shit, a lawyer. Lock up your vending machines.',
    'I always believed in you, starting right now.',
    'Now you can be annoying for money.',
    'Hell yes! Fix my parking tickets.',
  ],
  office: [
    'Oh god, they gave you POWER.',
    'Holy shit. Remember me. Remember I lent you a pen.',
    'Do I have to stand up when you walk in? Because I won’t.',
    'The country is so fucked. Congratulations!',
    'My vote was mostly a joke and LOOK.',
  ],
  car: [
    'Is that— oh fuck off, that is not yours.',
    'That car costs more than my entire bloodline.',
    'Can I sit in it? I’ll take my shoes off. And pants. No? Shoes.',
    'Holy shit, it has doors that go UP.',
    'You’re going to crash that beautiful bastard.',
  ],
  house: [
    'A mansion? How many toilets does one ass need?',
    'Holy shit, there’s an echo. You bought an echo.',
    'I’m moving in. This is not a request.',
    'Damn, even your doorbell sounds rich.',
  ],
  rich: [
    'A millionaire?! Remember me, your dearest, poorest friend.',
    'Holy shit. So about that twelve dollars.',
    'Money changed you. It made you so much better looking.',
    'I always liked you. Always. Ignore the records.',
  ],
  loss: [
    'Ooof. That judge ate you alive.',
    'Damn. Even I felt that, and I wasn’t listening.',
    'You objected to your own witness, you beautiful idiot.',
    'Well, that was a shit show.',
  ],
  win: [
    'Hell yeah! Destroyed them!',
    'Did you see his face? Fucking priceless.',
    'Objection: too good. Sustained.',
    'Okay, hotshot, don’t let it go to your already huge head.',
  ],
  baby: [
    'A whole new person who’ll ask you for money. Congrats!',
    'Oh shit, they let you keep it?',
    'It’s got your nose. Poor thing.',
    'You? A parent? Hide the scissors.',
  ],
};
const snapLife = () => ({
  heist: X().heists || 0,
  crime: n0('crimes'),
  jail: inside() ? 1 : 0,
  married: S.spouse ? 1 : 0,
  divorce: n0('divorces'),
  bar: S.flags.barPassed ? 1 : 0,
  office: (S.rank || 0) + (S.pres ? 9 : 0),
  car: owned(e => e.k === 'h'),
  house: inCat('Mansions'),
  rich: S.cash >= 1e6 ? 1 : 0,
  loss: n0('losses'),
  win: n0('wins'),
  baby: folk(n => n.role === 'Child'),
});
let LAST_LIFE = null,
  LAST_ID = '';
function reactCheck() {
  if (!S || S.ended) return (LAST_LIFE = null);
  const now = snapLife(),
    was = LAST_ID === S.name + S.y0 ? LAST_LIFE : null;
  LAST_LIFE = now;
  LAST_ID = S.name + S.y0;
  if (!was || age() < 18) return;
  const k = Object.keys(SHOUT).find(k => now[k] > was[k]);
  if (k) shout(k);
}
function shout(k) {
  const who = pick(liveNpcs().filter(n => !n.pr && n.age >= 18));
  if (!who) return;
  const line = pick(SHOUT[k]),
    e = document.createElement('div');
  e.className = 'toast shout';
  e.innerHTML = `${avatarHTML(who, 40)}<span><b>${esc(who.first)}</b>${esc(line)}</span>`;
  $('#toastRoot').appendChild(e);
  setTimeout(() => e.remove(), 5000);
  logAdd(`${who.first}: “${line}”`, '');
}
MONTH_HOOKS.push(reactCheck);
/* before the click's own handler runs, so a fresh load still has a "before" picture */
document.addEventListener('click', () => S && !LAST_LIFE && reactCheck(), true);
document.addEventListener('click', reactCheck);

/* ---- swipe deck ---- */
const BIOS = [
  'Looking for someone to split fries with. Not evenly.',
  'My therapist says I should try new things. You are a thing.',
  'I have a cat. The cat decides.',
  'Fluent in sarcasm and two other useless things.',
  'If you can parallel park, marry me.',
  'Not here to play games. Except board games. I will destroy you.',
  'I still sleep with a nightlight and I am not taking questions.',
  '6 feet tall if you include my confidence.',
  'Just want someone to send raccoon videos to.',
  'I cry at commercials. Deal with it.',
  'Swipe right if you have snacks.',
  'My mom wrote this bio. She says I am a catch.',
  'Recently single. The toaster got to keep the house.',
  'Will judge your handwriting. Lovingly.',
];
/* good looks are rare: 55% under 40, 32% to 69, 10% to 84, 3% above */
function rollLooks(r = Math.random()) {
  return r < 0.55 ? between(8, 39) : r < 0.87 ? between(40, 69) : r < 0.97 ? between(70, 84) : between(85, 100);
}
/* the better they look next to you, the harder the match */
function matchOdds(lk) {
  const p = clamp(0.7 + (S.looks - lk) / 80 + tl() * 0.08, 0.03, 0.95);
  return lk >= 85 ? Math.min(p, 0.25 + tl() * 0.05) : p;
}
const difficulty = p => (p >= 0.7 ? 'Easy' : p >= 0.4 ? 'Medium' : p >= 0.18 ? 'Hard' : 'Brutal');
function newCard() {
  const g = deck().want || (chance(0.5) ? 'm' : 'f');
  return {
    g,
    name: makeName(C(S.loc).nm, g).full,
    age: clamp(age() + between(-6, 6), 18, 90),
    looks: rollLooks(),
    job: pick(['Designer', 'Nurse', 'Engineer', 'Chef', 'Teacher', 'Photographer', 'Barista', 'Vet', 'DJ', 'Accountant']),
    bio: pick(BIOS),
    lk: lookRandom(g),
  };
}
const deck = () => (S.flags.deck = S.flags.deck || { left: 0, card: null });
const WANT = [
  ['f', 'Women'],
  ['m', 'Men'],
  ['', 'Everyone'],
];
/* swapping out a card that no longer fits uses it up, so the filter cannot be used to reroll */
ACT.want = g => {
  const d = deck();
  d.want = g;
  if (d.card && g && d.card.g !== g) {
    d.left--;
    d.card = d.left > 0 ? newCard() : null;
  }
  save();
  deckSheet();
};
function deckSheet(note) {
  const d = deck(),
    c = d.card;
  if (!c) return sheet(`<h2>Dating app</h2><p>${esc(note || '')}</p><p class="mut">No more people for now.</p>`);
  const p = matchOdds(c.looks);
  sheet(`<h2>Dating app</h2><div class="sm mut" aria-live="polite">${esc(note || 'Swipe right to chat, left to skip.')} · ${d.left} left</div>
  <div class="pills" role="group" aria-label="Show me">${WANT.map(([k, l]) => `<button class="${(d.want || '') === k ? 'on' : ''}" aria-pressed="${(d.want || '') === k}" data-a="want" data-p="${k}">${l}</button>`).join('')}</div>
  <div class="swipe" tabindex="0">${avatarHTML(c, 190)}<h3>${esc(c.name)}, ${c.age}</h3><div class="sm mut">${esc(c.job)}</div>${meter(c.looks, 'Looks')}<div class="sm">Match difficulty: <b>${difficulty(p)}</b></div><p><i>“${esc(c.bio)}”</i></p></div>
  <div class="grid">${btn('swipe', '0', '✕ Skip', 'swipe left')}${btn('swipe', '1', '♥ Chat', 'swipe right', 'pri')}</div>`);
  dragCard($('#sheetRoot .swipe'));
}
function dragCard(el) {
  if (!el) return;
  let x0 = null;
  el.onpointerdown = e => {
    x0 = e.clientX;
    el.setPointerCapture(e.pointerId);
  };
  el.onpointermove = e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    el.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`;
    el.dataset.lean = dx > 40 ? 'yes' : dx < -40 ? 'no' : '';
  };
  el.onpointerup = el.onpointercancel = e => {
    if (x0 === null) return;
    const dx = e.type === 'pointerup' ? e.clientX - x0 : 0;
    x0 = null;
    el.style.transform = '';
    el.dataset.lean = '';
    if (Math.abs(dx) > 80) ACT.swipe(dx > 0 ? '1' : '0');
  };
  el.onkeydown = e => {
    if (e.key === 'ArrowRight') ACT.swipe('1');
    else if (e.key === 'ArrowLeft') ACT.swipe('0');
  };
}
ACT.lvSwipe = () => {
  if (age() < 18) return toast('Adults only');
  const d = deck();
  if (!d.card) {
    if (S.ap < 1) return toast('No action points left: age up first');
    S.ap--;
    d.left = 10;
    d.card = newCard();
    save();
  }
  deckSheet();
};
ACT.swipe = yes => {
  const d = deck(),
    c = d.card;
  if (!c || age() < 18) return;
  d.left--;
  d.card = d.left > 0 ? newCard() : null;
  const first = c.name.split(' ')[0];
  if (yes !== '1') {
    save();
    return deckSheet('Skipped ' + first + '.');
  }
  if (!chance(matchOdds(c.looks))) {
    save();
    return deckSheet(first + ' swiped left on you. Ouch.');
  }
  const n = mkNpc({ g: c.g, age: c.age, cat: 'contact', role: c.job, bond: between(20, 30) });
  Object.assign(n, { name: c.name, first, lk: c.lk, looks: c.looks, rel: 'dating' });
  logAdd('You matched with ' + n.name + '.', 'g');
  save();
  ACT.chat(n.id);
  toast('It’s a match!');
};
