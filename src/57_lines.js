/* ===== scripted NPC lines by age and relationship (no repeat until the group is used up) + age/mood thoughts ===== */
const LINES = {
  baby: [
    'Look who is awake!',
    'Come here, little one.',
    'Did you just say a word?',
    'No, that does not go in your mouth.',
    'One more spoonful, please.',
    'You have your grandmother’s eyes.',
    'Shh, it is only the rain.',
    'Who made this mess? As if I don’t know.',
    'Walk to me. You can do it.',
    'Time for a nap, for both of us.',
  ],
  child: [
    'What did you learn today?',
    'Shoes off at the door.',
    'You can tell me anything, you know.',
    'Homework first, then play.',
    'I saw that drawing. It is going on the wall.',
    'Money does not grow on trees, {me}.',
    'Were you kind to someone today?',
    'Bedtime. No bargaining, little lawyer.',
    'Help me carry these bags.',
    'I am proud of how you tried.',
  ],
  teen: [
    'Who were you texting at midnight?',
    'Be home by ten.',
    'Your room has its own weather now.',
    'Have you thought about after school?',
    'I was your age once, believe it or not.',
    'Eat something that is not from a packet.',
    'You don’t have to be perfect.',
    'We need to talk about your grades.',
    'Call me if you need a ride. No questions.',
    'You are starting to sound like me.',
  ],
  grown: [
    'You never call anymore.',
    'Are you sleeping enough?',
    'I told the neighbors you are a big deal now.',
    'Do not lend money you cannot lose.',
    'When are you visiting?',
    'I saw your name in the news. Explain.',
    'Your old room is still there.',
    'Power changes people. Don’t let it.',
    'I kept your first school report.',
    'Are you happy, {me}? Really?',
  ],
  kidmate: [
    'Want to share my crayons?',
    'You be the dragon this time.',
    'I lost a tooth!',
    'Race you to the gate.',
    'My dog can sit. Almost.',
    'Sit with me at lunch?',
    'That was my swing.',
    'I made you a paper crown.',
    'Do you know any secrets?',
    'Let’s build the biggest tower ever.',
  ],
  teenmate: [
    'Did you do question four?',
    'The teacher totally hates me.',
    'Party on Friday. You in?',
    'Don’t look now, but they are staring at you.',
    'I failed. My parents will explode.',
    'Cover for me if anyone asks.',
    'Our team needs one more player.',
    'I heard you signed up for debate.',
    'Can I copy just the format?',
    'Where do you see yourself in ten years?',
  ],
  friend: [
    'I had a dream you owed me money. Explain yourself.',
    'Food is on me. Don’t get used to it.',
    'I got the job!',
    'Can I be honest? You look tired.',
    'Remember that terrible haircut?',
    'I need help moving on Saturday.',
    'You disappeared on us.',
    'I would hide a lot for you. Not everything.',
    'Tell me the good news first.',
    'Still friends, even when you are famous?',
  ],
  partner: [
    'How was your day, honestly?',
    'You forgot, didn’t you?',
    'Let’s go somewhere with no phones.',
    'I saved you the last piece.',
    'Your work is taking all of you.',
    'I like us like this.',
    'Where is this going?',
    'My parents want to meet you.',
    'Dance with me. There is no music, so what?',
    'Promise me you are not in trouble.',
  ],
  work: [
    'The judge is in a mood today.',
    'Did you read the new filing?',
    'I covered your meeting. You owe me.',
    'The coffee machine died. Send help.',
    'That client is lying to us.',
    'Partners are watching you.',
    'Lunch? I need to complain.',
    'Your closing was sharp.',
    'Don’t put that in an email.',
    'There’s an opening upstairs.',
  ],
  rival: [
    'Enjoy it while it lasts.',
    'I know what you did last quarter.',
    'Lucky win.',
    'The voters will see through you.',
    'Care to make this interesting?',
    'You are better than I expected. Annoying.',
    'My lawyers say hello.',
    'We could work together, just once.',
    'I never forget a favor or an insult.',
    'See you on the ballot.',
  ],
  stranger: [
    'Are you the one from the news?',
    'Could I get a photo?',
    'I have a business idea, two minutes only.',
    'My cousin says you went to school together.',
    'People like you never wait in line.',
    'You helped my street. Thank you.',
    'Can you spare anything?',
    'I voted for you. Don’t waste it.',
    'You look shorter on TV.',
    'Sign this for my kid?',
  ],
  prison: [
    'You actually came.',
    'The food is as bad as they say.',
    'Is my family all right?',
    'I did not do all of it.',
    'Time moves strangely in here.',
    'Send books, not advice.',
    'Who’s living in my flat?',
    'My hearing is next month.',
    'Don’t end up in here, {me}.',
    'Will you write?',
  ],
};
const lineGroup = n => {
  if (n.pr) return 'prison';
  const a = age();
  if (n.cat === 'parent') return a <= 3 ? 'baby' : a <= 11 ? 'child' : a <= 17 ? 'teen' : 'grown';
  if (n.id === S.spouse || n.rel === 'dating') return 'partner';
  if (n.cat === 'rival') return 'rival';
  if (a <= 11 && n.age <= 12) return 'kidmate';
  if (a <= 17 && n.age <= 18) return 'teenmate';
  if (n.cat === 'friend') return 'friend';
  if (n.cat === 'work') return 'work';
  return n.age >= 18 && a >= 18 && (tl() > 0 || S.fame >= 20) ? 'stranger' : null;
};
function lineFor(n) {
  const g = lineGroup(n);
  if (!g) {
    n.line = null;
    return [];
  }
  const u = (S.used = S.used || {});
  let seen = u[g] || [];
  let left = LINES[g].map((t, i) => i).filter(i => !seen.includes(i));
  if (!left.length) {
    seen = [];
    left = LINES[g].map((t, i) => i);
  }
  const i = pick(left);
  u[g] = seen.concat(i);
  n.line = [g, i];
  return [npcLine(n, LINES[g][i].replace('{me}', S.name.split(' ')[0]))];
}
const qaOf = n => (n.line ? QA[n.line[0]][n.line[1]].split('~').map(x => x.split('>')) : null);
const me1 = t => t.replace('{me}', S.name.split(' ')[0]);
/* answers are shuffled per line so the warm one is not always first; index 0 warm, 1 plain, 2 cold */
function replyBtns(n) {
  const q = qaOf(n);
  if (!q || age() < 3 || n.said === S.t) return '';
  const r = hrand(n.id + ':' + n.line.join()),
    o = [0, 1, 2].map(i => [r(), i]).sort((a, b) => a[0] - b[0]);
  return `<div class="mt">${o.map(([, i]) => btn('reply', n.id + '|' + i, esc(q[i][0]))).join('')}</div>`;
}
ACT.reply = p => {
  const [id, i] = p.split('|'),
    n = S.ppl[id],
    q = n && qaOf(n);
  if (age() < 3 || !q || !q[+i] || n.said === S.t) return;
  n.said = S.t;
  const [mine, theirs] = q[+i],
    d = +i === 0 ? 3 : +i === 1 ? (n.trait === 'honest' ? 2 : 0) : -3;
  n.bond = clamp(n.bond + d, -100, 100);
  if (d) remember(n, d > 0 ? 'a good talk' : 'a sharp answer', d, 'talk');
  save();
  const html = `<div class="card sm"><b>You:</b> ${esc(me1(mine))}<br><b>${esc(n.first)}:</b> ${esc(me1(theirs))}<div class="mut">${d > 0 ? 'Bond +' + d : d < 0 ? 'Bond ' + d : 'No change'}</div></div>`;
  if (n.pr) prisonSheet(n, html);
  else chatSheet(n, [npcLine(n, me1(LINES[n.line[0]][n.line[1]]))], html);
};
const AGETH = {
  baby: ['Big shapes. Warm voice.', 'Where did the spoon go?', 'The floor is very interesting.'],
  kid: ['Is the dark bigger at night?', 'I want to be first.', 'Why do adults whisper?'],
  teen: ["Everyone saw that, didn't they?", 'Who am I supposed to be?', "One day I'll leave this town."],
  adult: ['Rent is due again.', 'Is this the life I chose?', 'I should call home.'],
  old: ['The stairs got longer.', 'Who will remember this?', "I'd do some of it differently."],
  poor: ['Count it again.', 'Skip lunch or the bus?'],
  rich: ['Who likes me for me?', 'Another invitation.'],
  crime: ['Was that a siren?', 'Act normal.'],
  sick: ["It's probably nothing. Probably."],
  office: ['Every choice makes an enemy.'],
};
function thoughtPool() {
  const a = age(),
    p = [...AGETH[a < 4 ? 'baby' : a < 12 ? 'kid' : a < 18 ? 'teen' : a < 65 ? 'adult' : 'old']];
  if (a >= 18 && S.cash < 500) p.push(...AGETH.poor);
  if (tl() > 0) p.push(...AGETH.rich);
  if (S.rep.und > 20) p.push(...AGETH.crime);
  if (S.flags.ill) p.push(...AGETH.sick);
  if (S.pres) p.push(...AGETH.office);
  if (a >= 6 && S.hap < 35) p.push('Everything feels heavy lately.', 'When did I last laugh?');
  if (a >= 6 && S.hap > 80) p.push('Today is a good day.');
  if (a >= 18 && S.job === 'Lawyer') p.push('The file is still on my desk.', 'What did the witness leave out?');
  if (S.log[0] && a >= 8 && S.t - S.log[0].t < 12) p.push('I keep thinking about it: ' + S.log[0].x);
  return p;
}
const mindNow = () => {
  const p = thoughtPool();
  return p[Math.floor(hrand('mind' + S.id + S.t)() * p.length)];
};
