/* ===== no parroting: every action is its own exchange, and angry people get their own card ===== */
/* 'what you say|what they say back', split into how it went: y = it worked, n = it did not */
const X_TALK = (() => {
  const t = s =>
    s
      .trim()
      .split('\n')
      .map(l => l.split('|'));
  return {
    cry: {
      y: t(`
Waaah!|There, there. Who hurt you? Was it gravity again?
Waaaah!|Okay, okay, you win. You always win.
*sniffles*|Those are some very professional tears.`),
    },
    hug: {
      y: t(`
*reaches up*|Oh, come here, you little barnacle.
*holds on tight*|I can't feel my arm. Worth it.
*buries face in their shoulder*|Did you just wipe your nose on me?`),
      n: t(`
*reaches up*|Not now, sweetie, my hands are full of soup.`),
    },
    play: {
      y: t(`
Goo!|Goo to you too. Riveting point.
Wanna play?|Only if I get to be the dragon.
Catch me!|My knees object, but fine.`),
      n: t(`
Wanna play?|After my nap. My nap is very long.
Play with me!|I'm playing a game called "taxes". You'd hate it.`),
    },
    talk: {
      y: t(`
So what's eating you?|My neighbor's rooster. It has no concept of morning.
Tell me something dumb.|I once waved at a mannequin and then apologized.
How's life treating you?|Like a rental. No deposit coming back.
Got any gossip?|The guy downstairs owns eleven toasters. Nobody knows why.
You look busy.|I'm pretending. It's forty percent of my job.
What did you have for lunch?|Regret, with a side of fries.
Settle this: is cereal soup?|Get out. ...No, sit down, we need to discuss this.`),
      n: t(`
So what's eating you?|You, currently.
How's life?|I was enjoying it a minute ago.
Got a second?|I've got one, and I'm saving it.`),
    },
    joke: {
      y: t(`
Why did the lawyer cross the road? Billable hours.|Ha! I hate that I laughed. Send me an invoice.
I'd tell you a court joke, but you'd object.|Booo. Again. Tell it again.
My last client was a clock. He got time.|That is so bad I'm proud of you.
I used to hate my beard. Then it grew on me.|I just snorted coffee. You owe me a shirt.`),
      n: t(`
Why did the lawyer cross the road? Billable hours.|...Is that it? Is that the whole road?
Knock knock.|No. We're not doing this.
My last client was a clock. He got time.|I'm calling someone. For your own safety.`),
    },
    favor: {
      y: t(`
I need a small thing. Very small. Barely illegal.|Define barely. ...Fine.
Can you cover for me on Friday?|You owe me a whole chicken.
Put in a good word for me?|I'll put in an okay word. Don't push it.`),
      n: t(`
I need a small thing.|And I need a yacht. Look at us, needing.
Can you cover for me?|I can't even cover my rent.
Help me out?|My horoscope specifically said not to.`),
    },
    gift: {
      y: t(`
Saw this and thought of you.|A gift? Who died? ...I love it, shut up.
It's not much.|It's more than my last three birthdays combined.
Don't make it weird, just take it.|I'm making it weird. Come here.`),
      n: t(`
Saw this and thought of you.|A scented candle. Are you saying I smell?
It's not much.|You're right. It isn't.`),
    },
    flirt: {
      y: t(`
Are you a contract? Because I want to read every clause.|Sign here, you dork.
I had a whole line ready and then you looked at me.|Smooth. Terrible. Keep going.
You're ruining my concentration.|Good. You weren't using it well.`),
      n: t(`
Are you a contract? Because I want to read every clause.|Terminated. Effective immediately.
Come here often?|I'm about to come here a lot less.
You're ruining my concentration.|Go concentrate over there.`),
    },
    bribe: {
      y: t(`
I seem to have dropped two thousand dollars.|Clumsy. I'll look after it.
Could this make the problem smaller?|What problem? I see no problem. I see a nice envelope.`),
      n: t(`
I seem to have dropped two thousand dollars.|Then pick it the fuck up before I report it.
Let's call it a consultation fee.|Let's call it a crime.`),
    },
    threat: {
      y: t(`
It'd be a shame if your secrets got loud.|Okay. Okay! Jesus. What do you want?
Think very carefully about your next word.|...Yes? Is yes a good word?`),
      n: t(`
It'd be a shame if your secrets got loud.|Loud? Bitch, I'm the speaker.
Think very carefully about your next word.|Bite. Me. That was two, so you're welcome.`),
    },
    insult: {
      y: t(`
You've got the charisma of a wet receipt.|Excuse the fuck out of me?
I've met smarter doorstops.|Then go date one, you walking parking fine.
Your whole vibe is a delayed bus.|Oh, you miserable little shit.
You peaked in a group project you didn't do.|Say that again. I dare you. My earrings are coming off.`),
    },
    ask: {
      y: t(`
Okay, spill. What's going on?|Pull up a chair, this one has a sequel.
What have I missed?|So much drama. I made notes.`),
      n: t(`
What's going on?|Nothing I'd tell a face like that.`),
    },
    intro: {
      y: t(`
Know anyone I should know?|One guy. He's weird, you'll get along.
Introduce me to your people?|Fine, but don't embarrass me. More than usual.`),
      n: t(`
Know anyone I should know?|Yes. They don't need to know you.`),
    },
    invest: {
      y: t(`
Picture this: money, but more of it.|I'm in. I understood nothing and I'm in.`),
      n: t(`
Picture this: money, but more of it.|Picture this: me, leaving.`),
    },
    loan: {
      y: t(`
Spot me until payday?|Which payday? Name the year.`),
      n: t(`
Spot me until payday?|My wallet just heard you and locked itself.`),
    },
    /* for anyone under eighteen on either side */
    kid: {
      y: t(`
Guess what?|WHAT. Tell me right now.
Wanna hear something cool?|If it's about worms, yes.
You're my favorite today.|Only today? I'll take it.`),
      n: t(`
Guess what?|I'm not guessing. Last time it was a frog.
Wanna hang out?|Nope. You know what you did.`),
    },
  };
})();
const rough = n => Math.min(age(), n.age) >= 18;
function exchange(n, k, ok) {
  const own = rough(n) || ['cry', 'hug', 'play'].includes(k),
    g = X_TALK[own ? k : 'kid'] || X_TALK.talk,
    pool = g[ok ? 'y' : 'n'] || g.y || g.n;
  const seen = (S.flags.xs = S.flags.xs || {}),
    key = (own ? k : 'kid') + ok;
  let left = pool.map((_, i) => i).filter(i => !(seen[key] || []).includes(i));
  if (!left.length) {
    seen[key] = [];
    left = pool.map((_, i) => i);
  }
  const i = pick(left);
  (seen[key] = seen[key] || []).push(i);
  return pool[i];
}

const FELT = { hate: 'outraged', dislike: 'irritated', meh: 'nosy', like: 'chatty', love: 'clingy', crush: 'flustered' };
const BLOWUP = [
  'yo, fuck you.',
  'I hope both sides of your pillow are warm.',
  'You know what? Choke on your own briefcase.',
  'Say one more thing. ONE more, you absolute clown.',
  "I've had it with your stupid fucking face.",
];
const IGNORED = [
  "Oh, we're doing silent now? Coward.",
  "Don't you walk away while I'm yelling at you!",
  'Fine! I was done anyway! I am NOT done!',
  'Wow. Ignored. By THAT.',
];
const YES = [
  '...Fine. My place. Don’t talk on the way.',
  'I hate you so much. Get your coat.',
  'This fixes nothing. Lock the door.',
];
const NO = [
  'In your dreams, and even there, no.',
  'I would rather marry a parking meter.',
  'Excuse me?! Absolutely the fuck not.',
];
const canHook = n => rough(n) && !isKin(n);
/* the card from the sketch: face, how they feel, what they blurt, then blunt choices */
const moodCard = (n, feel, said) =>
  `<div class="c">${avatarHTML(n, 180)}<h2>${esc(n.first)} felt ${feel}</h2></div>${npcLine(n, n.first + ': ' + said)}`;
function outScene(n, said) {
  const line = said || (rough(n) ? pick(BLOWUP) : 'yo, screw you.'),
    them = n.g === 'f' ? 'her' : 'him';
  const choices = [
    canHook(n) && { t: 'Kill', cls: 'warn', big: 1, do: () => killNpc(n) },
    {
      t: 'Ignore',
      do: () => {
        n.bond = clamp(n.bond - 3, -100, 100);
        return npcLine(n, rough(n) ? pick(IGNORED) : 'Hey! I was talking to you!');
      },
    },
    !rough(n) && {
      t: 'Yell back',
      do: () => {
        n.bond = clamp(n.bond - 8, -100, 100);
        return npcLine(n, 'No, YOU are!');
      },
    },
    canHook(n) && { t: 'Fuck ' + them, do: () => hookUp(n) },
  ].filter(Boolean);
  return { title: '', body: moodCard(n, 'outraged', line), choices };
}
function hookUp(n) {
  if (!canHook(n)) return '';
  if (!chance(clamp(0.2 + (S.looks - 40) / 150 + S.stats.C / 400, 0.08, 0.8))) {
    n.bond = clamp(n.bond - 6, -100, 100);
    remember(n, 'turned you down', -6);
    return npcLine(n, pick(NO));
  }
  n.bond = clamp(n.bond + 15, -100, 100);
  remember(n, 'spent the night', 10);
  fx({ hap: 8 });
  const sp = spouse();
  let caught = '';
  if (sp && sp !== n && chance(0.35)) {
    sp.bond = clamp(sp.bond - 40, -100, 100);
    remember(sp, 'found out you cheated', -30);
    caught = `<p class="bad">${esc(sp.first)} found out.</p>`;
  }
  logAdd('You and ' + n.first + ' settled it behind a closed door.', '');
  return npcLine(n, pick(YES)) + '<p class="mut sm">The door closes. Nobody mentions the broken lamp.</p>' + caught;
}
function killNpc(n) {
  if (!canHook(n) || !n.alive) return '';
  if (!chance(clamp(0.45 + S.stats.P / 250, 0.3, 0.85))) {
    n.bond = -100;
    n.fear += 20;
    remember(n, 'tried to kill you off', -60);
    fx({ H: -12, m: -10, und: 6 });
    later('reported', between(1, 3), { who: n.id }, 0.8);
    return npcLine(n, 'Holy shit! HELP! Somebody, this lunatic!') + '<p class="bad">They got away. You are hurt.</p>';
  }
  n.alive = false;
  fx({ m: -30, und: 14, hap: -8 });
  crime();
  logAdd(n.name + ' is dead, and it was you.', 'b');
  const caught = chance(0.45) ? jail(between(120, 300)) : '<p class="mut sm">Nobody saw. That you know of.</p>';
  return `<p>${esc(n.first)} will not be talking back again.</p>${caught}`;
}
/* Vi, drawn by the player's own hand */
const viNpc = () => {
  let n = Object.values(S.ppl).find(x => x.art === 'vi');
  if (!n) {
    n = mkNpc({
      g: 'm',
      role: 'Short fuse',
      cat: 'contact',
      age: clamp(age() + between(-3, 3), 19, 80),
      bond: -20,
      trait: 'proud',
    });
    Object.assign(n, { name: 'Vi', first: 'Vi', art: 'vi' });
  }
  return n;
};
YEAR_HOOKS.push(a => {
  if (a >= 18 && !inside() && chance(0.25)) later('vi', between(1, 11));
});
CQ.vi = () => {
  if (inside() || age() < 18) return null;
  const n = viNpc();
  return n.alive ? outScene(n, n.met === S.t ? 'yo, fuck you.' : '') : null;
};
