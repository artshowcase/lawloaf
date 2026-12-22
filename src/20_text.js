/* ===== text: names, languages, dialects ===== */
function makeName(nm, g) {
  const p = NAMES[nm] || NAMES.en;
  const first = pick(g === 'f' ? p.f : g === 'm' ? p.m : [...p.m, ...p.f]);
  const last = pick(p.l);
  /* East Asian + Hungarian-style naming puts the family name first in local text */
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
function dialectify(t, id, mood) {
  const d = DIAL[id] || DIAL.neutral;
  let o = t;
  for (const [re, to] of d.repl || []) o = o.replace(new RegExp(re, 'gi'), to);
  if (d.fill && d.fill.length && chance(0.35)) o = pick(d.fill) + ' ' + o.charAt(0).toLowerCase() + o.slice(1);
  if (d.tags && d.tags.length && chance(0.35)) o = o.replace(/[.!?]$/, '') + ', ' + pick(d.tags) + (mood < -30 ? '!' : '.');
  if (d.low) o = o.replace(/^./, c => c.toLowerCase());
  return o;
}
/* a spoken line: {t:what is shown big, en:translation, rom:romanisation, rtl, lang} */
function speak(n, intent) {
  const mood = n.mood || 0;
  let lc = n.lang[0],
    pack = LANGS[lc];
  const mine = fluent(lc);
  let arr = pack && pack.p[intent];
  if (!arr || !arr.length) {
    lc = 'en';
    pack = LANGS.en;
    arr = pack.p[intent] || pack.p.greet;
  }
  const L = pick(arr);
  const native = lc === 'en' ? dialectify(L[0], n.dial || 'neutral', mood) : L[0];
  return { t: native, en: L[1], rom: L[2] || '', rtl: !!pack.rtl, lang: lc, fl: lc === 'en' ? 100 : mine, lname: LNAME(lc) };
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
