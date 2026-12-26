/* ===== facial hair, hairlines and the barber ===== */
const BEARDS = [
  ['', 'Clean shave'],
  ['stubble', 'Stubble'],
  ['mustache', 'Mustache'],
  ['goatee', 'Goatee'],
  ['soul', 'Soul patch'],
  ['chinstrap', 'Chinstrap'],
  ['full', 'Full beard'],
];
const lookSeed = k => k.s * 31 + k.e * 17 + k.b * 13 + k.c * 7 + (k.h || '').charCodeAt(3) + (k.h || '').length * 5 || 0;
/* grows in on men from 18 and settles into a style at 22; once the barber has been used, that choice stays */
function beardOf(k, g, a) {
  if (a < 18 || g !== 'm') return '';
  if (k.bd !== undefined) return k.bd;
  const mine = ['', '', '', 'stubble', 'stubble', 'mustache', 'goatee', 'soul', 'chinstrap', 'full'][lookSeed(k) % 10];
  return a < 22 ? (mine ? 'stubble' : '') : mine;
}
/* women are never bald unless cancer treatment took their hair */
function hairOf(o, k, g) {
  const f = o.flags;
  if (f && f.cancer && f.ill) return '';
  if (k.h || g !== 'f') return k.h;
  const pool = HAIRIDS.filter(i => HAIR[i].g === 'f');
  return pool[(lookSeed(k) || 0) % pool.length];
}
const barberFee = () => Math.max(5, Math.round(30 * econ()));
ACT.barber = () => {
  if (age() < 18) return;
  const now = beardOf(S.look, S.gender, age());
  sheet(
    `<h2>💈 Barber</h2><p class="sm mut">A visit costs ${money(barberFee())}.</p><div class="c">${avatarHTML(S, 130)}</div><div class="grid">${BEARDS.map(([k, n]) => `<button class="tile ${now === k ? 'on' : ''}" data-a="shave" data-p="${k}" aria-pressed="${now === k}">${avatarHTML({ look: { ...S.look, bd: k }, g: 'm', age: age() }, 56)}<br>${n}</button>`).join('')}</div>${btn('closeSheet', '', 'Done')}`,
  );
};
ACT.shave = k => {
  if (age() < 18 || !BEARDS.some(b => b[0] === k) || beardOf(S.look, S.gender, age()) === k) return;
  if (!pay(barberFee())) return toast('You cannot afford the barber.');
  S.look.bd = k;
  save();
  render();
  ACT.barber();
};
YEAR_HOOKS.unshift(a => {
  if (a === 18 && S.gender === 'm' && beardOf(S.look, 'm', 22))
    logAdd('You are starting to grow facial hair. The barber can shave it.');
});
