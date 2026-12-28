/* ===== people remember: what they recall about you, a "let me think" that gets answered, and museum dates ===== */
/* memory key: [how the list words it, what they bring up next time you talk] */
const MEMSAY = {
  gift: ['You gave a gift', 'I still have that thing you gave me.'],
  'awkward gift': ['Your gift was awkward', 'About that present... what was it meant to be?'],
  flirted: ['You flirted', 'I keep thinking about what you said last time.'],
  'rejected you': ['A flirt that went badly', 'You came on a bit strong before.'],
  'insulted you': ['You insulted them', 'I have not forgotten what you called me.'],
  'threatened you': ['You threatened them', 'Stay where I can see your hands.'],
  chat: ['You talked', 'We were in the middle of something last time.'],
  joke: ['Your joke landed', 'I told your joke to someone. They laughed.'],
  'bad joke': ['Your joke flopped', 'Please do not do the joke again.'],
  'a good talk': ['A good talk', 'What you said last time stayed with me.'],
  'a sharp answer': ['A sharp answer', 'You were rude to me last time.'],
  'cheated on me': ['You cheated', 'You think I forgot? I did not.'],
  'became friends': ['Became friends', 'Glad we became friends.'],
  'asked me out': ['You asked them out', 'About your question...'],
  date: ['Went on a date', 'Last night out was nice.'],
  museum: ['Museum date', 'I keep thinking about {x}.'],
  'said yes': ['Said yes to you', 'Hi, you.'],
};
const stageOf = b =>
  b < -20 ? 'Hostile' : b < 10 ? 'Stranger' : b < 30 ? 'Acquaintance' : b < 55 ? 'Friendly' : b < 80 ? 'Close' : 'Devoted';
const memText = (e, i) => ((MEMSAY[e.k] || [e.k, ''])[i] || '').replace('{x}', e.x || 'that painting');
const whenAgo = t => (S.t - t < 1 ? 'just now' : S.t - t < 12 ? 'this year' : Math.floor((S.t - t) / 12) + 'y ago');
function memCard(n) {
  if (age() < 4) return '';
  const last = [...(n.mem || [])].reverse().slice(0, 5);
  return `<div class="card sm memc">${meter(clamp(n.bond), 'You two: ' + stageOf(n.bond), n.bond >= 30 ? 'good' : n.bond < -20 ? 'bad' : '')}${n.pend != null ? `<p><b>${esc(n.first)} is still thinking about your question.</b></p>` : ''}${last.length ? `<p class="mut">${esc(n.first)} remembers</p>${last.map(e => `<div class="rowx"><span>${esc(memText(e, 0))}</span><small class="mut">${whenAgo(e.t)}</small></div>`).join('')}` : ''}</div>`;
}
/* the newest thing they have not mentioned yet */
function recallLine(n) {
  const e = (n.mem || [])[n.mem.length - 1];
  if (!e || age() < 6 || n.age < 6) return '';
  const id = e.k + e.t;
  if (n.recalled === id || !memText(e, 1)) return '';
  n.recalled = id;
  return npcLine(n, memText(e, 1));
}
/* yes at bond + 10 per date of 45 or more, no below 10, otherwise still thinking */
function answerAsk(n) {
  if (n.pend == null || !adultPair(n)) return '';
  const score = n.bond + 10 * (n.dates || 0);
  if (score >= 45) {
    delete n.pend;
    n.official = 1;
    n.rel = 'dating';
    n.bond = clamp(n.bond + 10, -100, 100);
    remember(n, 'said yes', 12);
    logAdd(n.first + ' said yes. You are together.', 'g');
    fx({ hap: 10 });
    return npcLine(n, 'I thought about it. Yes.');
  }
  if (n.bond < 10) {
    delete n.pend;
    logAdd(n.first + ' said no.', 'b');
    return npcLine(n, 'I thought about it. No. I am sorry.');
  }
  return npcLine(n, n.dates || 0 ? 'Nearly. I want one more day with you.' : 'I have not decided. Take me somewhere first.');
}
YEAR_HOOKS.unshift(() => {
  for (const n of Object.values(S.ppl))
    if (n.alive && n.pend != null) logAdd(n.first + ' is still thinking about your question. Talk to them.');
});

/* ---- museum dates ---- */
const MUSEUM_SAY = [
  ['It looks lonely. I like it.', 'You see that too? Most people walk past.', ['honest', 'loyal', 'lazy']],
  ['I could paint that.', 'You absolutely could not.', ['proud']],
  ['I wonder what it sells for.', 'Ha. Always thinking about money.', ['greedy']],
];
function museumSheet(n) {
  const i = Math.floor(hrand(n.id + 'mus' + S.t + (n.dates || 0))() * ART.length);
  sheet(
    `<div class="c museum"><small class="mut">City museum · with ${esc(n.first)}</small><div class="frame">${spr('art', i, 180)}</div><h3>${esc(ART[i])}</h3></div>${npcLine(n, pick(['What do you think of this one?', 'Be honest. Do you get it?', 'This one stopped me. You?']))}${MUSEUM_SAY.map((m, k) => btn('museumSay', n.id + '|' + i + '|' + k, m[0])).join('')}`,
    { lock: true },
  );
}
ACT.museumSay = v => {
  const [id, i, k] = String(v).split('|'),
    n = S.ppl[id],
    say = MUSEUM_SAY[+k];
  if (!n || !say || !adultPair(n) || !ART[+i]) return;
  const hit = say[2].includes(n.trait) || +k === 0;
  n.bond = clamp(n.bond + (hit ? 6 : 2), -100, 100);
  remember(n, 'museum', hit ? 8 : 3, ART[+i]);
  save();
  render0();
  const after = answerAsk(n);
  save();
  chatSheet(n, [npcLine(n, say[0], true), npcLine(n, hit ? say[1] : 'Hm. If you say so.'), after], '');
};
/* dinner or museum, with a partner or with someone you are trying to win */
function goOut(n, kind) {
  if (n.bond < 0) return chatSheet(n, [npcLine(n, 'Go out with you? No.')], '');
  const price = cost(kind === 'museum' ? 60 : 200);
  if (!pay(price)) return toast('You cannot afford it');
  const again = n.dated === S.t;
  n.dated = S.t;
  n.dates = (n.dates || 0) + (again ? 0 : 1);
  n.bond = clamp(n.bond + (again ? 1 : 9), -100, 100);
  fx({ hap: 3 });
  save();
  render0();
  if (kind === 'museum') return museumSheet(n);
  remember(n, 'date', 6);
  const after = answerAsk(n);
  save();
  chatSheet(
    n,
    [
      npcLine(n, 'Dinner. My treat.', true),
      npcLine(n, pick(['You clean up nicely.', 'Do we have to go home yet?', 'I am stealing your fries.'])),
      after,
    ],
    '',
  );
}
