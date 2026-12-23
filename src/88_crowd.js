/* ===== the street: strangers who have something to say to you ===== */
const CROWD = {
  baby: L(`Oh my goodness, look at those cheeks!
Is that baby judging me? I feel judged.
Coochie coo. No? Tough audience.
Who's a tiny little taxpayer?
That child just stole my glasses.
Smells like milk and trouble.
May I hold... okay, I'll just wave.
Look at that grip. Future boxer.
Why is it staring at my sandwich?
You dropped a sock, small sir or madam.
Boop. I have booped. I regret nothing.
That is the loudest hiccup on this street.`),
  kid: L(`Hey! You want to trade stickers or what?
Why is your shoelace doing that?
My uncle says you're going to be somebody. He says that about pigeons too.
Bet you can't jump that puddle.
I saw you pick your nose. Your secret costs one biscuit.
Tag! You're it! No take-backs!
Are you the new kid or an old kid with new hair?
I found a worm. His name is Gerald. Say hi.
You look like you know where the good swings are.
Mum said not to talk to strangers but you're small so it's fine.
Do you have homework or are you free like a bird?
The ice cream van man knows my name. Jealous?
I can burp the whole alphabet. Up to D.
Wanna be in my club? There are no rules except all of mine.
Your backpack is bigger than you.
I lost a tooth and got two coins. Business is good.`),
  teen: L(`Are you the one who argued with the teacher and won?
Nice shoes. Did they come with the attitude?
We need one more for football. You look desperate enough.
Someone wrote your initials on a desk. Spill.
Can I copy your notes? I'll copy them beautifully.
You walk like you've got an exam you forgot about.
Party Friday. Bring snacks or bring shame.
My cousin thinks you're cute. My cousin also thinks the moon is fake.
Did you see the fight behind the gym? Because I missed it.
You're always reading. What's in there, treasure?
Stop looking so calm, it's making the rest of us nervous.
I heard you want to be a lawyer. Defend me from my mum.
Lend me bus fare and I'll name my firstborn after it.
You're trending in the group chat. Not for a good reason.
We're skipping last period. You in, or are you boring?
That haircut is a decision. I respect decisions.`),
  adult: L(`Excuse me, you're standing where my whole morning used to be.
Do you know a good plumber? Or a bad one with time?
You look like someone who reads the small print.
I've been stuck behind this queue since my youth.
Nice jacket. Court today, or just pretending?
My landlord raised the rent again. Can you sue the concept of rent?
Coffee here is terrible. I keep coming back. Help me.
You dropped your receipt. You bought a lot of noodles.
My neighbour's rooster crows at 2 a.m. Is that a crime?
I swear I've seen your face on a bus advert. Was that you?
Rough week? You have the eyes of a man with emails.
If you're hiring, I can type with both thumbs.
The traffic today was designed by someone who hates joy.
Don't mind me, I'm just arguing with the parking meter.
I like how you walk, very "I have somewhere to be". Lie to me, do you?
Spare a minute? It's about pigeons. It's always about pigeons.
My ex got the dog. I got the lease. Who really won?
You've got a lawyer face. Is my cousin in trouble if he took a goat?
The bakery sold out. I have nothing left to live for until tomorrow.
Smile, it confuses the tax office.`),
  rich: L(`Is that a real watch? Can I hear it tick?
You smell expensive. Like new leather and quiet lawsuits.
I have a business idea: socks, but for chairs. Invest?
My aunt is single and very patient with rich people.
Remember me? We were best friends for four minutes in 2009.
One signature from you fixes my whole year.
I polished your car without asking. That'll be twenty.
Do rich people know what bread costs? Quick, guess.
Adopt me. I'm house-trained.
You tip well or you tip like a billionaire?
I've named my cat after your company. She scratched the logo.
Could you buy my street? The council won't fix it.`),
  fame: L(`IT'S YOU. It's actually you. Say something lawyerly!
My mum will not believe this. Stand still. Blink less.
You're shorter on television. Or taller. You're different.
Sign my arm? I've had worse on it.
I defended you in an argument with a stranger. You're welcome.
The papers said you're a genius. The other papers said the opposite.
Can you say "objection" to my husband?
I've watched your interview eleven times. You blink when you lie. Kidding.
Selfie? No? Then a blurry one while you walk away.
My daughter wants your job. Talk her out of it.`),
  pres: L(`Mister President! My road has had the same hole for three governments.
You raised bread prices. My toast is furious.
I voted for you twice. Once by accident.
Shake my hand and I'll never wash it, which my wife says is normal for me.
The hospital queue is so long I've made friends in it.
Are the aliens real? Blink twice.
My son says you're a lizard. Please settle this.
Lower taxes! Raise pensions! Also fix the moon.
I didn't vote for you, but nice hair.
You look tired. Running a country does that. So does my toddler.`),
  shady: L(`Heard you move money in interesting ways. I respect a craftsman.
Word on the corner is you're being watched.
I can get you a passport with a much better photo.
Keep your head down. That grey car has circled twice.
A friend of a friend says you never heard of me.
You want something lost? I lose things for a living.
The fishmonger sells more than fish. Just saying.
Nice night for plausible deniability.
They're asking about you at the dockside. I told them you're boring.
Careful. Somebody important is writing your name down.`),
};
const CR_SAY = [
  [
    'Be friendly',
    2,
    L(`Oh, you're alright. I was braced for worse.
Ha! I like you. Don't ruin it.
That made my whole day, and it was a low bar.
Manners? In this economy?
Right, we're friends now. I don't make the rules.
You're sweeter than you look.
Careful, keep that up and I'll invite you to things.
I'm telling my sister you're nice. She'll hate that.`),
  ],
  [
    'Crack a joke',
    0,
    L(`HA. Terrible. Do another.
I snorted. In public. You did that.
My dog would have timed that better.
That's so bad it's going in my pocket.
Stop, I have a cough and a weak chair.
You should charge for those. Very little.
I don't get it, and I love it.
Comedian now, are we?`),
  ],
  [
    'Brush them off',
    -2,
    L(`Wow. Okay. Walk on, your majesty.
I've been dismissed by better. Barely.
Rude! I'm adding you to the list.
Fine. I didn't want to talk to you either. I did.
Enjoy your important legs.
May both your socks slide down.
I hope your next queue is the slow one.
Noted. My cousin knows where you park.`),
  ],
];
const crowdPool = () => {
  const a = age();
  if (a < 3) return ['baby'];
  if (a < 13) return ['kid'];
  if (a < 18) return ['teen'];
  const p = ['adult'];
  if (tl() > 0) p.push('rich', 'rich');
  if (S.fame >= 25) p.push('fame', 'fame');
  if (S.pres) p.push('pres', 'pres', 'pres');
  if (S.rep.und >= 25) p.push('shady', 'shady');
  return p;
};
function crowdRoll() {
  const x = X(),
    c = C(S.loc),
    a = age(),
    out = [];
  for (let i = 0; i < 5; i++) {
    const g = pick(['m', 'f']),
      pool = pick(crowdPool()),
      ag = a < 18 ? clamp(a + between(-2, 2), 4, 17) : between(19, 70);
    out.push({
      g,
      age: a < 3 ? between(20, 75) : ag,
      name: makeName(c.nm, g).first,
      lk: lookRandom(g),
      line: fresh('cr_' + pool, CROWD[pool]),
      done: 0,
    });
  }
  x.crowd = { t: S.t, l: out };
}
function crowdCard() {
  const x = X();
  if (!x.crowd || x.crowd.t !== S.t) crowdRoll();
  return `<div class="card"><h3>Around you</h3>${
    x.crowd.l
      .map((p, i) =>
        p.done
          ? ''
          : `<button class="btn who" data-a="crowd" data-p="${i}">${avatarHTML({ look: p.lk, age: p.age, g: p.g }, 40)}<span><b>${esc(p.name)}</b><small>${esc(p.line)}</small></span></button>`,
      )
      .join('') || '<div class="mut sm">Everyone has said their piece.</div>'
  }</div>`;
}
function crowdSheet(i, said) {
  const p = X().crowd?.l[i];
  if (!p) return;
  sheet(
    `<div class="c">${avatarHTML({ look: p.lk, age: p.age, g: p.g }, 96)}</div><h2 class="c">${esc(p.name)}</h2>${bubbleHTML({ t: p.line, en: p.line, lang: 'en' })}${
      said
        ? bubbleHTML({ t: said[0], en: said[0], lang: 'en' }, 1) +
          bubbleHTML({ t: said[1], en: said[1], lang: 'en' }) +
          (p.age >= 4 && age() >= 6 && !p.kept ? btn('crowdKeep', i + '', 'Keep in touch', 'adds them to your people') : '')
        : CR_SAY.map((s, k) => btn('crowdSay', i + '|' + k, s[0])).join('')
    }${btn('closeSheet', '', said ? 'Walk on' : 'Ignore')}`,
  );
}
ACT.crowd = i => crowdSheet(+i);
ACT.crowdSay = v => {
  const [i, k] = v.split('|').map(Number),
    p = X().crowd?.l[i];
  if (!p || p.done) return;
  p.done = 1;
  p.warm = CR_SAY[k][1];
  if (p.warm > 0) fx({ pub: 0.5, hap: 1 });
  else if (p.warm < 0) fx({ pub: -0.5 });
  else fx({ C: 0.3 });
  save();
  crowdSheet(i, [CR_SAY[k][0] + '.', fresh('cr_say' + k, CR_SAY[k][2])]);
};
ACT.crowdKeep = i => {
  const p = X().crowd?.l[+i];
  if (!p || p.kept) return;
  p.kept = 1;
  const n = mkNpc({
    cn: S.loc,
    g: p.g,
    age: p.age,
    cat: 'contact',
    role: 'Someone from the street',
    bond: 15 + (p.warm || 0) * 6,
  });
  n.lk = p.lk;
  n.first = p.name;
  n.name = p.name + ' ' + n.name.split(' ').slice(-1)[0];
  toast(p.name + ' saved your number');
  save();
  closeSheet();
  render();
};
