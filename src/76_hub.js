/* ===== Money & real life hub: full-screen overlay with tabs; each tab registers a renderer in HUBV ===== */
let HUB = null;
const HUBV = {},
  HUBT = [
    ['market', 'Market'],
    ['bank', 'Bank'],
    ['assets', 'Assets'],
    ['love', 'Love'],
    ['health', 'Health'],
    ['court', 'Court'],
  ];
const hubRender = () => {
  let r = $('#hubRoot');
  if (!HUB) {
    if (r) {
      ghost([r]);
      r.remove();
    }
    return;
  }
  if (!r) {
    r = document.createElement('div');
    r.id = 'hubRoot';
    r.className = 'hub';
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', 'Money and real life');
    document.body.appendChild(r);
  }
  const top = r.scrollTop,
    sx = [...r.querySelectorAll('.pills')].map(p => p.scrollLeft),
    a = age(),
    tabs = HUBT.filter(t => t[0] !== 'love' || HUB.tab === 'love').filter(
      t => a >= 18 || (t[0] === 'market' && a >= 16) || t[0] === 'health',
    );
  if (!tabs.some(t => t[0] === HUB.tab)) HUB.tab = tabs[0][0];
  r.innerHTML = `<button class="btn" data-a="hubClose">← Back to life</button><h2 style="margin:10px 0 4px">${esc(S.name)}: ${money(S.cash)}</h2>${S.debt > 0 ? `<div class="sm bad">Debt ${money(S.debt)}</div>` : ''}
  <div class="pills" role="tablist">${tabs.map(t => `<button role="tab" class="${HUB.tab === t[0] ? 'on' : ''}" data-a="hubTab" data-p="${t[0]}">${t[1]}</button>`).join('')}</div>${guideHTML()}<div class="${r._tab === HUB.tab ? '' : 'swap'}">${(HUBV[HUB.tab] || (() => ''))()}</div>`;
  r._tab = HUB.tab;
  r.scrollTop = top;
  r.querySelectorAll('.pills').forEach((p, i) => (p.scrollLeft = sx[i] || 0));
};
const hr = () => {
  save();
  render();
  hubRender();
};
ACT.hub = t => {
  if (S.ended) return;
  if (age() < 16 && t === 'market') t = 'health';
  HUB = { tab: t || (HUB && HUB.tab) || 'market', sub: HUB && HUB.sub };
  closeSheet();
  hubRender();
};
ACT.hubClose = () => {
  HUB = null;
  hubRender();
  render();
};
ACT.hubTab = t => {
  HUB.tab = t;
  HUB.sub = null;
  HUB.view = 0;
  hubRender();
  $('#hubRoot').scrollTop = 0;
};
ACT.hubSub = s => {
  HUB.sub = s;
  HUB.view = 0;
  hubRender();
};
/* one place for voluntary spending: refuses instead of going into debt */
const pay = (n, dirtyFirst) => {
  n = Math.round(n);
  if (S.cash + (S.dirty || 0) < n) {
    toast('Need ' + money(n));
    return false;
  }
  let d = 0;
  if (dirtyFirst) {
    d = Math.min(S.dirty || 0, n);
    S.dirty -= d;
  }
  S.cash -= n - d;
  return true;
};
const earn = n => {
  S.cash += Math.round(n);
};
const pillsRow = (list, cur, a) =>
  `<div class="pills">${list.map(([k, l]) => `<button class="${cur === k ? 'on' : ''}" data-a="${a}" data-p="${k}">${l}</button>`).join('')}</div>`;
const wealthTier = () => {
  const n = netWorth();
  return n >= 1e12 ? 'Trillionaire' : n >= 1e9 ? 'Billionaire' : n >= 1e6 ? 'Millionaire' : '—';
};
