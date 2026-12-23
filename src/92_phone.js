/* ===== your phone: social, dating, contacts, grudges ===== */
const social = () => (X().social = X().social || { f: between(30, 200), posts: [], y: -1, n: 0 });
const PHPOSTS = [
  ['selfie', 'Post a selfie', () => (S.looks - 40) * 3 + 40],
  ['opinion', 'Share a hot opinion', () => (S.stats.C - 40) * 4],
  ['flex', 'Flex your money', () => tl() * 400 - 60],
  ['rant', 'Rant at 2am', () => -40],
  ['good', 'Post a good deed', () => Math.max(0, S.m) * 3],
];
const HANDLES = [
  '@soggy_toast',
  '@notyourlawyer',
  '@mango.wars',
  '@auntie_wifi',
  '@gym_goblin',
  '@dr_nap',
  '@pixel.pete',
  '@certified_menace',
  '@lolo_and_coffee',
  '@the_real_ken',
  '@sleepyfox',
  '@banana.court',
  '@kween_bee',
  '@uncle_memes',
  '@ratio_queen',
  '@just_vibes_77',
];
const COMMENTS = {
  selfie: L(`okay the lighting is doing crimes
who gave you permission
my mum says you look well fed. that is a compliment
the eyebrows have filed for independence
10/10 would swipe
is this your court face
delete this, I was not emotionally ready
you look like you charge per hour
the confidence is louder than the photo
new profile picture energy
bro discovered angles
screenshotting for research
why is the background judging me
I'd let you handle my divorce`),
  opinion: L(`ratio
finally someone said it
this is the worst thing I've read since breakfast
sir this is a wifi network
I agree and I'm annoyed about it
source: trust me
my uncle has the same view and he lives in a shed
saving this to argue with later
run for office immediately
block me so I can't read more
you're not wrong, you're just loud
the comments are about to be a war
pineapple argument next please
I changed my mind halfway through reading`),
  flex: L(`must be nice. MUST be nice.
adopt me
I have eaten rice for nine days, thank you
which bank did you befriend
the watch costs more than my street
humble yourself immediately
can I borrow forty
tax office has entered the chat
it's giving inheritance
I'm not jealous I'm just typing angrily
my landlord wants to know your location
a yacht? in this economy?`),
  rant: L(`bestie go to sleep
screenshotted. blackmail later
the typos are telling a story
you ok?? drink water
this is art
your lawyer is crying somewhere
do not delete this it's my favourite thing
who hurt you and can I have their number
2am you is a different species
the group chat is feasting
I relate and I'm scared
sending a hug and a mute button`),
  good: L(`okay you made me cry at work
protect this person
faith in people: 4% restored
pr stunt but a nice one
my gran says you may marry anyone in our family
this is why I follow you
more of this less yelling
saint behaviour
I donated too because of you
the algorithm actually did something nice`),
};
function phoneSheet() {
  const s = social();
  const b = (a, p, l, sub) => btn(a, p, l, sub);
  sheet(
    `<h2>📱 Phone</h2><p class="mut sm">${s.f.toLocaleString()} followers</p>${b('socialOpen', '', '💬 Social media', 'post and read the comments')}${age() >= 18 ? b('lvSwipe', '', '❤️ Dating app', 'swipe, choose who you want to see') + b('hub', 'love', '💍 Your relationships', 'matches, marriage, children') : ''}${b('tv', '', '📺 News', 'reporters, world and markets')}${age() >= 18 ? b('grudges', '', '🗡️ Grudges', foes().filter(f => !f.done).length + ' open') + b('one', 'casino', '🎰 Casino', 'slots, cards, roulette, horses') + b('hub', 'market', '📈 Money', 'market, bank, assets') : ''}${canArm() || arsenal().n ? b('arsenal', '', '☢️ Arsenal', arsenal().n + ' warhead(s)') : ''}${btn('closeSheet', '', 'Put it away')}`,
  );
}
ACT.phone = () => phoneSheet();
function socialSheet(note) {
  const s = social();
  sheet(
    `<h2>💬 Social media</h2><p class="mut sm">${s.f.toLocaleString()} followers</p>${note || ''}${PHPOSTS.map(p => btn('post', p[0], p[1])).join('')}${s.posts.map(p => `<div class="card"><b>${esc(p.t)}</b><div class="sm mut">❤️ ${p.likes.toLocaleString()}</div>${p.c.map(c => `<div class="sm"><b>${esc(c[0])}</b> ${esc(c[1])}</div>`).join('')}</div>`).join('')}${btn('phone', '', '← Phone')}`,
  );
}
ACT.socialOpen = () => socialSheet();
ACT.post = k => {
  const p = PHPOSTS.find(p => p[0] === k),
    s = social();
  if (!p || age() < 13) return toast('Too young for that app');
  if (s.y !== age()) {
    s.y = age();
    s.n = 0;
  }
  if (s.n >= 4) return toast('The internet needs a break from you this year');
  s.n++;
  const reach = Math.max(1, Math.round(s.f * (0.2 + rnd() * 0.8) + S.fame * between(5, 50))),
    viral = chance(0.08),
    gain = Math.round((p[2]() + between(-30, 90)) * (viral ? 25 : 1));
  s.f = Math.max(0, s.f + gain);
  const c = [];
  for (let i = 0; i < 3; i++) c.push([pick(HANDLES), fresh('sm_' + k, COMMENTS[k])]);
  s.posts.unshift({ t: p[1] + (viral ? ' 🔥 went viral' : ''), likes: viral ? reach * 20 : reach, c });
  if (s.posts.length > 6) s.posts.length = 6;
  if (s.f > 1e4) fx({ fame: 1 });
  if (k === 'rant') fx({ pub: -1, hap: 3 });
  if (k === 'good') fx({ pub: 1 });
  save();
  socialSheet(`<p>${gain >= 0 ? '+' : ''}${gain.toLocaleString()} followers</p>`);
};
