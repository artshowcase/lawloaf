/* ===== talk: every line is assembled when spoken. Only words, short fragments and syntax rules live here. ===== */
const STYLES = ['blunt', 'corporate', 'passive_aggressive', 'erratic', 'street'];
/* speechStyle, temper and education are fixed per person; older saves get them on first use */
function voiceOf(n) {
  if (!n.speechStyle) {
    const r = hrand('voice' + n.id);
    n.speechStyle = STYLES[Math.floor(r() * 5)];
    n.temper = Math.floor(r() * 101);
    n.edu = Math.floor(r() * 4);
  }
  return n;
}
/* words by slot; "slot_style" wins over "slot" for that speaking style */
const W = {
  open: '||Okay,|So,|Hm.|Look,|Right,|Well,',
  open_blunt: '||Look.|Listen.|Yeah.|Nah.',
  open_corporate: '|To be transparent,|Going forward,|Quick note:|For the record,|Per my view,',
  open_passive_aggressive: '|Oh.|Wow.|No, sure.|Interesting.|Cool cool.|Love that.',
  open_erratic: '|OKAY.|Wait, wait.|Ha!|Ooh.|Hold on.|Brain flash:',
  open_street: '|Yo,|Ayy,|Nah fr,|Listen fam,|Aight,',
  yes: 'yes|sure|alright|deal|done',
  yes_corporate: 'approved|agreed|confirmed|absolutely',
  yes_street: 'bet|say less|aight|facts',
  no: 'no|nope|not happening|hard pass',
  no_corporate: 'declined|that is a no|not at this time',
  no_street: 'nah|no chance|miss me with that',
  soft: 'sorry|not today|another time|maybe later|wrong week',
  friend: 'friend|champ|pal|boss|legend',
  friend_street: 'fam|bro|homie|king',
  friend_corporate: 'colleague|partner|valued contact',
  x: 'for fuck’s sake|what the hell|bullshit|damn it|oh, piss off|Jesus Christ|shit',
  xa: 'damn|fucking|goddamn|bloody|freaking',
  slur_free: 'asshole|jackass|clown|donkey|walking headache|son of a bitch|dumbass',
  got: 'got|have|am covering',
  help: 'help|back you|sort it|handle it|show up|make it work',
  gladly: 'gladly|for you|no drama|any day|without blinking',
  grudge: 'grudgingly|this once|don’t get used to it|against my judgment|with conditions',
  cond: 'you owe me|I’m writing this down|next one’s on you|we’re counting now',
  nowant: 'not doing that|staying out of it|not your errand runner|not lending my name|skipping this one',
  busy: 'drowning|buried|running on fumes|one email from snapping|held together with coffee',
  because: 'bills|work|family stuff|zero sleep|my own mess|this month',
  want: 'cash up front|a cut|a favour of my choosing|hush money|compensation',
  or: 'or people hear things|or my memory gets very good|or this goes public|or I stop being polite',
  thanks: 'thank you|appreciate it|you’re a lifesaver|noted with gratitude',
  thanks_street: 'good looks|you real for that|respect',
  nice: 'sweet|decent|unexpected|suspiciously kind|solid',
  dis: 'you absolute|you smug|you useless|you miserable|you total',
  thing: 'your mouth|that attitude|your timing|your whole face|the way you stand there',
  act: 'say that again|test me|keep going|try one more word|push it',
  walk: 'walk off|turn your back|go quiet|ignore me|pretend I’m furniture',
  hot: 'cute|trouble|distracting|unfairly charming|dangerous',
  meet: 'my place|your place|the back booth|somewhere quiet',
  spark: 'keep talking|don’t stop now|come closer|you’ve got five minutes|I’m listening',
  cool: 'cool off|back up|read the room|take a lap|find another hobby',
  think: 'need a minute|am weighing it|haven’t decided|want to sleep on it',
  bye: 'later|take care|go on then|see you around|don’t be a stranger',
  time: 'today|this week|lately|this year|since breakfast',
  feel: 'tired|wired|fine-ish|restless|hopeful|cooked|weirdly good',
  still: 'still thinking about|not over|chewing on|replaying|not forgetting',
  noun: 'the rumour|the silence|the money talk|that look|your timing|the last few weeks',
  laugh: 'ha|HA|okay, that’s good|I hate that I laughed|stop it',
  groan: 'wow|oh no|retire that one|my ears filed a complaint|who raised you',
  scared: 'okay, okay|easy|fine, whatever you need|don’t do anything stupid',
  plead: 'what do you want|I heard you|point taken|we’re good',
  crisis: 'tanking|bleeding|nosediving|in free fall|melting',
  moon: 'ripping|flying|printing|on fire|through the roof',
  chart: 'your position|that trade|your money|the chart|your little gamble',
  move: 'sell or sit|decide fast|breathe first|screenshot it|don’t get cocky',
  praise: 'nearly teared up|will frame that|needed that|am suspicious now',
  obey: 'on it|right away|understood|consider it moving',
  secretv: 'keep it quiet|you didn’t hear it from me|between us|close the door',
  rumor: 'a book about you|your lunch habits|who you called|the island|your next move',
  who: 'the staff|a journalist|your rival|the canteen|someone upstairs',
  talking: 'is talking about|has questions about|keeps circling|won’t shut up about',
  art: 'the colours|that shape|the corner bit|the whole mess|the frame',
  artv: 'looks lonely|is showing off|means something|cost too much|is staring back',
  artask: 'thoughts|do you get it|be honest|what do you see',
  snack: 'your fries|the last bite|dessert|your jacket',
  shape: 'shape|noise|light|spoon|floor|big face|blanket',
  babyv: 'smells nice|moved|is mine|went away|is very loud|tastes odd',
  wonder: 'the dark|the sky|my shadow|the big dog|the moon|adults',
  kidv: 'follow me|get bigger at night|ever sleep|keep secrets|know my name|have a bedtime',
  who3: 'everyone|my crush|that teacher|the whole class|my so-called friend',
  teenv: 'saw that|is talking about me|hates this haircut|noticed|is laughing',
  dream: 'leave this town|be someone|sleep till noon|get it right|disappear for a week|prove them wrong',
  bill: 'rent|the electricity|the loan|that subscription|food money|the car repair',
  chore: 'call home|fix my sleep|quit|start over|drink water|answer that message',
  ache: 'knees|stairs|mornings|names|doctor visits',
  keep: 'remember this|water the plants|get my chair|read the old letters|call on Sunday',
  meal: 'lunch|the bus|the heating|new shoes|the dentist',
  askme: 'likes me for me|is counting my money|would notice if I lost it|is at my door now',
  siren: 'a siren|my name|a car door|a camera click|someone on the stairs',
  symptom: 'that cough|this headache|the dizziness|that pain|the tiredness',
  price: 'makes an enemy|gets filmed|costs someone|comes back louder',
  watcher: 'The detective|The prosecutor|That clerk|The auditor|The quiet one|My file’s new owner',
  habit: 'reads my bank slips|waits across the street|knows my lunch hour|smiles too little|never blinks|keeps one folder open',
  like2: 'like a hound|like a tax form|like a patient cat|like a surgeon|like someone underpaid and angry',
  proof:
    'the second ledger|your burner phones|the offshore transfers|the shredder bin|your cloud backup|that forged signature|the marked cash|the clerk’s wire',
  proofv: 'has your name on it|talks louder than you|survived your cleanup|is bagged and labelled|goes to the jury',
  dodge: 'Bring a warrant|Prove it|Call my lawyer|Take your time|Ask nicely|File it',
  jab: 'boredom suits you|your budget is showing|my watch costs more|theories are free|you look tired',
  agency: 'The revenue bureau|The task force|Cyber unit|Customs|A grand jury|Two detectives|A sedan with no plates',
  agv: 'pulled your filings|tapped your line|flagged your transfers|is at the warehouse|cornered your clerk|has a warrant|is outside',
  tight: 'Move now|Burn this line|Watch your step|Your call|They’re close',
  fix: 'Dissolve the shell firm|Move the money tonight|Send the decoy car|Wipe the server|Pay the clerk’s flight|Freeze the second account',
  fixv: 'Quietly.|Before dawn.|No paper.|And lose this number.|Then deny everything.',
  curse: 'tyrant|fraud|peacock|notary|velvet-gloved fiend|parking-ticket king',
  threat:
    'I’ll be back with a better speech|my cousin is coming, and he’s worse|I have a binder|spite never sleeps|you’ll hear from my other lawyer',
  omen: 'May your coffee stay lukewarm|May your pens run dry|Sleep lightly|Check your shoes|Smirks age badly',
  small: 'a receipt I didn’t need|a folding chair|yesterday’s soup|a mild headache|a parking cone',
  trait: 'lively|bold|strange|loud|sweet|suspicious',
  obj: 'snacks|opinions|a plan|gossip|a theory|a problem|news',
  trouble:
    'a parking ticket|a broken boiler|a weird rash|a cursed group chat|a neighbour war|a tax letter|an ex sighting|a raccoon|a job interview|a lost wallet',
  trouble_young: 'a maths test|a lost shoe|a secret crush|a broken toy|a mean substitute|a class pet|a missing charger|detention',
  happened: 'just happened|is back|won’t go away|started before sunrise|got worse|has my name on it',
  ask: 'thoughts|what do I do|tell me I’m right|help me out|be honest',
  plan: 'ignoring it|moving countries|starting a feud|blaming you|selling a kidney|crying professionally',
  me_warm: 'I’ve got you|I’m on your side|tell me everything|we’ll fix it|count me in',
  me_plain: 'sounds rough|could be worse|sleep on it|check the details|that’s a lot',
  me_rude: 'not my circus|you did this yourself|cry elsewhere|couldn’t care less|good luck, genius',
  my: 'your mouth|your luck|your reputation|your wallet|your haircut',
  job: 'work',
  sawv: 'seemed off|looked rich|was muttering|wore that again|avoided me|was weirdly happy',
  news: 'prices|the weather|the traffic|the news|rent|the new place downtown',
  newsv: 'is out of control|makes no sense|got worse|is a joke|ruined my morning',
  place: 'outside|by the shop|at the stop|on the corner|in the queue',
  look: 'that face|those shoes|that walk|that bag|that hair',
  lookv: 'means business|raises questions|is a choice|deserves a permit|made my day',
  cwant: 'directions|a selfie|five minutes|an opinion|spare change|free legal advice',
  like: 'likes|loves|collects|fears|overthinks',
  stuff: 'fries|raccoons|spreadsheets|long walks|cheap wine|true crime|bad puns|naps',
  flaw: 'snores|cries at adverts|cannot park|texts in paragraphs|has a cat in charge|never shares',
};
const POOL = {};
const pool = (k, style) => {
  const key = W[k + '_' + style] != null ? k + '_' + style : k;
  return (POOL[key] ||= W[key].split('|'));
};
/* frames: {slot} picks a word, [..] is an optional part; "~" separates the alternatives */
const F = {
  FAR: 'It’s good to hear you, {me}. Stay safe.~We miss you too. Come visit when you can.~I’m okay. Call me again soon.',
  ME_far: 'Hi, it’s me. I miss you.~How is everyone back there?~I just wanted to hear your voice.',
  ME_CROWD_BRUSH: 'Sorry, I’m in a hurry.~Not now.~Please leave me alone.',
  ME_CROWD_JOKE: 'I’d help, but I’m lost in life too.~The answer is yes, unless it costs money.~Ask me anything, except maths.',
  ME_CROWD_WARM: 'Hi! Nice to meet you.~Hello! How’s your day going?~Sure, happy to help.',
  GREET: 'Hey, {me}. Good to see you.~Hi, {me}. How are you?~Oh, hi! How have you been?~Hello, {me}. What’s up?',
  GREET_COLD: 'Oh. It’s you.~What do you want?~I’m busy. Make it quick.~You again.',
  ACCEPT_WARM: 'Yes, of course.~Sure, I’d be happy to.~Yes. I’ll help you.~Of course, {me}. Count me in.',
  ACCEPT_COLD: 'Fine. But only this once.~Okay, but you owe me.~Alright, I’ll do it.',
  REJECT_SOFT: 'Sorry, I can’t.~Not this time, sorry.~I’d rather not, sorry.~Sorry, {me}. Maybe another day.',
  REJECT_HOSTILE: '{no}. I’m {nowant}, {@slur_free}.~[{@x}. ]{no}.~Listen: {no}. {@Dis} {@slur_free}.~You’ve got nerve. {no}.',
  DEFLECT_STRESSED:
    'I’m {busy} with {because}. {soft}.~Not now, it’s {because} again.~[{@x}, ]I’m {busy}. Park it.~Can’t think. {because}. {bye}.',
  EXTORT: 'Sure, for {want}, {or}.~Here’s the price: {want}. {or}.~{want}, {friend}, {or}.',
  THANK: 'Thank you. That’s really nice.~Thanks, {me}. I love it.~For me? Thank you.',
  CHAT: 'I’ve been {feel} {time}. There was {trouble}.~Honestly, I had a hard time. There was {trouble}.~I’m doing okay. A bit {feel}.~Not much. I’m just {feel} {time}.',
  LAUGH: 'Haha, that’s a good one.~Haha! Tell me another.~That made me laugh. I needed that.',
  GROAN: 'That wasn’t funny.~Please don’t tell that one again.~I don’t get the joke.',
  SCARED: '{scared}. {plead}.~[{@x}, ]{scared}.~{plead}. {scared}.',
  DEFY: 'Or what? {act}.~[{@x}. ]{act}, I dare you.~You don’t scare me. {bye}.',
  RAGE: '{act}. {@Dis} {@slur_free}.~I’ve had it with {thing}[, {@slur_free}].~[{@x}! ]{act}, I {@xa} dare you.~{thing} is a problem {time}. {cool}.',
  IGNORED: 'Oh, we {walk} now? Coward.~Don’t you {walk} on me.~Fine, {walk}. I wasn’t done.~[{@x}, ]you’d really {walk}?',
  FLIRT_YES:
    'You’re {hot}. {spark}.~{spark}, {hot} thing.~That worked, annoyingly. {spark}.~{yes}. You’re {hot} and you know it.',
  FLIRT_NO: '{no}. {cool}.~Cute try. {cool}.~{soft}, {friend}. {no}.~[{@x}. ]{cool}.',
  TURNED_DOWN: '{no}. Not even {time}.~In your dreams, {friend}.~{groan}. {no}.',
  NIGHT_YES: '{yes}. {meet}.~[{@x}, fine. ]{meet}, no talking.~{meet}. Now, before I think.',
  NIGHT_NO: 'Not in the mood. {cool}.~{soft}. Be nicer first.~I’m {feel}. {no}.',
  SNEAK_OK: 'Then keep your phone face down.~{secretv}. {meet}.~{meet}, and {secretv}.',
  SNEAK_NO: 'You’re taken. {cool}.~{no}. Go home.~Not as your side plot. {bye}.',
  SAID_YES: '{yes}. Took you long enough.~I thought about it: {yes}.~Fine, {yes}. Don’t make it weird.',
  SAID_NO: '{no}. {soft}.~I thought about it: {no}.',
  THINKING: 'I {think}. Take me somewhere.~Not yet. I {think}.~One more day together, then ask me.',
  DUMPED: 'Wow. Delete my number.~[{@x}. ]We’re done, then.~Noted. Keep your {snack}.',
  DINNER_ME: 'Dinner. My treat.~Hungry? I’m buying.~Food, you, me, {time}.',
  DINNER: 'I’m stealing {snack}.~You clean up {nice}.~Do we have to go home yet?~This is {nice}. Order more.',
  LOCKED: 'After {noun}? {no}.~I remember {noun}. {no}.~Not with {noun} between us.~{no}. You burned that with {noun}.',
  RECALL: 'I’m {still} {noun}.~{open} {noun}? Yeah, {still} it.~[{friend}, ]about {noun}: {still} it.',
  FAREWELL: '{bye}.~Right. {bye}, {friend}.',
  PRISON:
    'The nights in here run long. You?~Food’s a crime of its own. {bye}.~I’m {feel}. Bring news.~Who’s got my flat? Tell me {time}.',
  NEED: 'I’m in deep with {because}. Spot me?~[{@x}, ]{because} is eating me. Can you lend?~You’re the only {friend} I can ask.',
  RETURNS: 'Where’s my money, {friend}?~I put cash in. Show me what it grew into.~{time} is payday. Pay up.',
  BRIEF_LOW: '{who} {talking} {rumor}. Not my problem.~Someone’s selling {rumor}. Maybe me.',
  BRIEF_MID: '{who} {talking} {rumor}.~Heads up: {who} and {rumor}.',
  BRIEF_HIGH: '{secretv}: {who} {talking} {rumor}. I’m on it.~{who} asked me about {rumor}. I ate their lunch and said nothing.',
  PRAISE: '{thanks}. I {praise}.~I {praise}. {thanks}.',
  BONUS: 'Now THAT’S leadership.~{thanks}. For this I’d lie to anyone.',
  SCOLDED: '{obey}. Sorry.~I’ll remember that tone.~[{@x}. ]{obey}.',
  REFUSE_ORDER: '{no}. Find someone else.~I’m {nowant}.',
  GOSSIP_GOOD: '{me} is {nice}, not going to lie.~Say what you like, {me} shows up.~That {me}? {nice}. Trust me.',
  GOSSIP_BAD: '{me}? [{@slur_free}. ]Watch your pockets.~I’ve had enough of {me} {time}.~{me} and {thing}. Don’t start me.',
  GOSSIP_MEH: '{me} is fine, I guess.~Can’t read {me} {time}.~{me}? Jury’s out.',
  GOSSIP_RICH: '{me} has money now. Watch who suddenly calls.~Rich {me}. {groan}.',
  RE_GOOD: 'Agreed. {nice}.~See, I said that.',
  RE_BAD: '{secretv}, I thought so.~Ouch. [{@x}. ]Really?',
  RE_MEH: 'Eh. Give it a year.~Maybe. Who knows.',
  RE_RICH: 'Then we should be friendlier.~Money changes people. Watch.',
  WARMER: 'You’re alright, you know.~Lunch {time}? I’m buying.~{yes}, I was wrong about you.',
  COLDER: 'You always do this.~[{@x}. ]I’m done arguing.~Fine. Be like that.',
  SECRET: '{secretv}: {who2} {dirt}.~{who2} {dirt}. {secretv}.',
  WHOA: 'No way. {secretv}.~I’m not hearing this. Keep going.',
  SAW_ASK: 'Seen {who2} {time}?~What’s up with {who2}?',
  SAW: '{who2} {sawv}.~Yeah, {who2} {sawv}. Odd.',
  NEWS_ASK: '{news} {newsv}, right?~Tell me {news} {newsv}.',
  NEWS_RE: 'Don’t start me on {news}.~{yes}. {news}, again.',
  WIN: '{chart} is {moon}. {move}.~Look: {chart}, {moon}. [{@x}!]~You beautiful gambler, it’s {moon}.',
  CRASH: '{chart} is {crisis}. {move}.~[{@x}, ]it’s {crisis}. {move}.~Bad news: {chart} is {crisis}.',
  ART_ASK: '{art}: {artask}?~Look at {art}. {artask}?',
  ART_ME: '{art} {artv}.~I think it {artv}.',
  ART_HIT: 'You see that too? {nice}.~Huh. {yes}, exactly.',
  ART_MISS: 'Hm. If you say so.~That’s a reach, {friend}.',
  SCREAM: 'HELP! This lunatic!~[{@x}! ]Somebody, HELP!',
  SNAP: 'You did WHAT? {laugh}.~Heard about it. {nice}.~[{@x}, ]{me}, the whole street knows.~Saw the news, {friend}. {nice}.',
  TAUNT_pre:
    'You? Against me? {groan}.~I’m warming up on you, {friend}.~Try not to cry on the board.~[{@x}, ]let’s get this over with.',
  TAUNT_lost: '[{@x}. ]You wrecked me, {@slur_free}.~No way that was clean.~Fine. Gloat. Once.~{@Dis} {@slur_free}, rematch.',
  TAUNT_won:
    'Quick one, wasn’t it, {friend}?~Sit down, {@slur_free}.~{laugh}. That was your plan?~Come back when you’ve practised.',
  TAUNT_sus: 'Nobody wins like that. Show me your sleeves.~You’ve got help. I can smell it.~[{@x}. ]That’s rigged.',
  LEAD_GOOD: '{yes}. My country will remember this.~Acceptable. {thanks}.~Agreed, for now.',
  LEAD_BAD: '{no}. Choose your next words carefully.~My ambassador is packing.~We have long memories, {friend}.',
  LEAD_SCARED: 'Take what you want. Leave us be.~We will say nothing. Nothing.',
  CROWD:
    'Hi, do you know the way to the station?~Excuse me, do you have the time?~Lovely day, isn’t it?~Have you seen how high prices are?~Sorry to bother you. Can I ask for directions?',
  CROWD_WARM: 'You’re very kind. Nice to meet you.~Thanks, you too. Have a good day.~I’m good, thank you for asking.',
  CROWD_JOKE: 'Haha, you’re funny.~Haha, that’s a good one.~Okay, that wasn’t very funny.',
  CROWD_BRUSH: 'Oh. Okay, sorry to bother you.~Wow, rude.~Fine, goodbye.',
  BIO: '{like} {stuff} and {stuff}. {flaw}.~Warning: {flaw}. Also {like} {stuff}.~Looking for someone who {like} {stuff}. Bonus if they enjoy {stuff}.',
  TOPIC:
    '{me}, I have a problem: {trouble}. What would you do?~Can I ask you something? I’m dealing with {trouble}. Any advice?~{me}, I’m stressed about {trouble}. What do you think?',
  A_warm: 'I’m here for you. We’ll fix it together.~I’m sorry. Tell me how I can help.~Don’t worry, I’ve got you.',
  A_plain: 'Think about it for a day, then decide.~Hm. That sounds tricky.~Just check the details first.',
  A_rude: 'That sounds like your problem.~You probably caused it yourself.~I don’t care, honestly.',
  R_warm: 'Thank you. I feel better now.~That means a lot, {me}.~Thanks for listening.',
  R_plain: 'Okay. I’ll think about it.~Alright. Thanks, I guess.~Maybe you’re right.',
  R_rude: 'Wow. That was harsh.~Okay. I won’t ask you again.~That hurt, {me}.',
  ME_hug: '*holds on tight*~*reaches up*~Come here.',
  ME_cry: 'Waaah!~*sniffles*~*wails*',
  ME_play: 'Play with me!~Tag, you’re it!~Goo!',
  ME_talk: 'How’s life treating you?~Got any news?~What’s eating you {time}?',
  ME_joke: 'Why did the lawyer cross the road? Fees.~I tried being humble. Nailed it.~My alarm and I are not speaking.',
  ME_favor: 'I need a small thing.~Can you cover for me?~Put in a word for me?',
  ME_gift: 'Saw this, thought of you.~Don’t make it weird. Take it.',
  ME_flirt: 'You’re ruining my concentration.~I had a line. Then you looked.~Come here often?',
  ME_bribe: 'I seem to have dropped an envelope.~Could this shrink the problem?',
  ME_threat: 'Shame if your secrets got loud.~Choose your next word carefully.',
  ME_insult: 'You’ve got the charm of a wet receipt.~I’ve met smarter doorstops.~Your whole vibe is a delayed bus.',
  ME_ask: 'What have I missed?~Okay, spill.',
  ME_intro: 'Know anyone I should know?~Introduce me around?',
  ME_invest: 'Picture money, but more of it.~Got cash that’s bored?',
  ME_loan: 'Spot me until payday?~Lend me some?',
  ME_kid: 'Guess what?~Wanna hear something?',
  /* little ones: either side under thirteen */
  ABOUT_KID:
    '{me} is all {trait} energy {time}.~Did you see {me}? So {trait}.~That child, {me}. {laugh}.~{me} has been {feel} {time}. Growing up.',
  HEALTH: 'The doctors want tests, and money.~I’m not well[, {friend}]. It’s expensive.~Bad results. I could use you.',
  PROMO:
    'There’s a promotion going. I want it.~That job upstairs? Mine, unless you fight me.~Promotion season. Whose side are you on?',
  MOVING: 'I’m leaving town.~Boxes are packed. Say something.~New city, new me. Thoughts?',
  LOVE: 'I’m sick of eating alone.~Know anyone single and sane?~My love life is {@trouble}. Help.',
  WORLD_hawk: '{deed} over {t}? Ours are fuelled.~Try {deed} near us, {home}.~After {t}, every code is on my desk.',
  WORLD_coward: 'We saw nothing in {t}. Nothing!~{deed}? Lovely. Please stop there.~Take our gold, {home}. Skip our name.',
  WORLD_preacher:
    '{t} has our prayers. Shame on {home}.~{deed}: history will not forgive it.~I will read the names from {t} aloud.',
  WORLD_dealer: '{t} owed me money. Now you do.~{deed} moved the markets. My price rose.~Who gets the ports of {t}? Bidding now.',
  WORLD_fan: 'Clean work on {t}. I watched twice.~{deed}? Teach me.~Remind me to stay your friend after {t}.',
  T_baby: 'Big {shape}. {shape} {babyv}.~The {shape} {babyv}.~Where did the {shape} go?',
  T_kid: 'Does {wonder} {kidv}?~Why does {wonder} {kidv}?~I bet {wonder} can {kidv}.',
  T_teen: 'Did {who3} see? Bet {who3} {teenv}.~One day I’ll {dream}.~{who3} definitely {teenv}.',
  T_adult: '{bill} again.~I should {chore}.~Is it too late to {dream}?~{bill}, then {chore}. In that order.',
  T_old: 'The {ache} got worse.~Who will {keep}?~I still want to {dream}.',
  T_poor: 'Count it again. Then {bill}.~Skip {meal} or {meal}?',
  T_rich: 'Who {askme}?~Another invitation. Who {askme}?',
  T_crime: 'Was that {siren}?~Act normal. It was only {siren}.',
  T_sick: 'It’s probably nothing, {symptom}.~{symptom} again. Ignore it.',
  T_office: 'Every choice {price}.~Sign it and it {price}.',
  T_sad: 'Everything feels heavy {time}.~When did I last laugh?~Too {feel} to {chore}.',
  T_glad: 'Today is a good one.~I might actually {dream}.',
  T_lawyer: 'The file is still on my desk.~What did the witness leave out?~Billable hours, then {chore}.',
  X_WATCH: '{watcher} {habit}.~{watcher} {habit}, {like2}.~I checked twice: {watcher} {habit}.',
  X_DET: 'We found {proof}.~{proof} {proofv}.~Nice try. {proof} {proofv}.',
  X_PRO: 'The court gets {proof}.~{proof} {proofv}, counselor.~I rest on {proof}.',
  X_BACK: '{dodge}, Detective. Also, {jab}.~{dodge}. {jab}.~{jab}, Counselor. {dodge}.',
  X_COURT: '{watcher} {habit} and did not gloat.~I could not buy {watcher}.~It ends with {proof} on a table.',
  X_HAND: '{agency} {agv}. {tight}.~{tight}: {agency} {agv}.',
  X_ORDER: '{fix}. {fixv}~{fix}, then {fix}. {fixv}',
  X_HIM: '{threat}, you {curse}!~You {curse}! {omen}!~{omen}, you {curse}. {threat}!~This isn’t over! {threat}!',
  X_DOWN:
    'I looked at him like {small}.~The great threat. I’ve had {small} scarier than this.~He wanted a war and brought {small}.',
  K_happy: 'You’re my {trait} best friend!~Wanna see my {obj}?~{yes}! Let’s play!~I saved you a biscuit.',
  K_mad: 'No! You’re not my friend.~I’m telling.~You’re a big meanie.~Go away, smelly.',
  K_meh: 'I’m {feel}.~Maybe. After snack.~I have {obj}. You can’t see.',
  B_talk: 'Who’s a little {friend}?~Coochie coo!~Look who’s awake.~Come here, tiny {friend}.~Is that a smile? It is!',
};
const HAPPY = /ACCEPT|THANK|LAUGH|GREET$|FLIRT_Y|WARMER|SAID_Y|R_warm|CHAT|DINNER/;
const MAD = /REJECT|RAGE|DEFY|COLDER|IGNORED|R_rude|SCOLD|TURNED|SAID_N|DUMPED|GROAN|GREET_COLD|LOCKED/;
const DIRT = () => pick(['dodges taxes', 'has gambling debts', 'cried in the car', 'lied on a résumé', 'is secretly loaded']);
/* swearing is for grown-ups who are angry, stressed or blunt, and only to a grown-up */
function crude(n) {
  if (age() < 18 || (n && n.age < 18)) return false;
  if (!n) return true;
  const m = moodOf(n);
  return m < -8 || (n.temper > 65 && m < 12) || n.speechStyle === 'blunt' || n.speechStyle === 'street';
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function talkFill(frame, style, swear, ctx, r) {
  const one = list => list[Math.floor(r() * list.length)];
  const out = frame
    .replace(/\[([^\]]*)\]/g, (_, opt) =>
      opt.includes('{@') && !swear ? '' : r() < (opt.includes('{@') ? 0.8 : 0.45) ? opt : '',
    )
    .replace(/\{(@?)(\w+)\}/g, (_, raw, k) => {
      const low = k.toLowerCase();
      if (ctx[low] != null) return ctx[low];
      /* "@" slots are rough words and the lists that only some ages use */
      if (raw && ['x', 'xa', 'slur_free', 'dis'].includes(low)) {
        if (!swear) return low === 'dis' ? 'you' : low === 'slur_free' ? one(['menace', 'pest', 'goofball']) : '';
      }
      if (low === 'trouble' && ctx.young) return one(pool('trouble_young', style));
      const v = one(pool(low, style));
      return k === low ? v : cap(v);
    });
  return out
    .replace(/\s+([,.?!:])/g, '$1')
    .replace(/([.?!]),|,(?=[.?!])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[,.\s]+/, '')
    .replace(/(^|[.?!] )([a-z])/g, (_, a, b) => a + b.toUpperCase())
    .trim();
}
/* how they talk changes the words that were picked */
function styled(s, n, r) {
  const st = n.speechStyle;
  if (st === 'corporate')
    s = s.replace(/I’m/g, 'I am').replace(/can’t/g, 'cannot').replace(/don’t/g, 'do not').replace(/I’ll/g, 'I will');
  if (st === 'street' || n.edu === 0) s = s.replace(/going to/gi, 'gonna').replace(/ing\b(?=[ ,])/g, 'in’');
  if (n.edu === 3) s = s.replace(/\bkind of\b/g, 'somewhat').replace(/\bfine-ish\b/g, 'adequate');
  return s;
}
/* the recent lines, so nothing comes out twice */
function unsaid(make) {
  const seen = (S.flags.said = S.flags.said || []);
  let s = '';
  for (let i = 0; i < 20; i++) {
    s = make();
    if (!seen.includes(s)) break;
  }
  seen.push(s);
  if (seen.length > 300) seen.shift();
  return s;
}
/* n null means you are the one talking; o is the game's outcome code */
function say(n, o, extra = {}) {
  const me = S.name.split(' ')[0];
  if (n) voiceOf(n);
  const young = age() < 18 || (n && n.age < 18),
    ctx = { me, young, who2: 'them', dirt: DIRT(), ...extra };
  return unsaid(() => {
    let k = o;
    if (n && !/^(ME|A|R|TAUNT|WORLD)_|^TOPIC|^BIO|^SCREAM/.test(o)) {
      if (!extra.peer && age() < 3) k = 'B_talk';
      else if (Math.min(extra.peer ? extra.peer.age : age(), n.age) < 13 && !/^CROWD|^ABOUT|^GOSSIP|^RE_/.test(o))
        k = MAD.test(o) ? 'K_mad' : HAPPY.test(o) ? 'K_happy' : 'K_meh';
      else if (young && /FLIRT_Y|NIGHT|SNEAK/.test(o)) k = 'GREET';
    }
    const style = n ? n.speechStyle : 'plain',
      swear = crude(n),
      line = talkFill(pick(F[k].split('~')), style, swear, ctx, Math.random);
    if (!n || /^K_|^B_|^ME_|^ART_|^TAUNT|^WORLD|^TOPIC|^BIO|^SCREAM/.test(k)) return line;
    const open = chance(0.08) ? pick(pool('open', style)) : '';
    let s = styled(line, n, Math.random);
    if (open && !/^(Oh|Look|Wow|Yeah|Nah|OKAY|Ha)/.test(s))
      s = open + ' ' + (open.endsWith(',') && !/^I\b|^I’/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
    /* a hot head in a foul mood adds one more */
    if (swear && MAD.test(o) && n.temper > 70 && chance(0.4)) s += ' ' + cap(pick(pool('x'))) + '.';
    return s;
  });
}
/* a question and three answers for it: warm, plain, rude */
const makeTopic = n => ({ q: say(n, 'TOPIC'), a: ['A_warm', 'A_plain', 'A_rude'].map(k => say(null, k)) });
/* a greeting word in their own language goes in front when you do not speak it */
function hello(n) {
  const l = LANGS[n.lang[0]];
  return l && l.hi && n.lang[0] !== 'en' && fluent(n.lang[0]) < 85 && age() >= 2 ? pick(l.hi) + '! ' : '';
}
