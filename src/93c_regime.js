/* ===== a closed state: the government decides what you may do, leadership is a bloodline, the way out is escape ===== */
const royal = () => !!X().dynasty || hrand(S.id + 'royal')() < 0.01;
const shut = () => !!S && !!S.flags && S.loc === 'North Korea' && !royal();
/* refused on the spot; children's games, school, the army, medicine, family and friends stay */
const BANNED =
  /^(casino$|sport$|sp[A-Z]|box[A-Z]|tour[A-Z]|phone|travel$|mapPick$|moveThere|runFor|company$|co[A-Z]|biz[A-Z]|build$|strike$)/;
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-a]');
    if (!b || !S || !shut() || !BANNED.test(b.dataset.a)) return;
    e.stopImmediatePropagation();
    toast('Forbidden by the state. Here that means prison.');
  },
  true,
);
function regimeCard() {
  const a = age();
  return `<div class="card"><h3>Life under the regime</h3><p class="sm">No elections, no business, no travel, no open internet. Power passes from the Supreme Leader to his own family, and you are not in it.</p>${a >= 14 && !inside() ? btn('escape', '', 'Try to escape', 'Cross the river at night. Caught means a labour camp.', 'pri') : `<p class="sm mut">${a < 14 ? 'Too young to attempt the crossing.' : ''}</p>`}</div>`;
}
ACT.escape = () => {
  if (!shut() || age() < 14 || inside() || S.ended) return;
  const bribe = Math.min(S.cash, cost(3000)),
    paid = bribe >= cost(3000);
  if (paid) S.cash -= bribe;
  if (chance(paid ? 0.65 : 0.35)) {
    S.loc = 'South Korea';
    S.job = age() < 18 ? 'Student' : 'Unemployed';
    logAdd('You escaped North Korea.', 'g');
    fx({ hap: 25, H: -5 });
    queueScene({
      icon: '🌅',
      title: 'You made it',
      body: `<p>${paid ? 'The guard took the money and looked away. ' : ''}You are in South Korea. Nobody here will arrest you for an opinion.</p>`,
    });
  } else {
    logAdd('Caught at the border.', 'b');
    fx({ hap: -20, H: -12 });
    jail(between(24, 60));
    queueScene({ icon: '🚨', title: 'Caught', body: '<p>Searchlights on the bank. You are sent to a labour camp.</p>' });
  }
  save();
  render();
};
askFirst('escape', () => 'Try to escape tonight? If you are caught you go to a labour camp.');
