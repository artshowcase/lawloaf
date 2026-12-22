/* ===== news tv: three channels, same story, different spin ===== */
const CH = [
  ['state', '📡 National TV'],
  ['indep', '📰 The Independent'],
  ['tab', '💥 Daily Scandal'],
];
function spin(it, ch) {
  const h = String(it.h).replace('{S}', S.name),
    k = it.k || 'neutral',
    press = profile(S.loc).press;
  if (ch === 'state') {
    if (k === 'bad' && S.pres)
      return 'Government calls situation “manageable”: ' + h.replace(/backfires|slow|falls|scandal/gi, 'faces challenges');
    return k === 'good' ? '✔ ' + h + ' — officials praise leadership' : h;
  }
  if (ch === 'tab')
    return (
      (k === 'bad' ? '🔥 SHOCK: ' : k === 'good' ? '😮 INCREDIBLE: ' : '👀 ') + h + (k === 'bad' ? '… and it gets worse' : '')
    );
  return h + (k === 'bad' ? ' — critics demand answers' : '');
}
let TVCH = 'indep';
function tvSheet() {
  const items = S.news.slice(0, 8);
  const bias =
    TVCH === 'state' && profile(S.loc).press < 50 ? '<div class="sm warn">This channel is state controlled.</div>' : '';
  sheet(`<h2>📺 News</h2><div class="row mt">${CH.map(c => `<button class="btn ${TVCH === c[0] ? 'pri' : ''}" data-a="tvCh" data-p="${c[0]}" style="text-align:center;font-size:12px">${c[1]}</button>`).join('')}</div>${bias}<div class="tv">${items.map(n => `<div style="margin:8px 0">${esc(spin(n, TVCH))}<div class="sm mut">${MON[n.t % 12]} ${S.y0 + Math.floor(n.t / 12)}</div></div>`).join('') || '<div class="mut">Nothing is on.</div>'}</div>
  ${S.ap > 0 ? btn('tvPay', '', 'Pay for friendly coverage', money(3000) + ' · 1 AP') : ''}${btn('closeSheet', '', 'Turn off TV')}`);
}
ACT.tv = () => tvSheet();
ACT.tvCh = c => {
  TVCH = c;
  tvSheet();
};
ACT.tvPay = () => {
  if (S.cash < 3000 || S.ap < 1) return toast('Need ' + money(3000) + ' and 1 AP');
  S.cash -= 3000;
  S.ap--;
  fx({ pub: 4 });
  S.news.unshift({ t: S.t, h: S.name + ' praised in glowing profile', k: 'good' });
  toast('Coverage bought');
  tvSheet();
};
