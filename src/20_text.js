/* ===== text: names, languages, dialects ===== */
/* ---- name registry: nobody you have met shares a first name or a full name ---- */
class NameSet extends Set {
  toJSON() {
    return [...this];
  }
}
const CLICHE = /^(marcus|elena|liam|chloe)$/i;
const NameDeck = {
  all: {},
  /* every culture pooled together, for when one country runs out */
  every(k) {
    return (this.all[k] ||= [...new Set(Object.values(NAMES).flatMap(p => p[k]))]);
  },
  first(p, g) {
    const own = x => (g === 'f' ? x.f : g === 'm' ? x.m : [...x.m, ...x.f]),
      used = usedNames('usedFirstNames'),
      me = (S.name || '').split(' ')[0],
      free = l => l.filter(n => n !== me && !used.has(n) && !CLICHE.test(n));
    let f = free(own(p));
    if (!f.length) f = free(own({ m: this.every('m'), f: this.every('f') }));
    if (f.length) return pick(f);
    /* every single name is taken: join two */
    let two;
    do two = pick(own(p)) + '-' + pick(own({ m: this.every('m'), f: this.every('f') }));
    while (used.has(two));
    return two;
  },
  claim(n) {
    usedNames('usedFirstNames').add(n.first);
    usedNames('usedFullNames').add(n.name);
  },
};
function usedNames(k) {
  if (S[k] instanceof NameSet) return S[k];
  const fresh = !S[k];
  S[k] = new NameSet(S[k] || []);
  if (fresh) seedNames();
  return S[k];
}
/* older saves: register everyone once, and give a duplicate stranger a new name */
function seedNames() {
  const firsts = usedNames('usedFirstNames'),
    fulls = usedNames('usedFullNames');
  if (S.name) {
    firsts.add(S.name.split(' ')[0]);
    fulls.add(S.name);
  }
  const all = Object.values(S.ppl || {}).sort((a, b) => isKin(b) - isKin(a));
  for (const n of all) {
    if (firsts.has(n.first) && n.alive && !isKin(n)) rename(n);
    NameDeck.claim(n);
  }
}
/* a draw does not reserve anything until claim(): passers-by and swipe cards use it freely */
function makeName(nm, g) {
  const p = NAMES[nm] || NAMES.en,
    first = NameDeck.first(p, g),
    taken = usedNames('usedFullNames');
  /* surnames are not reused either; family is given theirs by hand */
  const lasts = new Set([...taken].map(f => f.slice(f.indexOf(' ') + 1)));
  let last = pick(p.l);
  for (let i = 0; i < 80 && lasts.has(last); i++) last = pick(i < 30 ? p.l : NameDeck.every('l'));
  return { first, last, full: first + ' ' + last };
}
const LNAME = c => (LANGS[c] || {}).name || c.toUpperCase();
const hasPack = c => !!LANGS[c];
function fluent(c) {
  return S.lang[c] ?? 0;
}
function initLang(country) {
  const l = C(country).lang;
  S.lang = {};
  l.forEach((c, i) => (S.lang[c] = i ? 60 + R(30) : 95));
  S.lang.en = Math.max(S.lang.en || 0, l.includes('en') ? 95 : 30 + R(30));
}
function dialFor(c, age, cls) {
  const pool = [];
  const map = {
    'United Kingdom': 'uk_london',
    Ireland: 'ie',
    Australia: 'au',
    'New Zealand': 'nz',
    Canada: 'ca',
    'United States': 'us_gen',
    Nigeria: 'ng',
    Ghana: 'ng',
    Philippines: 'ph',
    India: 'in',
    Singapore: 'sg',
    Malaysia: 'sg',
    'South Africa': 'za',
    Jamaica: 'jm',
  };
  const base = map[c] || 'neutral';
  pool.push(base);
  if (age < 22) pool.push('gen_z', 'teen');
  if (age > 62) pool.push('boomer');
  if (cls === 'rich') pool.push('posh', 'corp');
  if (cls === 'crim') pool.push('street');
  if (cls === 'acad') pool.push('acad');
  return pick(pool);
}
/* display: both (default) | trans | native, honouring fluency; low fluency means you only catch part */
function bubbleHTML(sp, me) {
  const m = SET.lm,
    hide = sp.fl >= 85 && sp.lang !== 'en';
  const part = !me && sp.fl < 30 && sp.lang !== 'en' && chance(0.4) ? '<small>(you catch only part of it)</small>' : '';
  if (m === 'trans' || sp.lang === 'en')
    return `<div class="bub ${me ? 'me' : ''}">${esc(sp.lang === 'en' ? sp.t : sp.en)}${part}</div>`;
  const tr = m === 'native' || hide ? '' : `<small>${esc(sp.en)}</small>`;
  return `<div class="bub ${me ? 'me' : ''}" ${sp.rtl ? 'dir="rtl"' : ''}>${esc(sp.t)}${sp.rom ? `<small>${esc(sp.rom)}</small>` : ''}${tr}${part}</div>`;
}
/* picking up a language: each year spent speaking it raises fluency */
function learnLang(c, amt) {
  S.lang[c] = clamp((S.lang[c] || 0) + amt);
}
