/* ===== the big pile of lines: reactions, gossip, shift situations, more things to say ===== */
const SHOUT = Object.fromEntries(
  Object.entries({
    heist: `Oh shi— fuck, fuck, you actually robbed it?!
That is a LOT of money in a very guilty bag.
I saw nothing. I saw nothing and I want ten percent.
Are you out of your goddamn mind?
Holy shit. Burn the shoes. BURN THE SHOES.
You said you were going to the ATM!
You robbed a bank in those pants? Bold.
My hands are sweating and I only watched.
If the cops ask, you were with me, crying about soup.
Why is there a dye pack in my sink?
You absolute menace. Where's my cut?
I raised an eyebrow so hard I pulled something.
Count it somewhere that isn't my couch.
You couldn't just get a second job like a normal idiot?
There's a helicopter. Is that yours? Is that FOR you?
Jesus, take a shower, you smell like crime.`,
    crime: `Did you just... oh, shit.
That was illegal as hell and you know it.
If anyone asks, we were bowling.
Jesus Christ, in broad daylight?
You absolute gremlin.
I did not see that. I have selective eyeballs.
Nope. My memory just shut for renovations.
Your mother would have a whole episode.
You're a lawyer! Allegedly!
Fantastic. Now I'm an accessory, and not the cute kind.
Put it back. Whatever it is, PUT IT BACK.
I'm going to pretend that was performance art.
You did that with your real face showing?
There goes my invitation to your sentencing.
Delete me from your phone for about a week.
Sneaky. Stupid, but sneaky.`,
    jail: `Oh fuck. Oh fuck. Who feeds your plants?
Don't drop the soap, don't trust the meatloaf.
I TOLD you. I told you with slides.
Well, shit. Can I have your chair?
Orange is going to do nothing for you.
I'll visit! Monthly. Ish. Holidays.
Write to me. Use small words, they read the letters.
Make friends with the biggest one. Compliment his calves.
I'm keeping your charger. For safety.
You're going to learn so many card games.
Cry now, not in there.
I baked a file into a cake. Kidding. I can't bake.
Your dating profile is going to need an update.
Stay strong, stay quiet, stay away from the guy named Spoon.
I'll tell people you're on a long retreat.
Bail? With what money? I had a smoothie.`,
    married: `Somebody actually said YES?
Holy crap, congratulations! Who's paying for the bar?
I give it forever. I bet money on forever, so don't screw it up.
Finally, someone else has to listen to you.
I am not crying, you're crying, shut up.
Do they know about the toenail thing?
I call dibs on a very long speech.
Marriage! The only contract you didn't read.
Blink twice if the in-laws are scary.
You clean up disgustingly well.
There goes your half of the bed, forever.
I'll bring a toaster. A damn good toaster.
Who proposed? Lie to me if it was boring.
I'm wearing white. Fight me.
Aww, shit, now I'm the single one.
Open bar or I'm not coming.`,
    divorce: `Damn. Ice cream or arson? I'm flexible.
Half? HALF? Oh, that's rough as hell.
Their loss. Mostly. A bit yours. Half yours, legally.
Welcome back to eating cereal over the sink.
Well, shit. You want the couch or the floor?
I never liked them. I loved them, but I'll unlove them for you.
Keep the dog. Fight for the dog.
You're free! Scared and free.
Cry in my car, the seats are wipeable.
That's what lawyers are for. Oh. Oh no.
New haircut time. It's the law.
Do NOT text them. Give me the phone.
You'll find someone with worse taste.
We're doing karaoke until you feel nothing.
Who gets the good pan? That's what matters.
I brought a lasagna. It's an emergency lasagna.`,
    bar: `YOU passed? The bar? The actual one?
Holy shit, a lawyer. Lock up your vending machines.
I always believed in you, starting right now.
Now you can be annoying for money.
Hell yes! Fix my parking tickets.
Do I call you Attorney now? Because I won't.
All that crying in the library paid off.
The legal system is in trouble.
You're going to bill me for this conversation, aren't you?
My cousin needs help. He's very guilty.
Look at you, wearing the big shoes.
I want one free lawsuit. Just one. A small one.
Proud of you. Deeply. Disgustingly.
Who checked your answers? Was anyone watching?
Say something legal! Do it!
Drinks are on you, counsel.`,
    office: `Oh god, they gave you POWER.
Holy shit. Remember me. Remember I lent you a pen.
Do I have to stand up when you walk in? Because I won't.
The country is so fucked. Congratulations!
My vote was mostly a joke and LOOK.
First order of business: fix the pothole by my house.
I've seen you eat cold spaghetti. You run things now?
Your security guy looked at me funny. Fire him.
Can I be Minister of Naps?
Don't start a war before lunch.
The people have spoken, and frankly, what the hell.
I want a statue. Of me. You owe me.
Smile more. No. Less. God, never that again.
There's a podium with your name. Spelled right and everything.
If it all burns down, I never knew you.
You kiss one baby wrong and it's over.`,
    car: `Is that— oh fuck off, that is not yours.
That car costs more than my entire bloodline.
Can I sit in it? I'll take my shoes off. Shoes and socks.
Holy shit, it has doors that go UP.
You're going to crash that beautiful bastard.
I touched it. It left a mark. Run.
How many kidneys was that?
It purrs. My car coughs.
Drive past my ex. Slowly. Twice.
You parked it HERE? With pigeons?
Midlife crisis, but make it expensive.
I want to be buried in the passenger seat.
The engine just said something rude to me.
You can't even parallel park.
Gas money for that thing is a second mortgage.
Take me to buy bread. Very dramatically.`,
    house: `A mansion? How many toilets does one ass need?
Holy shit, there's an echo. You bought an echo.
I'm moving in. This is not a request.
Damn, even your doorbell sounds rich.
I got lost looking for the kitchen and found another kitchen.
Which wing is mine? I want a wing.
Your closet is bigger than my childhood.
Who dusts all this? Don't look at me.
There's a fountain. You absolute show-off.
I yelled "hello" and it took a while to come back.
The guest room has a guest room.
You'll die in here and nobody will find you for a week.
Can the chandelier hold a person? Asking now.
This rug is worth more than my honesty.
I'm stealing one tiny spoon. You won't notice.
Mowing that lawn is a career.`,
    rich: `A millionaire?! Remember me, your dearest, poorest friend.
Holy shit. So about that twelve dollars.
Money changed you. It made you so much better looking.
I always liked you. Always. Ignore the records.
Buy me lunch. A rich lunch. With a tablecloth.
Don't invest it in your cousin's egg thing.
You smell like a bank.
I need a small loan of most of it.
Now your jokes are funny. Legally.
Watch out, long-lost relatives are loading.
Do not buy a tiger. I see it in your eyes.
Look at Moneybags, walking with posture.
If you're buying a boat, I'm already seasick and still coming.
You'll still eat instant noodles, won't you? Animal.
Sugar parent applications are open, I assume.
Pay my electric bill and I'll call you handsome.`,
    loss: `Ooof. That judge ate you alive.
Damn. Even I felt that, and I wasn't listening.
You objected to your own witness, you beautiful idiot.
Well, that was a shit show.
The stenographer laughed. She never laughs.
You had one job and it was talking.
I've seen better arguments at a buffet.
Chin up. Lower. Actually just leave.
The other lawyer is sending you flowers.
Your client is giving you the finger. Both hands.
You said "um" forty times. I counted.
We don't have to talk about it. We will, though.
That verdict arrived before you finished.
Was the plan to lose? Great plan.
Even the gavel sounded embarrassed.
Ice cream. Now. Counsel.`,
    win: `Hell yeah! Destroyed them!
Did you see his face? Fucking priceless.
Objection: too good. Sustained.
Okay, hotshot, don't let it go to your already huge head.
The other side is crying in the stairwell.
You pointed dramatically and it WORKED.
Somebody get this shark a snack.
That closing gave me goosebumps in weird places.
The judge almost smiled. Historic.
Bill them double. You earned it.
I clapped and got thrown out.
You magnificent loud-mouth.
They should teach that. Badly, but teach it.
Victory lap! No? A victory shuffle.
You made a grown man say "oh no".
I'm telling everyone I taught you that.`,
    baby: `A whole new person who'll ask you for money. Congrats!
Oh shit, they let you keep it?
It's got your nose. Poor thing.
You? A parent? Hide the scissors.
Sleep now. That's it. That was your last one.
It looks like an angry dumpling. Gorgeous.
I'll teach it swear words. You can't stop me.
Support the head! THE HEAD!
You're going to say "because I said so" and hate yourself.
I'm the cool aunt, uncle, whatever. I claimed it.
It burped at me with real contempt.
Congratulations on the tiny roommate.
I brought diapers. And wine. The wine is for you.
Name it after me or regret it.
Look at those fingers. Future pickpocket.
You made that? With those brain cells?`,
  }).map(([k, v]) => [k, lines(v)]),
);
/* what people say about you behind your back, and what the other one answers. {me} is your name */
const GOSSIP = Object.fromEntries(
  Object.entries({
    good: `{me} held a door for me and I have not recovered.
{me} remembered my birthday. Suspicious, but sweet.
Say what you want, {me} shows up.
{me} lent me money and didn't make a face.
I'd trust {me} with my spare key. Not the good one.
{me} laughed at my joke. A bad one. That's loyalty.
{me} helped me move and only complained the normal amount.
{me} told me I had spinach in my teeth. A hero.
Honestly? {me} is one of the decent ones.
{me} fed me when I was broke.
{me} stood up for me and then tripped. Still counts.
{me} has been weirdly pleasant lately.`,
    bad: `{me} is trouble. Hide your snacks.
I heard {me} did something shady with a stapler.
{me} still owes me an apology and a phone charger.
I can't stand {me}. I've tried sitting. Can't sit either.
{me} chews like they're angry at the food.
{me} said "we should hang out" and meant nothing by it.
Don't lend {me} anything you love.
{me} took the last slice and looked me in the eye.
{me} has villain posture.
If {me} calls, I'm in a tunnel.
{me} corrected my grammar at a funeral.
I've got a list, and {me} is most of it.`,
    meh: `Have you seen {me} lately?
Not sure what to make of {me}.
{me} is a person who exists, confirmed.
Is {me} still doing the law thing?
I saw {me} arguing with a door.
{me} waved. Or swatted a fly. Unclear.
{me} has the energy of a waiting room.
Somebody said {me} owns three identical shirts.`,
    rich: `{me} must be loaded by now.
How does {me} afford all of that?
{me} paid with a card that made a sound.
Everyone wants a piece of {me}. I want the car piece.
I hear {me} has a chair just for their coat.
{me} tips like a lunatic now.`,
    reGood: `Really? They still owe me a pen.
You only say that because they fed you.
Huh. I had them down as a biter.
Don't say it too loud, they'll hear and get weird.
Same, but I'd die before admitting it.
Are we starting a fan club? I want to be treasurer.
That's two nice things. I'm scared.
Fine. They're alright. Happy?`,
    reBad: `Oh shit. What did they do this time?
Says the person who stole my charger.
Spill. I brought snacks.
I knew it. I knew it from the way they hold a fork.
Careful, they've got a lawyer. It's them.
Damn. And I just invited them to dinner.
You're just mad they beat you at cards.
Tell me slowly. I want to enjoy it.`,
    reMeh: `Why, do you want their number or something?
Still alive, still weird.
I try not to think before noon.
Ask me something with a payout.
I saw them buy one banana. Just one.
No idea, but I have opinions anyway.`,
    reRich: `Rich? They split a coffee with me last week.
Then they can pay me back, can't they?
Probably a secret second job. Mime, I bet.
Money can't buy that haircut back.
Old money. As in coins in an old sock.
Think they need a best friend? Asking for me.`,
  }).map(([k, v]) => [k, lines(v)]),
);

/* more ways to say things, so you are not stuck on the same three */
const addX = (k, side, s) => X_TALK[k][side].push(...lines(s).map(l => l.split('|')));
addX(
  'talk',
  'y',
  `
Rank your regrets. Go.|Number one is bangs. We don't discuss two.
What's the pettiest thing you've done this week?|I moved my neighbor's gnome one inch a day. He's unravelling.
If you were a sandwich, which one?|A sad desk tuna. Don't make me defend it.
What keeps you up at night?|Whether fish get thirsty. And my rent.
Teach me something.|You can't hum while holding your nose. Ha, you're trying.
Who's annoying you today?|A man who says "circle back". I want to circle him into a lake.
What did you dream about?|I was late to an exam in a subject called "soup".
Be honest, are you okay?|...Mostly. Thanks for asking, you weirdo.
What would you do with a million?|Pay one bill and then lie down on the rest.
Any plans this weekend?|Aggressively doing nothing. Join me?
What's your worst habit?|Starting a show at 2 a.m. like a fool.
Did you do something with your hair?|I slept on it. Thank you for noticing the damage.
What's in your bag?|Receipts, one sock, and a spoon. Don't ask about the spoon.
Tell me your most useless talent.|I can tell which microwave beep is mine from across the building.
Give me one hot take.|Pillows are overrated and I will die on a flat hill.
How's the family?|Loud. Healthy. Loud.`,
);
addX(
  'joke',
  'y',
  `
I told a chemistry joke once. No reaction.|Oh, that's awful. Do another.
My bank and I are seeing other people. Mine sees my money leave.|Ow. Ha. Ow.
I bought shoes from a drug dealer. No idea what he laced them with.|I hate you. Say it to my cousin.
I'm on a seafood diet. I see food and sue it.|Objection, that's terrible. Overruled, I laughed.
The judge told me to order. I said fries.|You said that in court, didn't you?
I'd make a joke about time travel, but you didn't like it.|...Wait. WAIT. Okay, that one's good.
A skeleton walked into a bar and ordered a mop.|I'm wheezing. Stop.
My wallet is like an onion. Opening it makes me cry.|Too real. Laughing and crying.
I used to be a banker, then I lost interest.|Dad. Is that you?
I asked the librarian for a book on paranoia. She whispered, "It's behind you."|Don't. I'll be checking all night.
Parallel lines have so much in common. Shame they'll never meet.|That's sad, you monster.
I only know twenty five letters. I don't know why.|I needed a second. Then I needed to leave.
My lawyer friend's dog is a great lawyer. Terrible bark, great bite.|The dog should represent me.
I'm reading a book about glue. Can't put it down.|Boo. Excellent. Boo.`,
);
addX(
  'gift',
  'y',
  `
It's a mug. It insults you back.|World's Okayest Human. I've never felt so seen.
I got you socks with your own face.|This is horrifying. I'm wearing them now.
Snacks. The good ones.|You remembered the good ones. Marry me. Kidding. Mostly.
A plant, because you can't kill cactus.|Watch me. ...No, I love it.
I stole this from a hotel. Just for you.|Romance isn't dead, it just has a logo on it.
Here's a coupon for one honest compliment.|Redeeming it immediately. Go on.`,
);
addX(
  'favor',
  'y',
  `
Hold this for me. Don't look inside.|I've already looked. It's sandwiches. Fine.
Tell my boss I'm sick.|With what? I'm going with "haunted".
Help me move a sofa. Just one. Up six floors.|I'll do it, and I'll never stop mentioning it.
Be my plus one on Saturday.|Is there cake? Then yes, I love you.
Water my plants while I'm away?|All of them? Even the dead one? Okay.
Lie to my mom for me.|I've been lying to your mom for years.`,
);
addX(
  'flirt',
  'y',
  `
Do you have a map? I'm lost in this conversation on purpose.|Then stay lost. I like the company.
I'd object to you leaving.|Sustained, you smooth bastard.
You smell like a good decision.|I'm a terrible decision. Come closer.
I practised being cool all morning. How did I do?|Awful. Extremely cute. Awful.
Your laugh is a problem for me.|Good. I've got more where that came from.
If looks were illegal, I'd represent you badly.|Lock me up, counsel.`,
);

/* more shift situations, so a shift is never the same three in a row */
const step = (q, a, b, c) => [q, [a, b, c]];
SK.delivery.steps.push(
  step('A dog the size of a sofa guards the gate.', ['Toss a biscuit', 'L'], ['Climb the fence', 'S'], ['Phone them out', 'C']),
  step(
    'The customer ordered soup. The road is all potholes.',
    ['Slow and steady', 'I'],
    ['Hold it with your knees', 'S'],
    ['Pray', 'L'],
  ),
  step('Your bike chain gives up on a hill.', ['Fix it yourself', 'I'], ['Run the rest', 'H'], ['Flag a tricycle', 'C']),
  step('They claim they never got the fries.', ['Show the photo', 'I'], ['Smile and apologise', 'C'], ['Stare them down', 'P']),
  step('A lift with a handwritten sign: MAYBE BROKEN.', ['Take the stairs', 'H'], ['Risk it', 'L'], ['Ask the guard', 'C']),
  step('Someone answers the door in a full clown suit.', ['Act normal', 'S'], ['Compliment the nose', 'C'], ['Do not ask', 'I']),
);
SK.shop.steps.push(
  step(
    'A man wants to return half a birthday cake.',
    ['Cite the policy', 'I'],
    ['Offer a new slice', 'C'],
    ['Say absolutely not', 'P'],
  ),
  step('The card machine only says "no".', ['Restart it', 'I'], ['Count change by hand', 'S'], ['Hit it, gently', 'L']),
  step(
    'A child is building a tower of your canned goods.',
    ['Join in, carefully', 'C'],
    ['Catch the tower', 'S'],
    ['Find the parent', 'I'],
  ),
  step('A shoplifter with very squeaky pockets.', ['Ask politely', 'C'], ['Block the door', 'P'], ['Fake a price check', 'L']),
  step('Forty boxes arrive at closing.', ['Lift like a hero', 'H'], ['Make a system', 'I'], ['Recruit the guard', 'C']),
  step('A lady insists the discount is from 2009.', ['Find the old flyer', 'I'], ['Charm her', 'C'], ['Stand firm', 'P']),
);
SK.cafe.steps.push(
  step('An order with eleven changes to one latte.', ['Write it all down', 'I'], ['Wing it', 'L'], ['Repeat it slowly', 'C']),
  step('The milk has developed opinions.', ['Smell test', 'H'], ['Run for new milk', 'S'], ['Suggest black coffee', 'C']),
  step(
    'A couple is breaking up at table four.',
    ['Bring water silently', 'C'],
    ['Turn up the music', 'I'],
    ['Watch openly', 'L'],
  ),
  step('A wasp has claimed the pastry case.', ['Trap it in a cup', 'S'], ['Negotiate', 'L'], ['Swat like you mean it', 'P']),
  step('The queue hits the street.', ['Speed pour', 'S'], ['Batch the orders', 'I'], ['Sing to stall them', 'C']),
  step(
    'A critic is pretending not to be a critic.',
    ['Perfect foam', 'S'],
    ['Tell the bean story', 'C'],
    ['Serve the best muffin', 'L'],
  ),
);

/* npc-to-npc chatter used by convo() */
const TALK = {
  baby: `{me} is the sweetest baby.
{me} kept me up half the night.
Look how much {me} has grown.
{me} sneezed and scared themself.
{me} has my nose. I want it back.
{me} fell asleep mid-scream. Talent.
{me} ate a corner of the newspaper.
{me} laughed at the ceiling fan for an hour.
{me} only stops crying if I hum the news theme.
{me} threw the spoon eleven times. I counted.`.split('\n'),
  kid: `{me} asks a hundred questions a day.
{me} was very kind today.
{me} is growing up fast.
{me} asked me where clouds sleep.
{me} tried to sell me my own pencil.
{me} says the moon is following us.
{me} shared a snack without being asked.
{me} hid vegetables in a shoe.
{me} corrected my spelling. Rude. Correct, but rude.
{me} drew me with three arms.
{me} made up a law and arrested the cat.
{me} negotiated bedtime like a lawyer.`.split('\n'),
  kre: `Yesterday I found a sock in the fridge. Coincidence?
Wait till it learns the word “no”.
Better you than me. I need sleep.
Takes after nobody I know. Suspicious.
That one is going to run something someday.
Enjoy it now. Soon it has opinions.
Mine licked a bus window. You are doing fine.
I blame the grandparents. On principle.
Hide your good scissors.
Cute. Terrifying, but cute.
Write it down. You will want proof later.
I could never. I can barely raise a plant.`.split('\n'),
  secret: `Holy shit. I’m telling one person. Maybe nine.
I knew it! I mean, I didn’t. But I knew it.
Why would you tell me that before lunch?
My mouth is a vault. A vault with a screen door.
No. NO. Sit down and start from the beginning.
That explains the sunglasses indoors.
I’m going to act so normal it’s suspicious.
Who else knows? Rank them by loudness.
I did not need that in my head today.
You swear? On your good shoes?
Oh, that poor, stupid, fascinating person.
I will take this to my grave, or to brunch.`.split('\n'),
  saw: `Yeah, wearing two different shoes.
I hid behind a mailbox, so no.
Unfortunately. Still talking about crypto.
At the bakery, arguing with the bread.
Saw them running. From what, nobody knows.
They waved. I panicked and saluted.
Yes, with a suitcase and no explanation.
Only the back of their head. It looked stressed.
They asked me for money, so technically yes.
In line at the bank, practising a smile.
I did. They pretended I was a lamp post.
Yep. New jacket, old excuses.`.split('\n'),
  news: `I blame pigeons.
Cool. Anyway, look at this mole.
Don’t start, I just calmed down.
You said that yesterday, with more spit.
I stopped reading the news. The news kept going.
Somebody should do something. Not me, somebody.
My uncle predicted this from a bathtub.
Is that why my bread costs a kidney now?
I’m moving to a lighthouse.
Great. Add it to the pile.
I have no opinion and I’m very loud about it.
Tell me after I eat.`.split('\n'),
  up: `We should hang out more.|Bring food and I’ll pretend to be free.
I owe you one, you know.|You owe me nine. I keep a spreadsheet.
That haircut actually works.|Who are you and what did you do with my friend?
I saved you a slice.|Marry me. Kidding. Give me the slice.
You were right about that landlord.|Say it again, slower, into my phone.
I fixed your gate.|Now I have to like you. Disgusting.
Coffee is on me.|Then I’m ordering the expensive one.
I told my cousin you’re the smart one.|Your cousin will believe anything. Thanks.
You want my old couch?|Does it come with the coins inside?
I missed this.|Don’t get soft. I missed it too.
I covered your shift.|You beautiful, exhausted legend.
Your soup saved my week.|It was mostly salt and hope.
I kept your secret.|Which one? There are levels.
Walk home with me?|Only if we complain the whole way.
You looked happy today.|Keep it quiet, people will ask why.
I brought your charger back.|A miracle. I had already mourned it.`
    .split('\n')
    .map(l => l.split('|')),
  down: `You never listen to me.|Sorry, what?
You borrowed my umbrella in March.|And it has a good home now.
Did you eat my yogurt?|Define “your”.
You said you’d call.|I thought about it really hard. Counts.
You parked in my spot again.|It looked lonely.
You told them about the thing?|Only the funny parts. All of it was funny.
Where is my money?|On a journey. Very spiritual.
You laughed at my speech.|I laughed near your speech.
You forgot my birthday.|I remember it now. Loudly.
Your dog dug up my flowers.|He says they started it.
You copied my idea.|I improved your idea. Big difference.
Stop sighing at me.|Stop earning it.
You left me on read for a week.|I was reading it very carefully.
You said my cooking was fine.|Fine is a compliment in some countries.
You took the last chair.|The chair chose me.
I’m not mad.|Your eyebrow is filing a complaint.`
    .split('\n')
    .map(l => l.split('|')),
};
