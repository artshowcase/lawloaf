/* ===== a consistent world: people live their own years, remember yours, and nothing outlives its owner ===== */
const WD_JOBS = {
  ambitious: ['junior lawyer', 'project manager', 'surgeon in training', 'startup founder', 'bank analyst'],
  plain: ['cook', 'nurse', 'teacher', 'driver', 'shop assistant', 'electrician', 'call centre agent', 'mechanic'],
};
const WD_BETRAYAL = ['cheated on me', 'found out you cheated', 'stiffed me', 'sabotaged me', 'tried to kill you off'];
const WD_ROMANCE = ['flirted', 'date', 'museum', 'said yes', 'asked me out'];
const WD_LOYAL = { loyal: 65, kind: 50, honest: 45, greedy: 10, cruel: 15, proud: 25 };
const wdAgeAt = t => Math.max(0, Math.floor(t / 12) - (S.younger || 0));

/* trust and resentment are read from what actually happened, so old saves need nothing new */
function wdRel(n) {
  let sore = 0,
    broke = 0;
  for (const e of n.mem || []) {
    if (e.w < 0) sore -= e.w * Math.max(0.25, 1 - (S.t - e.t) / 240);
    if (WD_BETRAYAL.includes(e.k)) broke++;
  }
  sore = Math.round(clamp(sore, 0, 100));
  const warm = (n.mem || []).reduce((a, e) => a + (e.w > 0 ? e.w : 0), 0),
    sparks = (n.mem || []).filter(e => WD_ROMANCE.includes(e.k)).length,
    /* attraction exists only between two adults who are not family */
    can = age() >= 18 && n.age >= 18 && !isKin(n);
  return {
    affection: Math.round(clamp(n.bond * 0.6 + warm * 0.8 + (n.cat === 'parent' ? 30 : 0) - sore * 0.4, 0, 100)),
    loyalty: Math.round(clamp((WD_LOYAL[n.trait] ?? 35) + n.bond * 0.4 + (isKin(n) ? 15 : 0) - sore * 0.6, 0, 100)),
    attraction: can
      ? Math.round(clamp((S.looks || 50) * 0.3 + sparks * 12 + (S.spouse === n.id ? 30 : 0) - sore * 0.5, 0, 100))
      : null,
    closeness: Math.round(clamp(n.bond, 0, 100)),
    trust: Math.round(clamp(50 + n.bond * 0.3 - sore * 0.5 - broke * 25, 0, 100)),
    resentment: sore,
    respect: Math.round(clamp(n.respect || 0, 0, 100)),
  };
}
/* the moments that mattered, strongest first */
const wdMemories = n =>
  (n.mem || []).filter(e => MEMKEY[e.k] && MEMSAY[e.k]).sort((a, b) => Math.abs(b.w) - Math.abs(a.w) || a.t - b.t);
const wdOld = n => wdMemories(n).find(e => S.t - e.t >= 24 && !e.told);
const wdSay = e => `I still think about ${MEMKEY[e.k][4]}. You were ${wdAgeAt(e.t)}.`;

/* ---------- their own lives ---------- */
function wdLive(n) {
  const a = n.age,
    t = n.trait,
    mine = S.spouse === n.id || n.official || n.rel,
    p = n.path || (n.path = { job: n.job || (a >= 23 && a < 65 ? pick(WD_JOBS.plain) : ''), uni: 0, love: 0, since: 0, kids: 0 }),
    out = (x, topic) => ({ x, topic });
  if (!n.job && p.job) n.job = p.job;
  const work = () => {
    p.job = n.job = pick(WD_JOBS[t === 'ambitious' || (t === 'clever' && chance(0.5)) ? 'ambitious' : 'plain']);
    return out(`started work as a ${p.job}`, `my new work as a ${p.job}`);
  };
  if (a === 6) return out('started school', 'my new school');
  if (a === 12) return out('moved up to secondary school', 'being the smallest in secondary school again');
  if (a === 18) {
    p.uni = t === 'lazy' ? chance(0.2) : chance(0.55);
    return p.uni ? out('started university', 'university and no sleep') : work();
  }
  if (a === 22 && p.uni) return work();
  if (a < 18) return null;
  if (a === 65) {
    p.job = n.job = '';
    return out('retired', 'learning how to be retired');
  }
  if (a < 65 && !(a < 22 && p.uni)) {
    if (!p.job && chance(0.4)) return work();
    if (p.job && S.t - (p.up ?? -99) >= 48 && chance(t === 'ambitious' ? 0.12 : 0.03)) {
      p.up = S.t;
      return out('got a promotion', 'the promotion and everything that came with it');
    }
    if (p.job && chance(t === 'lazy' ? 0.08 : 0.025)) {
      p.job = n.job = '';
      return out('lost their job', 'losing my job');
    }
  }
  if (!mine && !isKin(n) && a >= 21 && a < 60) {
    const love = p.love && p.love.n;
    if (!love && chance(0.1)) {
      p.love = { n: makeName(C(n.cn).nm, n.g === 'f' ? 'm' : 'f').first };
      p.since = S.t;
      return out(`started seeing ${p.love.n}`, `${p.love.n}, who I started seeing`);
    }
    if (love && !p.love.wed && S.t - p.since >= 24 && chance(0.15)) {
      p.love.wed = 1;
      return out(`married ${love}`, `married life with ${love}`);
    }
    if (love && p.love.wed && a < 42 && p.kids < 3 && chance(0.12)) {
      p.kids++;
      return out(`had a ${p.kids > 1 ? 'new ' : ''}baby`, 'the new baby and no sleep at all');
    }
    if (love && chance(t === 'loyal' ? 0.01 : 0.04)) {
      p.love = 0;
      return out(`split up with ${love}`, `the split with ${love}`);
    }
  }
  if (chance(t === 'greedy' ? 0.05 : 0.02)) return out('ran into money trouble', 'money, and the lack of it');
  return null;
}
function wdYear() {
  const kids = new Set(myKids().map(k => k.id));
  let news = 2,
    looked = 0;
  for (const n of Object.values(S.ppl)) {
    if (!n.alive || n.pr || kids.has(n.id) || ['staff', 'work', 'memorial'].includes(n.cat)) continue;
    /* this runs before the yearly ageing, so look at the age they are turning */
    n.age++;
    const ev = wdLive(n);
    n.age--;
    if (ev) {
      n.hist = [...(n.hist || []), { t: S.t, age: n.age + 1, ...ev }].slice(-12);
      if (news && (isKin(n) || n.bond >= 45)) {
        news--;
        logAdd(`${n.first} ${ev.x}.`);
        wdStory(`${n.name} ${ev.x}.`);
      }
    }
    /* close ties do not drift like strangers; the yearly loop takes 1 from everyone */
    if (S.spouse === n.id || (isKin(n) && n.bond > 0) || wdRel(n).loyalty >= 70) n.bond++;
    else if ((n.trait === 'proud' || n.trait === 'cruel') && wdRel(n).resentment > 20) n.bond = clamp(n.bond - 1, -100, 100);
    const old = !looked && n.bond > -100 && wdOld(n);
    if (old && S.t - old.t >= 60 && chance(0.15)) {
      looked = old.told = 1;
      const line = `${n.first} brought up ${MEMKEY[old.k][4].replace(/\bme\b/, 'them')} from when you were ${wdAgeAt(old.t)}.`;
      logAdd(line, old.w < 0 ? 'w' : 'g');
    }
  }
}
YEAR_HOOKS.unshift(wdYear);

const wdLifeBase = npceLife;
npceLife = p => {
  if (p.age < 6) return 'a toy I cannot find and a nap I do not want';
  const h = p.kind === 'npc' && p.who.hist?.at(-1);
  return h && S.t - h.t < 12 ? h.topic : wdLifeBase(p);
};
/* Claude is told what happened between you two and in their own life */
const wdAwareBase = npceAware;
npceAware = function (p) {
  const out = wdAwareBase(p);
  if (p.kind !== 'npc') return out;
  const n = p.who,
    r = wdRel(n);
  return [
    ...out,
    ...wdMemories(n)
      .slice(0, 5)
      .map(e => `Between you two, when they were ${wdAgeAt(e.t)}: ${MEMSAY[e.k].replace(/^You\b/, 'they')}`),
    ...(n.hist || []).slice(-4).map(h => `Your own life, at ${h.age}: ${h.x}`),
    `You trust them ${r.trust}/100, hold ${r.resentment}/100 resentment, affection ${r.affection}/100, loyalty ${r.loyalty}/100`,
  ];
};
const wdOpenBase = npceOpener;
npceOpener = function (p, deed) {
  const line = wdOpenBase(p, deed),
    e = !deed && p.kind === 'npc' && wdOld(p.who);
  if (!e) return line;
  e.told = 1;
  return `${line} ${wdSay(e)}`;
};
/* the offline reply engine gets the things it used to talk past */
const WD_JAB = /\b(hate (you|u)|useless|worthless|stupid|idiot|shut up|pathetic|you suck|annoying|boring)\b/i,
  WD_LOW =
    /\b(i (really )?miss|can(no|')?t sleep|i'?m (so )?(sad|lonely|scared|tired|stressed|anxious)|i feel (alone|lost|awful|bad)|passed away|\bdied)\b/i,
  WD_THEIRWORK = /what (do|did) (you|u) do\b|where (do|are) (you|u) work|what(\'s| is) your (job|work)\b|for (work|a living)/i;
const wdLocalBase = npceLocal;
npceLocal = function (p, said) {
  const r = wdLocalBase(p, said);
  if (p.kind !== 'npc') return r;
  const n = p.who,
    one = a => pick(a.filter(x => !p.cs.chat.slice(-8).some(m => m.who === 'them' && npceText(m).includes(x)))) || pick(a),
    say = (reply, delta = r.delta) => ({ ...r, reply, delta });
  if (/\bremember\b|our history|how long .*known/i.test(said)) {
    const m = wdMemories(n)
      .slice(0, 2)
      .map(e => `${MEMKEY[e.k][4].replace(/^./, c => c.toUpperCase())}. You were ${wdAgeAt(e.t)}.`);
    return say(m.length ? `Of course I do. ${m.join(' ')}` : 'Honestly? Nothing big has happened between us yet.');
  }
  if (WD_JAB.test(said))
    return say(
      one([
        'That stung. What did I do to you?',
        'Wow. Say that again when you mean it.',
        'I am not going to stand here for that.',
      ]),
      -5,
    );
  if (WD_LOW.test(said))
    return say(
      one([
        'I am sorry. Do you want to talk about it, or just not be alone for a bit?',
        'That sounds heavy. I am here. Start wherever you like.',
        'Come by this week. You should not be carrying that on your own.',
      ]),
      2,
    );
  if (/(lost|losing) your job/i.test(said))
    return say(
      n.hist?.at(-1)?.x === 'lost their job'
        ? 'Yeah. It stings more than I let on. Keep an ear out for me, would you?'
        : 'Lost my job? Not me. Who told you that?',
      2,
    );
  if (WD_THEIRWORK.test(said))
    return say(
      n.age < 18
        ? 'School, mostly. Ask me again in a few years.'
        : n.job
          ? `I work as a ${n.job}. Some days I even like it.`
          : n.age >= 65
            ? 'I am retired. I am very busy doing it.'
            : 'Between things at the moment. Looking.',
    );
  return r;
};

/* ---------- nothing outlives its owner ---------- */
const wdSaveBase = save;
save = function () {
  if (S && S.spouse && !S.ppl[S.spouse]?.alive) S.spouse = 0;
  return wdSaveBase();
};

/* ---------- your story, and theirs ---------- */
function wdStory(x, c = '') {
  if (!S || !S.log) return;
  const s = X().story || (X().story = S.log.filter(l => l.c === 'g' || l.c === 'b').reverse());
  if (s.at(-1)?.x !== x) s.push({ t: S.t, x, c });
  if (s.length > 300) s.splice(0, s.length - 300);
}
const wdLogBase = logAdd;
logAdd = function (text, cls) {
  if (cls === 'g' || cls === 'b') wdStory(text, cls);
  return wdLogBase(text, cls);
};
ACT.story = () => {
  const rows = [...(X().story || [])].reverse(),
    people = Object.values(S.ppl).filter(n => n.alive && !n.pr);
  let last = -1;
  sheet(
    `<div class="log"><h2>Life story</h2>${
      rows
        .map(l => {
          const a = wdAgeAt(l.t),
            head = a === last ? '' : `<h3>Age ${(last = a)}</h3>`,
            n = people.find(n => l.x.includes(n.name) || new RegExp(`^${n.first.replace(/\W/g, '\\$&')}\\b`).test(l.x));
          return `${head}<p class="${l.c}">${esc(l.x)}${n ? ` <button class="chip" data-a="person" data-p="${n.id}">${esc(n.first)}</button>` : ''}</p>`;
        })
        .join('') || '<p class="mut">Nothing worth telling yet. Age up.</p>'
    }</div><div class="mt">${btn('closeSheet', '', 'Close')}</div>`,
  );
};
ACT.person = id => {
  const n = S.ppl[id];
  if (!n) return;
  const r = wdRel(n),
    known = wdAgeAt(n.met || 0),
    list = (rows, none) => rows.join('') || `<p class="mut sm">${none}</p>`;
  sheet(`<div class="c">${avatarHTML(n, 96)}<h2>${esc(n.name)}</h2><div class="mut sm">${esc(n.role)} · ${n.age} · ${esc(n.trait)}${n.job ? ' · ' + esc(n.job) : ''}${n.alive ? '' : ' · passed away'} · known since you were ${known}</div></div>
  <div class="card sm">${meter(r.closeness, 'Closeness', 'good')}${meter(r.trust, 'Trust', 'good')}${meter(r.resentment, 'Resentment', 'bad')}${meter(r.respect, 'Respect', '')}${meter(r.affection, 'Affection', 'good')}${meter(r.loyalty, 'Loyalty', 'good')}${r.attraction === null ? '' : meter(r.attraction, 'Attraction', '')}</div>
  <div class="card log"><h3>Between you</h3>${list(
    [...(n.mem || [])]
      .filter(e => MEMSAY[e.k])
      .reverse()
      .slice(0, 12)
      .map(e => `<p class="${e.w < 0 ? 'b' : 'g'}">Age ${wdAgeAt(e.t)}: ${esc(MEMSAY[e.k])}</p>`),
    'Nothing yet.',
  )}</div>
  <div class="card log"><h3>Their life</h3>${list(
    [...(n.hist || [])].reverse().map(h => `<p>At ${h.age}: ${esc(h.x)}</p>`),
    'Nothing new that you know of.',
  )}</div>
  ${n.alive ? btn('chat', n.id, 'Back to ' + esc(n.first)) : ''}<div class="mt">${btn('closeSheet', '', 'Close')}</div>`);
};
const wdChatBase = chatSheet;
chatSheet = function (n, lines, res) {
  wdChatBase(n, lines, res);
  $('#sheetRoot .grid')?.insertAdjacentHTML('beforebegin', btn('person', n.id, 'Their story', 'trust, history, their life'));
};
const wdViewBase = VIEW.life;
VIEW.life = el => {
  wdViewBase(el);
  el.querySelector('.card.log')?.insertAdjacentHTML('beforebegin', btn('story', '', 'Life story', 'every year that mattered'));
};

const wdCardBase = npcCard;
npcCard = function (n) {
  const h = n.alive && n.hist?.at(-1);
  return h ? wdCardBase(n).replace(/<\/small>/, ` · ${esc(h.x)}</small>`) : wdCardBase(n);
};

/* ---------- wordless chatter: plays only recorded clips named assets/sfx/chat*.mp3 ---------- */
let wdLastClip = '';
function wdChatter() {
  const clips = Object.keys(SFX_FILES).filter(k => /^chat\d/.test(k));
  if (SET.chatOff || !clips.length) return;
  wdLastClip = pick(clips.filter(k => k !== wdLastClip).concat(clips.length > 1 ? [] : clips));
  try {
    playFile(wdLastClip, SET.cvol ?? 0.15);
  } catch (e) {}
}
const wdAnswerBase = npceAnswer;
npceAnswer = function (...args) {
  return wdAnswerBase(...args).then(r => (wdChatter(), r));
};
let wdSong = null;
/* starts on a tap, because phones only allow sound after one */
function wdMusic() {
  const k = Object.keys(SFX_FILES).find(k => /^music/.test(k));
  if (wdSong) {
    wdSong.gain.gain.value = SET.musicOff ? 0 : (SET.mvol ?? 0.15);
    return;
  }
  if (!k || SET.musicOff) return;
  const a = audio(),
    gain = a.createGain();
  wdSong = { gain };
  gain.gain.value = SET.mvol ?? 0.15;
  gain.connect(a.destination);
  a.decodeAudioData(Uint8Array.from(atob(SFX_FILES[k]), c => c.charCodeAt(0)).buffer).then(buf => {
    const src = a.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(gain);
    src.start();
  });
}
document.addEventListener('click', () => {
  try {
    wdMusic();
  } catch (e) {}
});
ACT.setMusic = () => {
  SET.musicOff = !SET.musicOff;
  saveSet();
  wdMusic();
  render();
};
ACT.setChat = () => {
  SET.chatOff = !SET.chatOff;
  saveSet();
  render();
};
ACT.setVol = p => {
  const [k, d] = p.split('|');
  SET[k] = clamp(+((SET[k] ?? (k === 'vol' ? 0.25 : 0.15)) + +d).toFixed(2), 0.05, 1);
  saveSet();
  wdMusic();
  render();
};
